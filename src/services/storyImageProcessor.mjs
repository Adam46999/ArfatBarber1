export const STORY_IMAGE_POLICY = Object.freeze({
  maxInputBytes: 20 * 1024 * 1024,
  maxOutputBytes: 160 * 1024,
  maxPixels: 40000000,
  maxDimension: 1600,
  minDimension: 480
});

function text(bytes, start, end) {
  return String.fromCharCode(...bytes.slice(start, end));
}

async function detectImageType(file) {
  const b = new Uint8Array(
    await file.slice(0, 256).arrayBuffer()
  );

  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) {
    return "image/jpeg";
  }

  if (b[0] === 0x89 && text(b, 1, 4) === "PNG") {
    return "image/png";
  }

  if (text(b, 0, 4) === "RIFF" &&
      text(b, 8, 12) === "WEBP") {
    return "image/webp";
  }

  if (text(b, 0, 6) === "GIF87a" ||
      text(b, 0, 6) === "GIF89a") {
    return "image/gif";
  }

  if (text(b, 4, 8) === "ftyp") {
    const brands = [text(b, 8, 12)];

    const boxSize = new DataView(b.buffer).getUint32(0);

    for (let i = 16; i + 4 <= Math.min(boxSize, b.length); i += 4) {
      brands.push(text(b, i, i + 4));
    }

    if (brands.some(v => ["avif", "avis"].includes(v))) {
      return "image/avif";
    }

    if (brands.some(v => [
      "heic", "heix", "hevc", "hevx",
      "heim", "heis", "hevm", "hevs",
      "mif1", "msf1"
    ].includes(v))) {
      return "image/heic";
    }
  }

  throw new Error("UNSUPPORTED_IMAGE_TYPE");
}

function withDeadline(promise, ms, code, onLate) {
  return new Promise((resolve, reject) => {
    let settled = false;

    const timer = setTimeout(() => {
      settled = true;
      reject(new Error(code));
    }, ms);

    Promise.resolve(promise).then(value => {
      if (settled) {
        try { onLate?.(value); } catch {}
        return;
      }

      settled = true;
      clearTimeout(timer);
      resolve(value);
    }, error => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      reject(error);
    });
  });
}

function loadImageElement(blob) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();

    let settled = false;

    const clean = () => {
      clearTimeout(timer);
      img.onload = null;
      img.onerror = null;
    };

    const fail = () => {
      if (settled) return;
      settled = true;
      clean();
      URL.revokeObjectURL(url);
      img.removeAttribute("src");
      reject(new Error("IMAGE_DECODE_FAILED"));
    };

    const timer = setTimeout(fail, 8000);

    img.onerror = fail;

    img.onload = () => {
      if (settled) return;
      settled = true;
      clean();

      resolve({
        source: img,
        width: img.naturalWidth,
        height: img.naturalHeight,
        close() {
          URL.revokeObjectURL(url);
          img.removeAttribute("src");
        }
      });
    };

    img.src = url;
  });
}

async function decodeNative(blob) {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await withDeadline(
        createImageBitmap(blob),
        5000,
        "NATIVE_DECODE_TIMEOUT",
        late => late.close()
      );

      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        close: () => bitmap.close()
      };
    } catch {
      // Safari and other browsers may need the image element fallback.
    }
  }

  return loadImageElement(blob);
}

async function decodePhoto(blob, type) {
  try {
    return await decodeNative(blob);
  } catch {
    if (type !== "image/heic") {
      throw new Error("IMAGE_DECODE_FAILED");
    }
  }

  try {
    const { heicTo } = await withDeadline(
      import("heic-to/csp"),
      20000,
      "HEIC_MODULE_TIMEOUT"
    );

    const converted = await withDeadline(
      heicTo({
        blob,
        type: "image/jpeg",
        quality: 0.92
      }),
      30000,
      "HEIC_CONVERSION_TIMEOUT"
    );

    return await decodeNative(converted);
  } catch {
    throw new Error("IMAGE_DECODE_FAILED");
  }
}

function nativeWebp(canvas, quality) {
  return new Promise(resolve => {
    const timer = setTimeout(() => resolve(null), 10000);

    try {
      canvas.toBlob(blob => {
        clearTimeout(timer);

        resolve(
          blob?.type === "image/webp" && blob.size
            ? blob
            : null
        );
      }, "image/webp", quality);
    } catch {
      clearTimeout(timer);
      resolve(null);
    }
  });
}

async function verifyWebp(blob) {
  if (!blob?.size || blob.type !== "image/webp") {
    return false;
  }

  const bytes = new Uint8Array(
    await blob.slice(0, 12).arrayBuffer()
  );

  return text(bytes, 0, 4) === "RIFF" &&
    text(bytes, 8, 12) === "WEBP";
}

export async function prepareStoryImage(file) {
  const policy = STORY_IMAGE_POLICY;

  if (
    !(file instanceof Blob) ||
    !file.size ||
    file.size > policy.maxInputBytes
  ) {
    throw new Error("INVALID_FILE_SIZE");
  }

  const type = await detectImageType(file);
  const blob = file.slice(0, file.size, type);

  let decoded;
  let canvas;

  let useSoftwareEncoder = false;
  let encoder;

  try {
    decoded = await decodePhoto(blob, type);

    const { width, height } = decoded;

    if (!width || !height || width * height > policy.maxPixels) {
      throw new Error("INVALID_IMAGE_DIMENSIONS");
    }

    canvas = document.createElement("canvas");

    const ctx = canvas.getContext("2d", {
      willReadFrequently: true
    });

    if (!ctx) {
      throw new Error("CANVAS_UNAVAILABLE");
    }

    const longest = Math.max(width, height);

    let dimension = Math.min(longest, policy.maxDimension);

    const minimum = Math.min(dimension, policy.minDimension);

    while (dimension >= minimum) {
      const scale = Math.min(1, dimension / longest);

      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));

      ctx.drawImage(
        decoded.source,
        0, 0,
        canvas.width,
        canvas.height
      );

      let pixels;

      for (const quality of [0.9, 0.82, 0.74, 0.66, 0.56, 0.46]) {
        let output = null;

        if (!useSoftwareEncoder) {
          output = await nativeWebp(canvas, quality);

          if (!(await verifyWebp(output))) {
            useSoftwareEncoder = true;
            output = null;
          }
        }

        if (useSoftwareEncoder) {
          if (!encoder) {
            encoder = (await withDeadline(
              import("@jsquash/webp"),
              20000,
              "WEBP_MODULE_TIMEOUT"
            )).encode;
          }

          pixels ||= ctx.getImageData(
            0, 0,
            canvas.width,
            canvas.height
          );

          const buffer = await encoder(pixels, {
            quality: Math.round(quality * 100)
          });

          output = new Blob([buffer], {
            type: "image/webp"
          });
        }

        if (!(await verifyWebp(output))) {
          throw new Error("IMAGE_ENCODING_FAILED");
        }

        if (output.size <= policy.maxOutputBytes) {
          return {
            blob: output,
            width: canvas.width,
            height: canvas.height,
            originalSize: file.size,
            optimizedSize: output.size,
            mimeType: output.type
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
    decoded?.close();

    if (canvas) {
      canvas.width = 0;
      canvas.height = 0;
    }
  }
}