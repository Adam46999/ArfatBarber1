import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

const messages = {
  ar: {
    loading: "جاري تحميل الصورة",
    failed: "تعذر تحميل الصورة",
    retry: "إعادة المحاولة",
  },
  he: {
    loading: "התמונה נטענת",
    failed: "טעינת התמונה נכשלה",
    retry: "ניסיון חוזר",
  },
  en: {
    loading: "Loading image",
    failed: "Unable to load image",
    retry: "Try again",
  },
};

export default function PortfolioImage({
  src,
  fallbackSrc,
  upgradeSrc,
  active = false,
  className = "",
  loading = "lazy",
  fetchPriority = "auto",
  ...props
}) {
  const { i18n } = useTranslation();

  const language = (
    i18n.resolvedLanguage ||
    i18n.language ||
    "ar"
  ).toLowerCase().split("-")[0];

  const text = messages[language] || messages.en;

  const imageRef = useRef(null);
  const upgradeFailed = useRef(false);

  const [currentSrc, setCurrentSrc] = useState(src);
  const [status, setStatus] = useState("loading");
  const [showLoading, setShowLoading] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (
      imageRef.current?.complete &&
      imageRef.current?.naturalWidth > 0
    ) {
      setStatus("ready");
    }
  }, [currentSrc, attempt]);

  useEffect(() => {
    setShowLoading(false);

    if (!active || status !== "loading") return;

    const timer = window.setTimeout(
      () => setShowLoading(true),
      220
    );

    return () => window.clearTimeout(timer);
  }, [active, status]);

  useEffect(() => {
    if (
      !active ||
      status !== "ready" ||
      !upgradeSrc ||
      currentSrc === upgradeSrc ||
      upgradeFailed.current
    ) {
      return;
    }

    let cancelled = false;
    const image = new Image();

    image.decoding = "async";
    image.fetchPriority = "high";

    image.onload = async () => {
      try {
        if (image.decode) await image.decode();
      } catch {
        if (!image.naturalWidth) return;
      }

      if (!cancelled) {
        setCurrentSrc(upgradeSrc);
      }
    };

    image.onerror = () => {
      if (!cancelled) {
        upgradeFailed.current = true;
      }
    };

    image.src = upgradeSrc;

    return () => {
      cancelled = true;
      image.onload = null;
      image.onerror = null;
    };
  }, [active, status, upgradeSrc, currentSrc, attempt]);

  const handleError = () => {
    if (
      currentSrc === upgradeSrc &&
      src !== currentSrc
    ) {
      upgradeFailed.current = true;
      setStatus("loading");
      setCurrentSrc(src);
      return;
    }

    if (
      fallbackSrc &&
      fallbackSrc !== currentSrc &&
      !upgradeFailed.current
    ) {
      upgradeFailed.current = true;
      setStatus("loading");
      setCurrentSrc(fallbackSrc);
      return;
    }

    setStatus("error");
  };

  const retry = (event) => {
    event.preventDefault();
    event.stopPropagation();

    upgradeFailed.current = false;
    setStatus("loading");
    setCurrentSrc(src);
    setAttempt((value) => value + 1);
  };

  const requestSrc =
    attempt > 0
      ? `${currentSrc}${currentSrc.includes("?") ? "&" : "?"}retry=${attempt}`
      : currentSrc;

  return (
    <>
      <img
        {...props}
        ref={imageRef}
        src={requestSrc}
        loading={active ? "eager" : loading}
        fetchPriority={active ? fetchPriority : "low"}
        decoding="async"
        className={className}
        onLoad={() => setStatus("ready")}
        onError={handleError}
        style={{
          ...props.style,
          visibility: status === "error" ? "hidden" : undefined,
        }}
      />

      {active && showLoading && status === "loading" && (
        <span
          className="arfat-image-loading"
          role="status"
          aria-label={text.loading}
        >
          <span className="arfat-image-spinner" aria-hidden="true" />
        </span>
      )}

      {active && status === "error" && (
        <span
          className="arfat-image-error"
          role="status"
        >
          <span>{text.failed}</span>
          <span
            className="arfat-image-retry"
            role="button"
            tabIndex={0}
            aria-label={text.retry}
            onKeyDown={(event) => {
              if (
                event.key === "Enter" ||
                event.key === " "
              ) {
                retry(event);
              }
            }}
            onKeyUp={(event) => {
              if (
                event.key === "Enter" ||
                event.key === " "
              ) {
                event.preventDefault();
                event.stopPropagation();
              }
            }}
            data-swiper-no-swiping
            onPointerDown={(event) => event.stopPropagation()}
            onTouchStart={(event) => event.stopPropagation()}
            onClick={retry}
          >
            {text.retry}
          </span>
        </span>
      )}
    </>
  );
}
