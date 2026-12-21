export const STORY_IMAGE_POLICY = Object.freeze({
  maxInputBytes: 20 * 1024 * 1024,
  maxOutputBytes: 160 * 1024,
  maxPixels: 40000000,
  maxDimension: 1600,
  minDimension: 480,
});

const allowedTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
]);

export async function prepareStoryImage(file) {
  const policy = STORY_IMAGE_POLICY;

  if (!(file instanceof Blob) || !file.size ||
      file.size > policy.maxInputBytes) {
    throw new Error("INVALID_FILE_SIZE");
  }

  if (!allowedTypes.has(file.type)) {
    throw new Error("UNSUPPORTED_IMAGE_TYPE");
  }

  let bitmap;
  let canvas;

  try {
    try {
      bitmap = await createImageBitmap(file);
    } catch {
      throw new Error("IMAGE_DECODE_FAILED");
    }

    if (!bitmap.width || !bitmap.height ||
        bitmap.width * bitmap.height > policy.maxPixels) {
      throw new Error("INVALID_IMAGE_DIMENSIONS");
    }

    canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    if (!ctx) throw new Error("CANVAS_UNAVAILABLE");

    const longest = Math.max(bitmap.width, bitmap.height);
    let dimension = Math.min(longest, policy.maxDimension);
    const minimum = Math.min(dimension, policy.minDimension);

    while (dimension >= minimum) {
      const scale = Math.min(1, dimension / longest);

      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));

      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

      for (const quality of [0.9, 0.82, 0.74, 0.66, 0.56, 0.46]) {
        const blob = await new Promise(resolve =>
          canvas.toBlob(resolve, "image/webp", quality)
        );

        if (!blob || blob.type !== "image/webp" || !blob.size) {
          throw new Error("IMAGE_ENCODING_FAILED");
        }

        if (blob.size <= policy.maxOutputBytes) {
          return {
            blob,
            width: canvas.width,
            height: canvas.height,
            originalSize: file.size,
            optimizedSize: blob.size,
            mimeType: blob.type,
          };
        }
      }

      if (dimension === minimum) break;

      dimension = Math.max(
        minimum,
        Math.floor(dimension * 0.8)
      );
    }

    throw new Error("IMAGE_COMPRESSION_LIMIT");
  } finally {
    bitmap?.close();

    if (canvas) {
      canvas.width = 0;
      canvas.height = 0;
    }
  }
}
