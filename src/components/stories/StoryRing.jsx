import React, { useEffect, useState } from "react";
import "./stories.css";

const labels = {
  ar: "\u0634\u0648\u0641 \u062C\u062F\u064A\u062F\u0646\u0627",
  he: "\u05DE\u05D4 \u05D7\u05D3\u05E9 \u05D0\u05E6\u05DC\u05E0\u05D5",
  en: "See what's new",
};

export default function StoryRing({
  children,
  count = 0,
  unseen = true,
  storyKey = "",
  language = "ar",
  surface = "auto",
  enableHint = true,
  enableMotion = true,
}) {
  const active = Number.isFinite(count) && count > 0;
  const fresh = active && unseen;
  const [attention, setAttention] = useState(false);
  const [hint, setHint] = useState(false);

  useEffect(() => {
    setHint(false);
    setAttention(false);

    if (!fresh || !storyKey) return;

    const key = "arfat-story-discovery-v1";
    let discovered = false;

    try {
      discovered = localStorage.getItem(key) === storyKey;
    } catch {}

    if (discovered) return;

    setAttention(enableMotion);
    setHint(enableHint);

    const timer = window.setTimeout(() => {
      try {
        if (enableHint) { localStorage.setItem(key, storyKey); }
      } catch {}
      setHint(false);
      setAttention(false);
    }, 5000);

    return () => window.clearTimeout(timer);
  }, [fresh, storyKey, enableHint, enableMotion]);

  const dismiss = () => {
    if (fresh && storyKey) {
      try {
        if (enableHint) { localStorage.setItem("arfat-story-discovery-v1", storyKey); }
      } catch {}
    }
    setHint(false);
    setAttention(false);
  };

  const lang = language.split("-")[0];

  return (
    <span
      className="arfat-story-anchor"
      data-story-state={!active ? "empty" : fresh ? "fresh" : "seen"}
      data-story-surface={surface}
      data-story-motion={attention ? "active" : "idle"}
      onClickCapture={dismiss}
    >
      {children}

      {active && (
        <span className="arfat-story-ring" aria-hidden="true">
          <svg viewBox="0 0 100 100">
            <circle
              className="arfat-story-ring-track"
              cx="50"
              cy="50"
              r="47"
              pathLength="100"
              strokeDasharray={
                count > 1
                  ? `${100 / Math.min(count, 12) - 1.8} 1.8`
                  : undefined
              }
            />
            {attention && (
              <circle
                className="arfat-story-ring-shine"
                cx="50"
                cy="50"
                r="47"
                pathLength="100"
                strokeDasharray="13 87"
              />
            )}
          </svg>
        </span>
      )}

      {fresh && hint && (
        <span
          className="arfat-story-hint"
          aria-hidden="true"
          dir={lang === "ar" || lang === "he" ? "rtl" : "ltr"}
        >
          {labels[lang] || labels.en}
        </span>
      )}
    </span>
  );
}
