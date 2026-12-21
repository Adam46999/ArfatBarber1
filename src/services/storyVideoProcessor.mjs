export const STORY_VIDEO_POLICY = Object.freeze({
    maxBytes: 8 * 1024 * 1024,
    maxDurationSeconds: 15,
    maxDimension: 1920,
    maxPixels: 1920 * 1080,
    decodeTimeoutMs: 12000,
    mimeType: "video/mp4"
});

export async function validateStoryVideoFile(file) {
    const policy = STORY_VIDEO_POLICY;

    if (!(file instanceof Blob)) {
        throw new Error("INVALID_VIDEO_FILE");
    }

    if (!file.size || file.size > policy.maxBytes) {
        throw new Error("VIDEO_SIZE_LIMIT");
    }

    if (file.type !== policy.mimeType) {
        throw new Error("UNSUPPORTED_VIDEO_FORMAT");
    }

    if (file.size < 16) {
        throw new Error("INVALID_MP4_CONTAINER");
    }

    const bytes = new Uint8Array(
        await file.slice(0,16).arrayBuffer()
    );

    const marker = String.fromCharCode(...bytes.slice(4,8));

    const atomSize = new DataView(
        bytes.buffer
    ).getUint32(0);

    if (
        marker !== "ftyp" ||
        atomSize < 16 ||
        atomSize > file.size
    ) {
        throw new Error("INVALID_MP4_CONTAINER");
    }

    return true;
}

export function validateStoryVideoMetadata({
    duration,width,height
} = {}) {
    const policy = STORY_VIDEO_POLICY;

    if (
        !Number.isFinite(duration) ||
        duration <= 0
    ) {
        throw new Error("INVALID_VIDEO_DURATION");
    }

    if (duration > policy.maxDurationSeconds) {
        throw new Error("VIDEO_DURATION_LIMIT");
    }

    if (
        !Number.isInteger(width) ||
        !Number.isInteger(height) ||
        width <= 0 ||
        height <= 0
    ) {
        throw new Error("INVALID_VIDEO_DIMENSIONS");
    }

    if (
        Math.max(width,height) > policy.maxDimension ||
        width * height > policy.maxPixels
    ) {
        throw new Error("VIDEO_RESOLUTION_LIMIT");
    }

    return {duration,width,height};
}

export async function prepareStoryVideo(file,{
    signal
} = {}) {
    if (signal?.aborted) {
        throw new Error("VIDEO_PROCESSING_CANCELLED");
    }

    await validateStoryVideoFile(file);

    if (signal?.aborted) {
        throw new Error("VIDEO_PROCESSING_CANCELLED");
    }

    if (typeof document === "undefined") {
        throw new Error("VIDEO_BROWSER_REQUIRED");
    }

    const video = document.createElement("video");
    const url = URL.createObjectURL(file);

    video.preload = "auto";
    video.muted = true;
    video.playsInline = true;

    try {
        const metadata = await new Promise((resolve,reject) => {
            let settled = false;
            let timer;

            function cleanup() {
                clearTimeout(timer);

                video.removeEventListener("loadeddata",onLoad);
                video.removeEventListener("error",onError);

                signal?.removeEventListener("abort",onAbort);
            }

            function finish(error,value) {
                if (settled) return;

                settled = true;
                cleanup();

                if (error) reject(error);
                else resolve(value);
            }

            function onLoad() {
                try {
                    finish(null,validateStoryVideoMetadata({
                        duration:video.duration,
                        width:video.videoWidth,
                        height:video.videoHeight
                    }));
                } catch (error) {
                    finish(error);
                }
            }

            function onError() {
                finish(new Error("VIDEO_DECODE_FAILED"));
            }

            function onAbort() {
                finish(new Error("VIDEO_PROCESSING_CANCELLED"));
            }

            timer = setTimeout(() => {
                finish(new Error("VIDEO_DECODE_TIMEOUT"));
            },STORY_VIDEO_POLICY.decodeTimeoutMs);

            video.addEventListener("loadeddata",onLoad);
            video.addEventListener("error",onError);
            signal?.addEventListener("abort",onAbort,{once:true});

            if (signal?.aborted) {
                onAbort();
                return;
            }

            try {
                video.src = url;
                video.load();
            } catch (error) {
                finish(error);
            }
        });

        return {
            blob:file,
            mediaType:"video",
            mimeType:file.type,
            size:file.size,
            ...metadata
        };

    } finally {
        try {
            video.removeAttribute("src");
            video.load();
        } finally {
            URL.revokeObjectURL(url);
        }
    }
}
