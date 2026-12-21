import {
  collection,
  doc,
  query,
  limit,
  getDocsFromServer,
  getDocFromServer,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";

import {
  getIdTokenResult,
} from "firebase/auth";

import { withStoryDeadline } from "./storyPublicationDeadline.mjs";

export const STORY_POLICY = Object.freeze({
  slots: 10,
  durationMs: 86400000,
  expiryOffsetMs: 86395000,
  maxImageBytes: 160 * 1024,
  maxDataUrlLength: 218479,
});

const slotIds = Array.from(
  { length: STORY_POLICY.slots },
  (_, index) => String(index)
);

function validSlot(slot) {
  return typeof slot === "string" &&
    /^[0-9]$/.test(slot);
}

function validGeneration(value) {
  return typeof value === "string" &&
    /^[a-zA-Z0-9-]{20,64}$/.test(value);
}

function readMetadata(snapshot) {
  if (!snapshot.exists()) return null;

  const value = snapshot.data();

  if (!validSlot(snapshot.id) ||
      !validGeneration(value.generation) ||
      typeof value.createdAt?.toMillis !== "function" ||
      typeof value.expiresAt?.toMillis !== "function") {
    return null;
  }

  const createdAt = value.createdAt.toMillis();
  const expiresAt = value.expiresAt.toMillis();

  if (!Number.isFinite(createdAt) ||
      !Number.isFinite(expiresAt) ||
      expiresAt <= createdAt) {
    return null;
  }

  return {
    id: value.generation,
    generation: value.generation,
    slot: snapshot.id,
    ...(value.mediaType === "video" ? {
      mediaType: "video",
      duration: value.duration,
      width: value.width,
      height: value.height
    } : {}),
    createdAt,
    expiresAt,
  };
}

function activeStories(snapshot) {
  const now = Date.now();

  return snapshot.docs
    .map(readMetadata)
    .filter(story => story && story.expiresAt > now)
    .sort((a,b) =>
      a.createdAt - b.createdAt ||
      a.generation.localeCompare(b.generation)
    );
}

async function requireBarber(auth) {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("BARBER_AUTH_REQUIRED");
  }

  const token = await getIdTokenResult(user);

  if (token.claims.barber !== true) {
    throw new Error("BARBER_PERMISSION_REQUIRED");
  }

  if (auth.currentUser?.uid !== user.uid) {
    throw new Error("AUTH_SESSION_CHANGED");
  }

  return user.uid;
}

function validateImageUrl(imageUrl) {
  const prefix = "data:image/webp;base64,";

  if (typeof imageUrl !== "string" ||
      !imageUrl.startsWith(prefix) ||
      imageUrl.length > STORY_POLICY.maxDataUrlLength) {
    throw new Error("INVALID_STORY_IMAGE");
  }

  const payload = imageUrl.slice(prefix.length);

  if (!payload.length ||
      payload.length % 4 !== 0 ||
      !/^[A-Za-z0-9+/]+={0,2}$/.test(payload)) {
    throw new Error("INVALID_STORY_ENCODING");
  }

  const padding = payload.endsWith("==")
    ? 2
    : payload.endsWith("=") ? 1 : 0;

  const size = payload.length / 4 * 3 - padding;

  if (size <= 0 || size > STORY_POLICY.maxImageBytes) {
    throw new Error("STORY_IMAGE_LIMIT");
  }

  const header = atob(payload.slice(0,16));

  if (header.slice(0,4) !== "RIFF" ||
      header.slice(8,12) !== "WEBP") {
    throw new Error("INVALID_WEBP_HEADER");
  }

  return imageUrl;
}

export async function encodeStoryImage(photo) {
  const blob = photo?.blob;

  if (!(blob instanceof Blob) ||
      blob.type !== "image/webp" ||
      !blob.size ||
      blob.size > STORY_POLICY.maxImageBytes) {
    throw new Error("INVALID_STORY_IMAGE");
  }

  const buffer = await withStoryDeadline(
    typeof blob.arrayBuffer === "function"
      ? blob.arrayBuffer()
      : new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = () => reject(new Error("IMAGE_READ_FAILED"));
          reader.onabort = () => reject(new Error("IMAGE_READ_ABORTED"));
          reader.readAsArrayBuffer(blob);
        }),
    8000,
    "STORY_IMAGE_READ_TIMEOUT"
  );

  const bytes = new Uint8Array(buffer);
  let binary = "";

  for (let i = 0; i < bytes.length; i += 32768) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 32768));
  }

  const url = "data:image/webp;base64," + btoa(binary);

  return validateImageUrl(url);
}

export async function fetchActiveStories(db) {
  const snapshot = await getDocsFromServer(
    query(
      collection(db,"storySlots"),
      limit(STORY_POLICY.slots)
    )
  );

  return activeStories(snapshot);
}

export function subscribeToStories(
  db,
  onStories,
  onError = () => {}
) {
  let latest = [];
  let closed = false;

  function emit() {
    if (closed) return;

    const now = Date.now();

    latest = latest.filter(
      story => story.expiresAt > now
    );

    onStories([...latest]);
  }

  const unsubscribe = onSnapshot(
    query(
      collection(db,"storySlots"),
      limit(STORY_POLICY.slots)
    ),
    snapshot => {
      latest = activeStories(snapshot);
      emit();
    },
    error => {
      if (!closed) onError(error);
    }
  );

  const timer = setInterval(() => {
    if (latest.some(item =>
      item.expiresAt <= Date.now()
    )) {
      emit();
    }
  },1000);

  return () => {
    closed = true;
    clearInterval(timer);
    unsubscribe();
  };
}

export async function fetchStoryImage(db, story) {
  if (!validSlot(story?.slot) ||
      !validGeneration(story?.generation)) {
    throw new Error("INVALID_STORY_REFERENCE");
  }

  if (story.expiresAt <= Date.now()) {
    throw new Error("STORY_EXPIRED");
  }

  const snapshot = await getDocFromServer(
    doc(db,"storyImages",story.slot)
  );

  if (!snapshot.exists()) {
    throw new Error("STORY_IMAGE_NOT_FOUND");
  }

  const value = snapshot.data();

  if (value.generation !== story.generation) {
    throw new Error("STORY_GENERATION_CHANGED");
  }

  if (story.expiresAt <= Date.now()) {
    throw new Error("STORY_EXPIRED");
  }

  return validateImageUrl(value.imageUrl);
}

export async function publishStory(
  db,
  auth,
  photo,
  generation = crypto.randomUUID()
) {
  const uid = await withStoryDeadline(
    requireBarber(auth), 10000, "STORY_AUTH_TIMEOUT"
  );

  if (!validGeneration(generation)) {
    throw new Error("INVALID_STORY_GENERATION");
  }

  const imageUrl = await encodeStoryImage(photo);

  try {
    return await runTransaction(db,async transaction => {
    const snapshots = await withStoryDeadline(
      Promise.all(slotIds.map(id =>
        transaction.get(doc(db,"storySlots",id))
      )),
      12000,
      "STORY_SLOT_READ_TIMEOUT"
    );

    if (auth.currentUser?.uid !== uid) {
      throw new Error("AUTH_SESSION_CHANGED");
    }

    const metadata = snapshots.map(readMetadata);

    const existing = metadata.find(
      item => item?.generation === generation
    );

    if (existing) {
      if (existing.expiresAt <= Date.now()) {
        throw new Error("PUBLICATION_GENERATION_EXPIRED");
      }

      const existingImage = await transaction.get(
        doc(db,"storyImages",existing.slot)
      );

      if (!existingImage.exists() ||
          existingImage.data().generation !== generation ||
          existingImage.data().imageUrl !== imageUrl) {
        throw new Error("PUBLICATION_GENERATION_CONFLICT");
      }

      return {
        committed:true,
        duplicate:true,
        slot:existing.slot,
        generation,
      };
    }

    const now = Date.now();

    const available = snapshots.findIndex(
      (snapshot,index) =>
        !snapshot.exists() ||
        (
          metadata[index] &&
          metadata[index].expiresAt <= now
        )
    );

    if (available < 0) {
      throw new Error("STORY_LIMIT_REACHED");
    }

    const slot = slotIds[available];

    transaction.set(
      doc(db,"storySlots",slot),
      {
        generation,
        createdAt:serverTimestamp(),
        expiresAt:Timestamp.fromMillis(
          now + STORY_POLICY.expiryOffsetMs
        ),
      }
    );

    transaction.set(
      doc(db,"storyImages",slot),
      {
        generation,
        imageUrl,
      }
    );

    return {
      committed:true,
      duplicate:false,
      slot,
      generation,
    };
    });

  } catch (error) {
    const recoverable = [
      "permission-denied",
      "aborted",
      "already-exists",
      "unavailable",
      "deadline-exceeded",
    ];

    if (!recoverable.includes(error?.code)) {
      throw error;
    }

    try {
      if (await requireBarber(auth) !== uid) {
        throw new Error("AUTH_SESSION_CHANGED");
      }

      const active = await fetchActiveStories(db);

      const existing = active.find(
        item => item.generation === generation
      );

      if (!existing) throw error;

      const confirmedImage = await fetchStoryImage(
        db,existing
      );

      if (confirmedImage !== imageUrl) {
        throw new Error("PUBLICATION_GENERATION_CONFLICT");
      }

      if (auth.currentUser?.uid !== uid) {
        throw new Error("AUTH_SESSION_CHANGED");
      }

      return {
        committed:true,
        duplicate:true,
        recovered:true,
        slot:existing.slot,
        generation,
      };

    } catch (recoveryError) {
      if (
        recoveryError.message ===
          "PUBLICATION_GENERATION_CONFLICT" ||
        recoveryError.message ===
          "AUTH_SESSION_CHANGED"
      ) {
        throw recoveryError;
      }

      throw error;
    }
  }
}

export async function deleteStory(db,auth,story) {
  const uid = await requireBarber(auth);

  if (!validSlot(story?.slot) ||
      !validGeneration(story?.generation)) {
    throw new Error("INVALID_STORY_REFERENCE");
  }

  return runTransaction(db,async transaction => {
    const metadataRef = doc(
      db,"storySlots",story.slot
    );

    const imageRef = doc(
      db,"storyImages",story.slot
    );

    const snapshot = await transaction.get(
      metadataRef
    );

    if (auth.currentUser?.uid !== uid) {
      throw new Error("AUTH_SESSION_CHANGED");
    }

    if (!snapshot.exists()) {
      return {
        committed:true,
        alreadyDeleted:true,
      };
    }

    const current = readMetadata(snapshot);

    if (!current ||
        current.generation !== story.generation) {
      throw new Error("STORY_GENERATION_CHANGED");
    }

    transaction.delete(metadataRef);
    transaction.delete(imageRef);

    return {
      committed:true,
      alreadyDeleted:false,
    };
  });
}
