
import {
  getProductionStoryConfig,
  createProductionStoryVideoClient
} from "./storyVideoClient.mjs";

let pending = null;

export function storyProductionEnabled() {
  return getProductionStoryConfig() !== null;
}

export async function getStoryProductionConnection() {
  if (!storyProductionEnabled()) {
    throw new Error("STORY_PRODUCTION_DISABLED");
  }

  if (pending) return pending;

  pending = (async () => {
    const { app, db, auth } = await import("../firebase.js");

    if (
      app.options.projectId !== "arfatbarber" ||
      db.app !== app ||
      auth.app !== app ||
      auth.emulatorConfig !== null
    ) {
      throw new Error("UNSAFE_PRODUCTION_STORY_CONNECTION");
    }

    return Object.freeze({
      app,
      db,
      auth,
      isolated: false,
      projectId: "arfatbarber",
      videoClient: createProductionStoryVideoClient(auth)
    });
  })().catch(error => {
    pending = null;
    throw error;
  });

  return pending;
}
