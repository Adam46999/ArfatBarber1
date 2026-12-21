import React, {
  useCallback, useEffect, useRef, useState
} from "react";
import { createPortal } from "react-dom";
import { X, Pause, Play, ChevronLeft, ChevronRight, RotateCw, Plus, Trash2, Volume2, VolumeX } from "lucide-react";
import logo from "../../assets/arfatblacklogo.png";
import { validateStoryVideoFile, validateStoryVideoMetadata } from "../../services/storyVideoProcessor.mjs";
import "./storyViewer.css";

const DURATION = 7000;

const translations = {
  ar: {
    title: "ستوري أرفات",
    close: "إغلاق الستوري",
    next: "الستوري التالية",
    previous: "الستوري السابقة",
    pause: "إيقاف مؤقت",
    play: "متابعة",
    loading: "جاري تحميل الصورة...",
    error: "تعذر تحميل الصورة",
    retry: "إعادة المحاولة",
    hint: "المس للتنقل، واضغط مطولاً للإيقاف",
    now: "الآن",
  },
  he: {
    title: "הסטורי של ארפת",
    close: "סגירת סטורי",
    next: "הסטורי הבא",
    previous: "הסטורי הקודם",
    pause: "השהיה",
    play: "המשך",
    loading: "התמונה נטענת...",
    error: "לא ניתן לטעון את התמונה",
    retry: "נסה שוב",
    hint: "הקישו למעבר, לחצו ממושכות להשהיה",
    now: "עכשיו",
  },
  en: {
    title: "Arfat Stories",
    close: "Close story",
    next: "Next story",
    previous: "Previous story",
    pause: "Pause",
    play: "Resume",
    loading: "Loading image...",
    error: "Unable to load image",
    retry: "Try again",
    hint: "Tap to navigate, hold to pause",
    now: "Now",
  },
};

function publicationTime(story, language) {
  const value = Number(story?.createdAt);
  if (!Number.isFinite(value) || value <= 0)
    return translations[language].now;

  const minutes = Math.max(0, Math.floor((Date.now() - value) / 60000));
  if (minutes < 1) return translations[language].now;

  const formatter = new Intl.RelativeTimeFormat(language, {
    numeric: "always",
    style: "short",
  });

  return minutes < 60
    ? formatter.format(-minutes, "minute")
    : formatter.format(-Math.floor(minutes / 60), "hour");
}

export default function StoryViewer({
  stories = [],
  language = "ar",
  initialIndex = 0,
  onClose,
  onSeen,
  loadImage,
  loadVideo,
  allowVideo = false,
  onAdd,
  onDelete,
  onHome,
}) {
  const lang = translations[language.split("-")[0]]
    ? language.split("-")[0]
    : "en";

  const labels = translations[lang];

  const [index, setIndex] = useState(
    Math.max(0, Math.min(initialIndex, stories.length - 1))
  );

  const [progress, setProgress] = useState(0);
  const [loadedKey, setLoadedKey] = useState("");
  const [errorKey, setErrorKey] = useState("");
  const [retry, setRetry] = useState(0);
  const [remoteImage, setRemoteImage] = useState(null);
  const [remoteVideo,setRemoteVideo] = useState(null);
  const [muted,setMuted] = useState(true);
  const videoRef = useRef(null);
  const videoLoader = useRef(loadVideo);
  videoLoader.current = loadVideo;

  const imageLoader = useRef(loadImage);
  imageLoader.current = loadImage;
  const [paused, setPaused] = useState(false);
  const [holding, setHolding] = useState(false);
  const [hidden, setHidden] = useState(document.hidden);
  const [hint, setHint] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(false);
  const deleteLock = useRef(false);
  const deleteDialog = useRef(null);

  const dialog = useRef(null);
  const pointer = useRef(null);
  const elapsed = useRef(0);
  const closeRef = useRef(onClose);
  const seenRef = useRef(onSeen);
  const marked = useRef(new Set());

  closeRef.current = onClose;
  seenRef.current = onSeen;

  const story = stories[index];
  const isVideo = allowVideo && story?.mediaType === "video";
  const imageKey = `${story?.id || ""}:${retry}`;
  const ready = loadedKey === imageKey;
  const failed = errorKey === imageKey;

  const imageSource = story?.imageUrl ||
    (remoteImage?.key === imageKey
      ? remoteImage.url
      : "");

  const requiresRemoteImage = Boolean(
    story && !isVideo && !story.imageUrl
  );

  useEffect(() => {
    if (!requiresRemoteImage || !story) return;

    let cancelled = false;

    const loader = imageLoader.current;

    if (typeof loader !== "function") {
      setErrorKey(imageKey);
      return;
    }

    setRemoteImage(null);

    Promise.resolve()
      .then(() => loader(story))
      .then(url => {
        if (cancelled) return;

        if (typeof url !== "string" ||
            !url.startsWith("data:image/webp;base64,")) {
          throw new Error("INVALID_REMOTE_STORY_IMAGE");
        }

        if (story.expiresAt <= Date.now()) {
          throw new Error("STORY_EXPIRED");
        }

        setRemoteImage({
          key: imageKey,
          url
        });
      })
      .catch(() => {
        if (!cancelled) {
          setErrorKey(imageKey);
        }
      });

    return () => {
      cancelled = true;
    };

  }, [
    imageKey,
    requiresRemoteImage,
    story?.expiresAt
  ]);

  const close = useCallback(() => {
    closeRef.current?.();
  }, []);

  const goTo = useCallback(nextIndex => {
    if (nextIndex >= stories.length) {
      close();
      return;
    }

    elapsed.current = 0;
    setProgress(0);
    setLoadedKey("");
    setErrorKey("");
    setHolding(false);
    setHint(false);
    setRetry(value => value + 1);
    setIndex(Math.max(0, nextIndex));
  }, [stories.length, close]);

  useEffect(() => {
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    dialog.current?.focus();

    function visibility() {
      setHidden(document.hidden);
      setHolding(false);
      pointer.current = null;
    }

    document.addEventListener("visibilitychange", visibility);

    return () => {
      document.removeEventListener("visibilitychange", visibility);
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, []);

  useEffect(() => {
    if (!story) {
      close();
      return;
    }

    if (!Number.isFinite(story.expiresAt)) return;

    const remaining = story.expiresAt - Date.now();

    if (remaining <= 0) {
      goTo(index + 1);
      return;
    }

    const timer = setTimeout(
      () => goTo(index + 1),
      Math.min(remaining, 2147483647)
    );

    return () => clearTimeout(timer);
  }, [story, index, goTo, close]);

  useEffect(() => {
    if (isVideo || !ready || failed || !story || paused || holding || hidden || confirmDelete || deleting)
      return;

    let frame;
    let previous = performance.now();

    function tick(now) {
      elapsed.current += Math.min(now - previous, 100);
      previous = now;

      const value = Math.min(1, elapsed.current / DURATION);
      setProgress(value);

      if (value >= 1) {
        goTo(index + 1);
      } else {
        frame = requestAnimationFrame(tick);
      }
    }

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [isVideo, ready, failed, story, paused, holding, hidden, confirmDelete, deleting, index, goTo]);

  useEffect(() => {
    const timer = setTimeout(() => setHint(false), 3500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    function keydown(e) {
      if (confirmDelete) {
        if (e.key === "Escape" && !deleteLock.current) {
          e.preventDefault();
          setConfirmDelete(false);
        }
                if (e.key === "Tab") {
          e.preventDefault();
          const controls = Array.from(
            deleteDialog.current?.querySelectorAll(
              "button:not([disabled])"
            ) || []
          );

          if (controls.length) {
            const current = controls.indexOf(document.activeElement);
            const next = current < 0
              ? (e.shiftKey ? controls.length - 1 : 0)
              : (current + (e.shiftKey ? -1 : 1)
                 + controls.length) % controls.length;

            controls[next].focus();
          }
        }

        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goTo(index + 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goTo(index - 1);
      } else if (e.key === " " && e.target === dialog.current) {
        e.preventDefault();
        setPaused(value => !value);
      } else if (e.key === "Tab") {
        const controls = Array.from(
          dialog.current?.querySelectorAll("button:not([disabled])") || []
        ).filter(node => node.getClientRects().length);

        if (!controls.length) {
          e.preventDefault();
          return;
        }

        const first = controls[0];
        const last = controls[controls.length - 1];

        if (!controls.includes(document.activeElement)) {
          e.preventDefault();
          (e.shiftKey ? last : first).focus();
        } else if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener("keydown", keydown);
    return () => document.removeEventListener("keydown", keydown);
  }, [index, goTo, close, confirmDelete]);

  useEffect(() => {
    if (!confirmDelete) return;

    const previous = document.activeElement;
    deleteDialog.current?.querySelector("button")?.focus();

    return () => {
      if (previous?.isConnected) previous.focus();
    };
  }, [confirmDelete]);

  async function removeCurrentStory() {
    if (!story || deleteLock.current || !onDelete) return;

    deleteLock.current = true;
    setDeleting(true);
    setDeleteError(false);

    try {
      const result = await onDelete(story.id);
      if (result?.committed !== true) {
        throw new Error("DELETE_NOT_CONFIRMED");
      }
      close();
    } catch {
      setDeleteError(true);
    } finally {
      deleteLock.current = false;
      setDeleting(false);
    }
  }

  useEffect(() => {
    setConfirmDelete(false);
    setDeleteError(false);
  }, [story?.id]);

  const videoSource = remoteVideo?.key === imageKey
    ? remoteVideo.url
    : "";

  useEffect(() => {
    if (!isVideo || !story) return;

    let cancelled = false;
    let objectUrl = "";

    setRemoteVideo(null);

    Promise.resolve()
      .then(async () => {
        if (story.expiresAt <= Date.now()) {
          throw new Error("STORY_EXPIRED");
        }

        const blob = story.videoBlob ||
          await videoLoader.current?.(story);

        await validateStoryVideoFile(blob);

        if (cancelled) return;

        if (story.expiresAt <= Date.now()) {
          throw new Error("STORY_EXPIRED");
        }

        objectUrl = URL.createObjectURL(blob);

        setRemoteVideo({
          key:imageKey,
          url:objectUrl
        });
      })
      .catch(() => {
        if (!cancelled) setErrorKey(imageKey);
      });

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  },[isVideo,imageKey,story?.expiresAt,story?.videoBlob]);

  useEffect(() => {
    const video = videoRef.current;

    if (!isVideo || !video || !ready) return;

    let cancelled = false;

    if (failed || paused || holding || hidden || confirmDelete || deleting) {
      video.pause();
      return;
    }

    video.play().catch(() => {
      if (!cancelled) setPaused(true);
    });

    return () => {
      cancelled = true;
      video.pause();
    };
  },[
    isVideo,videoSource,ready,failed,paused,
    holding,hidden,confirmDelete,deleting
  ]);

  function videoLoaded(event) {
    const video = event.currentTarget;

    try {
      validateStoryVideoMetadata({
        duration:video.duration,
        width:video.videoWidth,
        height:video.videoHeight
      });

      setLoadedKey(imageKey);

      if (story?.id && !marked.current.has(story.id)) {
        marked.current.add(story.id);
        seenRef.current?.(story.id);
      }

    } catch {
      video.pause();
      setErrorKey(imageKey);
    }
  }

  function videoProgress(event) {
    const video = event.currentTarget;

    if (
      Number.isFinite(video.duration) &&
      video.duration > 0
    ) {
      setProgress(Math.min(
        1,video.currentTime/video.duration
      ));
    }
  }

  const muteLabel = {
    ar:muted ? "تشغيل الصوت" : "كتم الصوت",
    he:muted ? "הפעלת קול" : "השתקה",
    en:muted ? "Unmute" : "Mute"
  }[lang];

  function imageLoaded(event) {
    if (!event.currentTarget.naturalWidth) return;

    setLoadedKey(imageKey);

    if (story?.id && !marked.current.has(story.id)) {
      marked.current.add(story.id);
      seenRef.current?.(story.id);
    }
  }

  function pointerDown(event) {
    if (confirmDelete || deleting) return;
    if (event.button !== 0 || !event.isPrimary) return;

    pointer.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      at: performance.now(),
    };

    event.currentTarget.setPointerCapture(event.pointerId);
    setHolding(true);
    setHint(false);
  }

  function cancelPointer() {
    pointer.current = null;
    setHolding(false);
  }

  function pointerUp(event) {
    if (confirmDelete || deleting) {
      cancelPointer();
      return;
    }
    const start = pointer.current;

    cancelPointer();

    if (!start || start.id !== event.pointerId) return;

    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;

    if (Math.abs(dy) > 90 && Math.abs(dy) > Math.abs(dx)) {
      if (dy > 0) close();
      return;
    }

    if (Math.abs(dx) > 45) {
      goTo(index + (dx < 0 ? 1 : -1));
      return;
    }

    if (performance.now() - start.at > 300 || Math.abs(dy) > 20)
      return;

    const rect = event.currentTarget.getBoundingClientRect();
    goTo(index + (event.clientX > rect.left + rect.width / 2 ? 1 : -1));
  }

  if (!story) return null;

  return createPortal(
    <div className="arfat-story-viewer-backdrop" dir="ltr">
      <section
        ref={dialog}
        className="arfat-story-viewer"
        role="dialog"
        aria-modal="true"
        aria-label={labels.title}
        tabIndex={-1}
        data-no-page-swipe
      >
        <header className="story-viewer-header">
          <div className="story-viewer-progress" aria-hidden="true">
            {stories.map((item, i) => (
              <span key={item.id}>
                <i style={{
                  transform: `scaleX(${i < index ? 1 : i === index ? progress : 0})`
                }} />
              </span>
            ))}
          </div>

          <div className="story-viewer-toolbar">
            <img src={logo} alt="" className="story-viewer-avatar" />
            <div className="story-viewer-identity">
              <strong>Arfat Barber</strong>
              <span>{publicationTime(story, lang)}</span>
            </div>

            {isVideo && (
              <button
                type="button"
                aria-label={muteLabel}
                onClick={() => setMuted(value => !value)}
              >
                {muted ? <VolumeX size={21} /> : <Volume2 size={21} />}
              </button>
            )}
            <button
              type="button"
              aria-label={paused ? labels.play : labels.pause}
              onClick={() => setPaused(value => !value)}
            >
              {paused ? <Play size={21} /> : <Pause size={21} />}
            </button>

            <button
              type="button"
              aria-label={labels.close}
              onClick={close}
            >
              <X size={24} />
            </button>
          </div>
        </header>

        <div className="story-viewer-media">
          {isVideo && !failed && videoSource && (
            <video
              key={imageKey}
              ref={videoRef}
              src={videoSource}
              className="story-viewer-video"
              muted={muted}
              playsInline
              preload="auto"
              onLoadedData={videoLoaded}
              onTimeUpdate={videoProgress}
              onError={() => setErrorKey(imageKey)}
              onEnded={() => goTo(index + 1)}
            />
          )}

          {!isVideo && !failed && imageSource && (
            <img
              key={imageKey}
              className="story-viewer-image"
              src={imageSource}
              alt={story.alt || labels.title}
              onLoad={imageLoaded}
              onError={() => setErrorKey(imageKey)}
              draggable={false}
            />
          )}

          {!ready && !failed && (
            <div className="story-viewer-status" role="status">
              {isVideo ? ({ar:"جاري تحميل الفيديو...",he:"הווידאו נטען...",en:"Loading video..."})[lang] : labels.loading}
            </div>
          )}

          {failed ? (
            <div className="story-viewer-status" role="alert">
              <span>{isVideo ? ({ar:"تعذر تحميل الفيديو",he:"לא ניתן לטעון את הווידאו",en:"Unable to load video"})[lang] : labels.error}</span>
              <button onClick={() => {
                setErrorKey("");
                setLoadedKey("");
                setRetry(value => value + 1);
              }}>
                <RotateCw size={18} />
                {labels.retry}
              </button>
            </div>
          ) : (
            <div
              className="story-viewer-touch"
              aria-hidden="true"
              onPointerDown={pointerDown}
              onPointerUp={pointerUp}
              onPointerCancel={cancelPointer}
              onLostPointerCapture={cancelPointer}
              onContextMenu={e => e.preventDefault()}
            />
          )}
          {hint && !confirmDelete && !deleting && (
            <div className="story-viewer-hint" aria-hidden="true">
              {labels.hint}
            </div>
          )}
        </div>

        <footer className="story-viewer-footer">
          <button
            type="button"
            onClick={() => goTo(index - 1)}
            aria-label={labels.previous}
            disabled={index === 0}
          >
            <ChevronLeft size={24} />
          </button>

          <span aria-live="polite">
            {index + 1} / {stories.length}
          </span>

          <button
            type="button"
            onClick={() => goTo(index + 1)}
            aria-label={labels.next}
          >
            <ChevronRight size={24} />
          </button>
        </footer>

        {(onAdd || onDelete || onHome) && (
          <div className="story-owner-actions" dir="rtl">
            {onAdd && (
              <button type="button" onClick={onAdd}>
                <Plus size={20} aria-hidden="true" />
                إضافة ستوري
              </button>
            )}
            {onDelete && (
              <button type="button" onClick={() => {
                setDeleteError(false);
                setConfirmDelete(true);
              }}>
                <Trash2 size={19} aria-hidden="true" />
                حذف
              </button>
            )}
          </div>
        )}

        {onHome && (
          <button
            type="button"
            className="story-owner-home"
            onClick={onHome}
          >
            العودة إلى الرئيسية
          </button>
        )}

        {confirmDelete && (
          <div className="story-delete-overlay" dir="rtl">
            <section
                            ref={deleteDialog}
              role="alertdialog"
              aria-modal="true"
              aria-label="تأكيد حذف الستوري"
              className="story-delete-card"
            >
              <strong>حذف الستوري؟</strong>
              <p>لن تظهر هذه الصورة للزبائن بعد حذفها.</p>
              {deleteError && (
                <p role="alert">تعذر الحذف، حاول مرة أخرى.</p>
              )}
              <div className="story-delete-actions">
                <button type="button" disabled={deleting}
                  onClick={() => setConfirmDelete(false)}>
                  إلغاء
                </button>
                <button type="button" disabled={deleting}
                  onClick={removeCurrentStory}>
                  {deleting ? "جاري الحذف..." : "تأكيد الحذف"}
                </button>
              </div>
            </section>
          </div>
        )}

        
      </section>
    </div>,
    document.body
  );
}
