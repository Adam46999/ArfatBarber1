import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  subscribeToStories,
  fetchStoryImage,
  publishStory,
  deleteStory,
} from "../../services/storiesService.mjs";

const EMPTY = Object.freeze([]);

export function useFirestoreStories({
  db,
  auth,
  enabled = false,
  videoClient = null,
} = {}) {
  const [stories, setStories] = useState(EMPTY);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [revision, setRevision] = useState(0);

  const session = useRef(0);
  const imageRequests = useRef(new Map());
  const publications = useRef(new WeakMap());

  const active = Boolean(enabled && db && auth);

  useEffect(() => {
    const current = ++session.current;

    imageRequests.current.clear();
    publications.current = new WeakMap();

    setStories(EMPTY);
    setError(null);
    setLoading(active);

    if (!active) return;

    const stop = subscribeToStories(
      db,
      next => {
        if (session.current !== current) return;

        const valid = new Set(
          next.map(item => item.generation)
        );

        for (const generation of imageRequests.current.keys()) {
          if (!valid.has(generation)) {
            imageRequests.current.delete(generation);
          }
        }

        setStories(next);
        setLoading(false);
        setError(null);
      },
      failure => {
        if (session.current !== current) return;

        setStories(EMPTY);
        setError(failure);
        setLoading(false);
        imageRequests.current.clear();
      }
    );

    return () => {
      session.current += 1;
      imageRequests.current.clear();
      stop();
    };
  }, [active, db, auth, revision, videoClient]);

  const retry = useCallback(() => {
    setRevision(value => value + 1);
  }, []);

  const loadImage = useCallback(async story => {
    if (!active) {
      throw new Error("STORY_CONNECTION_DISABLED");
    }

    if (!story?.generation ||
        story.expiresAt <= Date.now()) {
      throw new Error("STORY_EXPIRED");
    }

    const current = session.current;
    const generation = story.generation;

    let request = imageRequests.current.get(generation);

    if (!request) {
      request = fetchStoryImage(db, story);

      imageRequests.current.set(
        generation,
        request
      );
    }

    try {
      const imageUrl = await request;

      if (session.current !== current) {
        throw new Error("STORY_SESSION_CHANGED");
      }

      if (story.expiresAt <= Date.now()) {
        throw new Error("STORY_EXPIRED");
      }

      return imageUrl;

    } finally {
      if (imageRequests.current.get(generation)
          === request) {
        imageRequests.current.delete(generation);
      }
    }
  }, [active, db]);

  const publish = useCallback(async photo => {
    if (!active) {
      throw new Error("STORY_CONNECTION_DISABLED");
    }

    if (!(photo?.blob instanceof Blob)) {
      throw new Error("INVALID_STORY_IMAGE");
    }

    let generation = publications.current.get(
      photo.blob
    );

    if (!generation) {
      generation = crypto.randomUUID();

      publications.current.set(
        photo.blob,
        generation
      );
    }

    const current = session.current;

    let result;

    if (photo.mediaType === "video") {
      if (!videoClient) {
        throw new Error("VIDEO_CAPABILITY_DISABLED");
      }

      result = await videoClient.publish(photo, generation);

    } else {
      result = await publishStory(
        db,
        auth,
        photo,
        generation
      );
    }

    if (current !== session.current) {
      throw new Error("STORY_SESSION_CHANGED");
    }

    if (result?.committed !== true) {
      throw new Error("PUBLICATION_NOT_CONFIRMED");
    }

    return result;
  }, [active, db, auth, videoClient]);

  const loadVideo = useCallback(async story => {
    if (!active || !videoClient) {
      throw new Error("VIDEO_CAPABILITY_DISABLED");
    }

    const current = session.current;

    const blob = await videoClient.loadVideo(story);

    if (
      current !== session.current ||
      story.expiresAt <= Date.now()
    ) {
      throw new Error("STORY_SESSION_CHANGED");
    }

    return blob;
  }, [active, videoClient]);

  const remove = useCallback(async story => {
    if (!active) {
      throw new Error("STORY_CONNECTION_DISABLED");
    }

    let result;

    if (story.mediaType === "video") {
      if (!videoClient) {
        throw new Error("VIDEO_CAPABILITY_DISABLED");
      }

      result = await videoClient.remove(story);
    } else {
      result = await deleteStory(db, auth, story);
    }

    if (result?.committed !== true) {
      throw new Error("DELETION_NOT_CONFIRMED");
    }

    imageRequests.current.delete(
      story.generation
    );

    return result;
  }, [active, db, auth, videoClient]);

  return {
    stories: active ? stories : EMPTY,
    loading: active && loading,
    error: active ? error : null,
    enabled: active,
    loadImage,
    loadVideo,
    allowVideo: Boolean(active && videoClient),
    publish,
    remove,
    retry,
  };
}
