import { useSyncExternalStore } from "react";

const KEY = "arfat-stories-local-preview-v1";
const EVENT = "arfat-stories-local-change";
const DAY = 86400000;
const LIMIT = 10;
const EMPTY = Object.freeze([]);

let snapshot = EMPTY;
let previousRaw = null;
let previousCount = -1;

export function previewEnabled() {
  return import.meta.env.DEV &&
    new URLSearchParams(window.location.search)
      .get("storiesPreview") === "1";
}

function read() {
  if (!previewEnabled()) return EMPTY;

  try {
    const raw = localStorage.getItem(KEY);
    const value = JSON.parse(raw || "[]");

    const active = Array.isArray(value)
      ? value.filter(item =>
          item &&
          typeof item.id === "string" &&
          typeof item.imageUrl === "string" &&
          item.imageUrl.startsWith("data:image/webp;base64,") &&
          Number.isFinite(item.expiresAt) &&
          item.expiresAt > Date.now()
        ).slice(0, LIMIT)
      : [];

    if (raw === previousRaw && active.length === previousCount) {
      return snapshot;
    }

    previousRaw = raw;
    previousCount = active.length;
    snapshot = active.length ? active : EMPTY;

    return snapshot;
  } catch {
    previousRaw = null;
    previousCount = -1;
    snapshot = EMPTY;
    return EMPTY;
  }
}

function subscribe(listener) {
  if (!previewEnabled()) return () => {};

  function storage(event) {
    if (event.key === KEY || event.key === null) listener();
  }

  window.addEventListener(EVENT, listener);
  window.addEventListener("storage", storage);

  const timer = window.setInterval(listener, 1000);

  return () => {
    window.removeEventListener(EVENT, listener);
    window.removeEventListener("storage", storage);
    window.clearInterval(timer);
  };
}

const disabledSubscribe = () => () => {};
const disabledSnapshot = () => EMPTY;

export function usePreviewStories(enabled = true) {
  return useSyncExternalStore(
    enabled ? subscribe : disabledSubscribe,
    enabled ? read : disabledSnapshot,
    disabledSnapshot
  );
}

export async function publishPreviewStory(photo) {
  if (!previewEnabled()) throw new Error("PREVIEW_DISABLED");

  if (!(photo?.blob instanceof Blob) ||
      photo.blob.type !== "image/webp" ||
      !photo.blob.size ||
      photo.blob.size > 160 * 1024) {
    throw new Error("INVALID_STORY_IMAGE");
  }

  const imageUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("IMAGE_READ_FAILED"));
    reader.onabort = () => reject(new Error("IMAGE_READ_ABORTED"));
    reader.readAsDataURL(photo.blob);
  });

  const active = read();

  if (active.length >= LIMIT) {
    throw new Error("PREVIEW_STORY_LIMIT");
  }

  const createdAt = Date.now();

  const story = {
    id: crypto.randomUUID(),
    imageUrl,
    createdAt,
    expiresAt: createdAt + DAY,
  };

  localStorage.setItem(KEY, JSON.stringify([...active, story]));
  window.dispatchEvent(new Event(EVENT));

  return { committed: true, preview: true };
}

export function deletePreviewStory(id) {
  if (!previewEnabled()) {
    throw new Error("PREVIEW_DISABLED");
  }

  const active = read();

  if (!active.some(item => item.id === id)) {
    throw new Error("STORY_NOT_FOUND");
  }

  localStorage.setItem(
    KEY,
    JSON.stringify(active.filter(item => item.id !== id))
  );

  window.dispatchEvent(new Event(EVENT));

  return { committed: true, preview: true };
}