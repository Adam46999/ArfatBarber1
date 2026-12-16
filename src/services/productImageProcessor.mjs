export async function prepareProductImage(file) {
  if (!(file instanceof Blob) || !file.size || file.size > 20 * 1024 * 1024)
    throw new Error("INVALID_FILE_SIZE");
  if (!["image/jpeg","image/png","image/webp","image/heic","image/heif"].includes(file.type))
    throw new Error("UNSUPPORTED_IMAGE_TYPE");

  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
    if (!bitmap.width || !bitmap.height || bitmap.width * bitmap.height > 40000000)
      throw new Error("INVALID_IMAGE_DIMENSIONS");

    const scale = Math.min(1, 1000 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("CANVAS_UNAVAILABLE");
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

    for (const quality of [0.88, 0.78, 0.68, 0.58, 0.48, 0.38]) {
      const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/webp", quality));
      if (!blob || blob.type !== "image/webp") throw new Error("ENCODING_FAILED");
      if (blob.size <= 80 * 1024) {
        return {
          blob,
          width: canvas.width,
          height: canvas.height,
          originalSize: file.size,
          optimizedSize: blob.size
        };
      }
    }
    throw new Error("IMAGE_TOO_LARGE_AFTER_COMPRESSION");
  } finally {
    bitmap?.close();
  }
}