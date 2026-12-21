export async function withStoryDeadline(operation, ms, code) {
  let timer;

  try {
    return await Promise.race([
      Promise.resolve(operation),
      new Promise((_, reject) => {
        timer = setTimeout(() => {
          const error = new Error(code);
          error.code = code;
          reject(error);
        }, ms);
      })
    ]);
  } finally {
    clearTimeout(timer);
  }
}

export function createImagePublicationController() {
  const requests = new WeakMap();

  return {
    async wait(key, start, ms = 20000) {
      let request = requests.get(key);

      if (!request) {
        request = Promise.resolve().then(start);
        requests.set(key, request);

        request.catch(() => {
          if (requests.get(key) === request) {
            requests.delete(key);
          }
        });
      }

      return withStoryDeadline(
        request, ms, "STORY_PUBLICATION_PENDING"
      );
    }
  };
}