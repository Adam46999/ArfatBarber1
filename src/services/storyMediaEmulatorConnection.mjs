import { initializeApp, getApps } from "firebase/app";

import {
  getFirestore,
  connectFirestoreEmulator
} from "firebase/firestore";

import {
  getAuth,
  connectAuthEmulator,
  setPersistence,
  inMemoryPersistence
} from "firebase/auth";

import {
  createIsolatedStoryVideoClient
} from "./storyVideoClient.mjs";

const PROJECT = "demo-arfat-story-video";
const APP = "arfat-story-media-emulator";

let connection = null;
let pending = null;

export function storyMediaEmulatorEnabled() {
  return import.meta.env.DEV &&
    typeof window !== "undefined" &&
    ["localhost", "127.0.0.1"].includes(window.location.hostname) &&
    new URLSearchParams(window.location.search)
      .get("storiesMediaEmulator") === "1";
}

export async function getStoryMediaEmulatorConnection() {
  if (!storyMediaEmulatorEnabled()) {
    throw new Error("STORY_MEDIA_EMULATOR_DISABLED");
  }

  if (connection) return connection;
  if (pending) return pending;

  pending = (async () => {
    if (getApps().some(app => app.name === APP)) {
      throw new Error("UNEXPECTED_EXISTING_STORY_APP");
    }

    const app = initializeApp({
      projectId: PROJECT,
      apiKey: "demo-story-media-key",
      authDomain: PROJECT + ".firebaseapp.com",
      appId: "1:123456789:web:arfat-story-media"
    }, APP);

    const db = getFirestore(app);
    const auth = getAuth(app);

    connectFirestoreEmulator(db, "127.0.0.1", 8299);

    connectAuthEmulator(
      auth,
      "http://127.0.0.1:9199",
      { disableWarnings: true }
    );

    await setPersistence(auth, inMemoryPersistence);

    connection = Object.freeze({
      app,
      db,
      auth,
      isolated: true,
      projectId: PROJECT,
      videoClient: createIsolatedStoryVideoClient(auth)
    });

    return connection;
  })();

  return pending;
}