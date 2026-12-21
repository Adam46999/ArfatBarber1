import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Camera, Images, X, ImagePlus, LoaderCircle, Check } from "lucide-react";
import { prepareStoryImage } from "../../services/storyImageProcessor.mjs";
import { prepareStoryVideo } from "../../services/storyVideoProcessor.mjs";
import { createImagePublicationController } from "../../services/storyPublicationDeadline.mjs";
import "./storyComposer.css";

export default function StoryComposer({ onClose, onPublish, onHome, allowVideo = false }) {
  const gallery = useRef(null);
  const camera = useRef(null);
  const dialog = useRef(null);
  const revision = useRef(0);
  const videoAbort = useRef(null);
  const busy = useRef(false);
  const mounted = useRef(false);
  const imagePublication = useRef(null);
  if (!imagePublication.current) {
    imagePublication.current = createImagePublicationController();
  }

  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState("");
  const [processing, setProcessing] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [pendingConfirmation, setPendingConfirmation] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    mounted.current = true;
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.current?.focus();

    const keydown = e => {
      if (e.key === "Escape" && !busy.current) {
        e.preventDefault();
        onClose();
      }

      if (e.key !== "Tab") return;

      const controls = Array.from(
        dialog.current?.querySelectorAll(
          'button:not([disabled]), [href], [tabindex="0"]'
        ) || []
      ).filter(el => el.getClientRects().length);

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
    };

    document.addEventListener("keydown", keydown);

    return () => {
      mounted.current = false;
      videoAbort.current?.abort();
      revision.current += 1;
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", keydown);
      previous?.focus();
    };
  }, [onClose]);

  useEffect(() => {
    if (!photo) {
      setPreview("");
      return;
    }

    const url = URL.createObjectURL(photo.blob);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  async function selectImage(event) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file || busy.current || pendingConfirmation) return;

    videoAbort.current?.abort();

    const controller = new AbortController();
    videoAbort.current = controller;

    const isVideo = allowVideo && (
      file.type.startsWith("video/") ||
      /\.(mp4|mov|webm|m4v)$/i.test(file.name || "")
    );

    const request = ++revision.current;
    setProcessing(true);
    setError("");

    try {
      const result = isVideo
        ? await prepareStoryVideo(file,{signal:controller.signal})
        : await prepareStoryImage(file);
      if (revision.current !== request || !mounted.current) return;
      setPhoto(result);
    } catch (err) {
      if (revision.current !== request || !mounted.current) return;

      if (isVideo) {
        const messages = {
          VIDEO_DURATION_LIMIT: "الفيديو طويل. اختر فيديو مدته 15 ثانية أو أقل.",
          VIDEO_SIZE_LIMIT: "حجم الفيديو كبير. اختر فيديو آخر.",
          VIDEO_RESOLUTION_LIMIT: "دقة الفيديو عالية جدًا. اختر فيديو آخر.",
          UNSUPPORTED_VIDEO_FORMAT: "هذا الفيديو غير مدعوم. اختر فيديو آخر.",
          VIDEO_DECODE_FAILED: "تعذر فتح الفيديو. اختر فيديو آخر.",
          VIDEO_DECODE_TIMEOUT: "تعذر تجهيز الفيديو. حاول مرة أخرى."
        };

        const message = messages[err.message] ||
          "تعذر تجهيز الفيديو. اختر فيديو آخر.";

        setError(
          photo ? message + " المحتوى السابق لم يتغير." : message
        );
      } else {
        setError(
          err.message === "INVALID_FILE_SIZE"
            ? "اختر صورة بحجم أقل من 20 ميجابايت."
            : "تعذر تجهيز هذه الصورة. اختر صورة أخرى أو التقط صورة جديدة."
        );
      }
    } finally {
      if (revision.current === request && mounted.current) {
        setProcessing(false);
      }
    }
  }

  function removePhoto() {
    if (busy.current || pendingConfirmation) return;
    videoAbort.current?.abort();
    revision.current += 1;
    setPhoto(null);
    setPreview("");
    setProcessing(false);
    setError("");
  }

  async function publish() {
    if (!photo || processing || busy.current) return;
    if (typeof onPublish !== "function") return;

    busy.current = true;
    setPublishing(true);
    setError("");

    try {
      const start = async () => {
        const value = await onPublish(photo);

        if (value?.committed !== true) {
          throw new Error("PUBLICATION_NOT_CONFIRMED");
        }

        return value;
      };

      const result = photo.mediaType === "video"
        ? await start()
        : await imagePublication.current.wait(photo.blob, start);

      if (!mounted.current) return;
      setPendingConfirmation(false);

      if (result?.committed !== true) {
        throw new Error("PUBLICATION_NOT_CONFIRMED");
      }

      onClose();
    } catch (failure) {
      if (mounted.current) {
        const pending = failure.code === "STORY_PUBLICATION_PENDING";
        setPendingConfirmation(pending);
        setError(pending
          ? "تأخر تأكيد النشر. صورتك محفوظة، اضغط تحقق من النشر قبل إعادة المحاولة."
          : "تعذر نشر الستوري. المحتوى محفوظ في المعاينة، حاول مرة أخرى."
        );
      }
    } finally {
      busy.current = false;
      if (mounted.current) setPublishing(false);
    }
  }

  return createPortal(
    <div className="arfat-story-composer-backdrop" dir="rtl">
      <section
        ref={dialog}
        className="arfat-story-composer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="arfat-composer-title"
        tabIndex={-1}
        data-no-page-swipe
      >
        <header className="story-composer-header">
          <div>
            <h2 id="arfat-composer-title">إضافة ستوري</h2>
            <p>شارك جديدك مع زبائنك</p>
          </div>
          <button
            type="button"
            className="story-composer-icon"
            aria-label="إغلاق"
            disabled={publishing}
            onClick={onClose}
          >
            <X aria-hidden="true" size={22} />
          </button>
        </header>

        <input
          ref={gallery}
          type="file"
          accept={allowVideo ? "image/*,video/*" : "image/*"}
          hidden
          onChange={selectImage}
        />
        <input
          ref={camera}
          type="file"
          accept="image/*"
          capture="environment"
          hidden
          onChange={selectImage}
        />

        <div className="story-composer-body">
          <div className="story-composer-preview" aria-busy={processing}>
            {preview ? (
              (photo?.mediaType === "video" ? (
                <video
                  src={preview}
                  controls
                  muted
                  playsInline
                  preload="metadata"
                  tabIndex={0}
                  aria-label="معاينة الفيديو"
                />
              ) : (
                <img src={preview} alt="معاينة صورة الستوري" />
              ))
            ) : (
              <div className="story-composer-empty">
                <ImagePlus size={42} strokeWidth={1.4} aria-hidden="true" />
                <strong>لحظات تستحق المشاركة</strong>
                <span>{allowVideo ? "اختر صورة أو فيديو حتى 15 ثانية" : "اختر صورة أو التقط واحدة جديدة"}</span>
              </div>
            )}

            {processing && (
              <div className="story-composer-processing" role="status">
                <LoaderCircle size={28} aria-hidden="true" />
                {allowVideo ? "جاري تجهيز المحتوى..." : "جاري تجهيز الصورة..."}
              </div>
            )}

            {photo && !publishing && !pendingConfirmation && (
              <button
                type="button"
                className="story-composer-remove"
                onClick={removePhoto}
                aria-label={photo?.mediaType === "video" ? "إزالة الفيديو" : "إزالة الصورة"}
              >
                <X size={19} aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="story-composer-sources">
            <button
              type="button"
              disabled={publishing || pendingConfirmation}
              onClick={() => camera.current?.click()}
            >
              <Camera size={22} aria-hidden="true" />
              تصوير
            </button>
            <button
              type="button"
              disabled={publishing || pendingConfirmation}
              onClick={() => gallery.current?.click()}
            >
              <Images size={22} aria-hidden="true" />
              {allowVideo ? (photo ? "تغيير المحتوى" : "معرض الهاتف") : (photo ? "تغيير الصورة" : "صور الهاتف")}
            </button>
          </div>

          {error && (
            <p className="story-composer-error" role="alert">
              {error}
            </p>
          )}
        </div>

        <footer className="story-composer-footer">
          <button
            type="button"
            className="story-composer-publish"
            disabled={!photo || processing || publishing || !onPublish}
            onClick={publish}
          >
            {publishing ? (
              <LoaderCircle size={21} aria-hidden="true" />
            ) : (
              <Check size={21} aria-hidden="true" />
            )}
            {publishing ? "جاري النشر..." : pendingConfirmation ? "تحقق من النشر" : "نشر الستوري"}
          </button>

          <p>تظهر الستوري للزبائن لمدة 24 ساعة</p>

          {onHome && (
            <button
              type="button"
              className="story-composer-home"
              disabled={processing || publishing}
              onClick={onHome}
            >
              العودة إلى الرئيسية
            </button>
          )}
        </footer>
      </section>
    </div>,
    document.body
  );
}
