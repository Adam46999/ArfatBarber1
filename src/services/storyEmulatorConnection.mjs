import {
  initializeApp,
  getApps,
} from "firebase/app";

import {
  getFirestore,
  connectFirestoreEmulator,
} from "firebase/firestore";

import {
  getAuth,
  connectAuthEmulator,
  setPersistence,
  inMemoryPersistence,
} from "firebase/auth";

const PROJECT = "demo-arfat-stories";
const APP_NAME = "arfat-story-emulator";

let connection = null;
let pending = null;

export function storyEmulatorEnabled() {
  return import.meta.env.DEV
    && typeof window !== "undefined"
    && ["localhost","127.0.0.1"].includes(
      window.location.hostname
    )
    && new URLSearchParams(
      window.location.search
    ).get("storiesEmulator") === "1";
}

export async function getStoryEmulatorConnection() {
  if (!storyEmulatorEnabled()) {
    throw new Error("STORY_EMULATOR_DISABLED");
  }

  if (connection) return connection;
  if (pending) return pending;

  pending = (async () => {
    const existing = getApps().find(
      app => app.name === APP_NAME
    );

    if (existing) {
      throw new Error("UNEXPECTED_EXISTING_STORY_APP");
    }

    const app = initializeApp({
      apiKey: "demo-story-emulator-key",
      authDomain: PROJECT + ".firebaseapp.com",
      projectId: PROJECT,
      appId: "1:123456789:web:arfat-story-demo",
    }, APP_NAME);

    const db = getFirestore(app);

    connectFirestoreEmulator(
      db, "127.0.0.1", 8297
    );

    const auth = getAuth(app);

    connectAuthEmulator(
      auth,
      "http://127.0.0.1:9197",
      { disableWarnings: true }
    );

    await setPersistence(
      auth,
      inMemoryPersistence
    );

    connection = Object.freeze({
      app,
      db,
      auth,
      isolated: true,
      projectId: PROJECT,
    });

    return connection;
  })();

  return pending;
}
