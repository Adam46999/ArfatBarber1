import { getIdTokenResult } from "firebase/auth";

const PROJECT = "demo-arfat-story-video";
const BASE = "http://127.0.0.1:8799";
const MAX_BYTES = 8 * 1024 * 1024;

const UUID =
  /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;

function reference(story) {
  if (
    !story ||
    story.mediaType !== "video" ||
    typeof story.slot !== "string" ||
    !/^[0-9]$/.test(story.slot) ||
    typeof story.generation !== "string" ||
    !UUID.test(story.generation)
  ) {
    throw new Error("INVALID_STORY_REFERENCE");
  }
}

export function createIsolatedStoryVideoClient(auth) {
  if (
    !import.meta.env.DEV ||
    typeof window === "undefined" ||
    !["localhost", "127.0.0.1"].includes(window.location.hostname) ||
    new URLSearchParams(window.location.search)
      .get("storiesMediaEmulator") !== "1" ||
    auth?.app?.options?.projectId !== PROJECT
  ) {
    throw new Error("UNSAFE_STORY_MEDIA_CONNECTION");
  }

  return createStoryVideoClient(auth, BASE);
}

export function getProductionStoryConfig() {
  if (
    !import.meta.env.PROD ||
    import.meta.env.VITE_STORIES_ENABLED !== "true" ||
    typeof window === "undefined"
  ) return null;

  const origin = import.meta.env.VITE_STORY_SITE_ORIGIN;
  const base = import.meta.env.VITE_STORY_VIDEO_ENDPOINT;

  try {
    const site = new URL(origin);
    const api = new URL(base);

    if (
      site.protocol !== "https:" ||
      site.origin !== origin ||
      window.location.origin !== origin ||
      api.protocol !== "https:" ||
      api.username || api.password ||
      api.port || api.search || api.hash ||
      !/^[a-z]+-[a-z]+[0-9]+-arfatbarber\.cloudfunctions\.net$/.test(api.hostname) ||
      api.pathname !== "/arfatStoryMedia"
    ) return null;

    return Object.freeze({origin,base:api.toString()});
  } catch {
    return null;
  }
}

export function createProductionStoryVideoClient(auth) {
  const config = getProductionStoryConfig();

  if (
    !config ||
    auth?.app?.options?.projectId !== "arfatbarber" ||
    auth.emulatorConfig !== null
  ) {
    throw new Error("UNSAFE_PRODUCTION_STORY_CONNECTION");
  }

  return createStoryVideoClient(auth,config.base);
}

function createStoryVideoClient(auth,base) {
  async function token() {
    const user = auth.currentUser;

    if (!user) {
      throw new Error("BARBER_AUTH_REQUIRED");
    }

    const result = await getIdTokenResult(user, true);

    if (
      result.claims.barber !== true ||
      auth.currentUser !== user
    ) {
      throw new Error("BARBER_PERMISSION_REQUIRED");
    }

    return {
      uid: user.uid,
      value: result.token
    };
  }

  async function request(route, options = {}, timeoutMs = 20000) {
    const controller = new AbortController();

    const timer = setTimeout(
      () => controller.abort(),
      timeoutMs
    );

    try {
      const response = await fetch(base + route, {
        ...options,
        credentials: "omit",
        cache: "no-store",
        redirect: "error",
        signal: controller.signal
      });

      if (!response.ok) {
        let code = "STORY_SERVICE_UNAVAILABLE";

        try {
          const data = await response.json();

          if (
            typeof data.error === "string" &&
            /^[A-Z_]{1,80}$/.test(data.error)
          ) {
            code = data.error;
          }
        } catch {}

        throw new Error(code);
      }

      if (route.startsWith("/video?")) {
        const media = await response.blob();

        if (
          media.type !== "video/mp4" ||
          !media.size ||
          media.size > MAX_BYTES
        ) {
          throw new Error("INVALID_STORY_VIDEO");
        }

        return media;
      }

      return await response.json();

    } finally {
      clearTimeout(timer);
    }
  }

  async function publish(photo, requestId) {
    if (
      photo?.mediaType !== "video" ||
      !(photo.blob instanceof Blob) ||
      photo.blob.type !== "video/mp4" ||
      !photo.blob.size ||
      photo.blob.size > MAX_BYTES ||
      !UUID.test(String(requestId))
    ) {
      throw new Error("INVALID_STORY_VIDEO");
    }

    const session = await token();

    const result = await request("/publish", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${session.value}`,
        "Content-Type": "video/mp4",
        "X-Story-Request-Id": requestId
      },
      body: photo.blob
    }, 120000);

    if (auth.currentUser?.uid !== session.uid) {
      throw new Error("AUTH_SESSION_CHANGED");
    }

    if (
      result?.committed !== true ||
      !UUID.test(String(result.generation)) ||
      !/^[0-9]$/.test(String(result.slot))
    ) {
      throw new Error("PUBLICATION_NOT_CONFIRMED");
    }

    return result;
  }

  async function loadVideo(story) {
    reference(story);

    if (!Number.isFinite(story.expiresAt) ||
        story.expiresAt <= Date.now()) {
      throw new Error("STORY_EXPIRED");
    }

    const params = new URLSearchParams({
      slot: story.slot,
      generation: story.generation
    });

    const blob = await request("/video?" + params);

    if (story.expiresAt <= Date.now()) {
      throw new Error("STORY_EXPIRED");
    }

    return blob;
  }

  async function remove(story) {
    reference(story);

    const session = await token();

    const result = await request("/delete", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${session.value}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        slot: story.slot,
        generation: story.generation
      })
    });

    if (auth.currentUser?.uid !== session.uid) {
      throw new Error("AUTH_SESSION_CHANGED");
    }

    if (result?.committed !== true) {
      throw new Error("DELETION_NOT_CONFIRMED");
    }

    return result;
  }

  return Object.freeze({
    publish,
    loadVideo,
    remove
  });
}