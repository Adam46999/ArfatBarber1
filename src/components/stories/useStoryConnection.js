import { useEffect, useState, useCallback } from "react";

import {
  usePreviewStories,
  publishPreviewStory,
  deletePreviewStory,
} from "./usePreviewStories";

import { useFirestoreStories } from "./useFirestoreStories";

import {
  storyEmulatorEnabled,
  getStoryEmulatorConnection,
} from "../../services/storyEmulatorConnection.mjs";

import {
  storyMediaEmulatorEnabled,
  getStoryMediaEmulatorConnection,
} from "../../services/storyMediaEmulatorConnection.mjs";

import {
  storyProductionEnabled,
  getStoryProductionConnection,
} from "../../services/storyProductionConnection.mjs";

const EMPTY = Object.freeze([]);

export function useStoryConnection() {
  const params = new URLSearchParams(window.location.search);

  const mediaEmulator = storyMediaEmulatorEnabled();
  const emulator = !mediaEmulator && storyEmulatorEnabled();

  const preview = import.meta.env.DEV &&
    !emulator &&
    !mediaEmulator &&
    params.get("storiesPreview") === "1";

  const production = storyProductionEnabled();

  const mode = mediaEmulator
    ? "media-emulator"
    : emulator
      ? "emulator"
      : preview ? "preview" : production ? "production" : "disabled";

  const remoteMode =
    mode === "emulator" || mode === "media-emulator" || mode === "production";

  const [connection, setConnection] = useState(null);
  const [connectionError, setConnectionError] = useState(null);

  const localStories = usePreviewStories(mode === "preview");

  useEffect(() => {
    let cancelled = false;

    setConnection(null);
    setConnectionError(null);

    if (!remoteMode) return;

    const expectedProject = mode === "production"
      ? "arfatbarber"
      : mode === "media-emulator"
        ? "demo-arfat-story-video"
        : "demo-arfat-stories";

    const connect = mode === "production"
      ? getStoryProductionConnection
      : mode === "media-emulator"
        ? getStoryMediaEmulatorConnection
        : getStoryEmulatorConnection;

    connect()
      .then(result => {
        if (cancelled) return;

        if (
          result.isolated !== (mode !== "production") ||
          result.projectId !== expectedProject
        ) {
          throw new Error("UNSAFE_STORY_CONNECTION");
        }

        setConnection(result);
      })
      .catch(error => {
        if (!cancelled) setConnectionError(error);
      });

    return () => {
      cancelled = true;
    };
  }, [mode, remoteMode]);

  const remote = useFirestoreStories({
    db: connection?.db,
    auth: connection?.auth,
    enabled: remoteMode && !!connection,
    videoClient: (mode === "media-emulator" || mode === "production")
      ? connection?.videoClient || null
      : null,
  });

  const loadImage = useCallback(async story => {
    if (remoteMode) {
      return remote.loadImage(story);
    }

    if (mode === "preview") {
      const current = localStories.find(
        item => item.id === story?.id
      );

      if (!current || current.expiresAt <= Date.now()) {
        throw new Error("STORY_EXPIRED_OR_REMOVED");
      }

      return current.imageUrl;
    }

    throw new Error("STORIES_DISABLED");
  }, [mode, remoteMode, remote.loadImage, localStories]);

  const publish = useCallback(async photo => {
    if (remoteMode) {
      return remote.publish(photo);
    }

    if (mode === "preview") {
      return publishPreviewStory(photo);
    }

    throw new Error("STORIES_DISABLED");
  }, [mode, remoteMode, remote.publish]);

  const remove = useCallback(async story => {
    if (remoteMode) {
      return remote.remove(story);
    }

    if (mode === "preview") {
      return deletePreviewStory(story.id);
    }

    throw new Error("STORIES_DISABLED");
  }, [mode, remoteMode, remote.remove]);

  return {
    mode,
    enabled: mode !== "disabled",

    stories: remoteMode
      ? remote.stories
      : mode === "preview" ? localStories : EMPTY,

    loading: remoteMode &&
      ((!connection && !connectionError) || remote.loading),

    error: connectionError || remote.error,

    auth: remoteMode ? connection?.auth || null : null,

    loadImage,
    loadVideo: remote.loadVideo,
    allowVideo: (mode === "media-emulator" || mode === "production") && remote.allowVideo,
    publish,
    remove,
    retry: remote.retry,
  };
}