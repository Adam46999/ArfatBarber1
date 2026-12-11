import { useEffect, useSyncExternalStore } from "react";
import { useTranslation } from "react-i18next";
import { Moon, Sun } from "lucide-react";

const STORAGE_KEY = "arfat-theme";
const CHANGE_EVENT = "arfat-theme-change";
const MEDIA_QUERY = "(prefers-color-scheme: dark)";

let memoryMode = null;

function getMode() {
  if (memoryMode) return memoryMode;

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);

    if (saved === "light" || saved === "dark") {
      return saved;
    }
  } catch {
    // Storage may be unavailable.
  }

  return "system";
}

function getResolvedTheme() {
  const mode = getMode();

  if (mode !== "system") return mode;

  return window.matchMedia(MEDIA_QUERY).matches
    ? "dark"
    : "light";
}

function applyTheme() {
  document.documentElement.dataset.arfatTheme =
    getResolvedTheme();
}

function subscribe(listener) {
  const media = window.matchMedia(MEDIA_QUERY);

  const handleChange = () => {
    applyTheme();
    listener();
  };

  const handleStorage = (event) => {
    if (event.key !== STORAGE_KEY && event.key !== null) {
      return;
    }

    memoryMode = null;
    handleChange();
  };

  window.addEventListener(CHANGE_EVENT, handleChange);
  window.addEventListener("storage", handleStorage);

  if (media.addEventListener) {
    media.addEventListener("change", handleChange);
  } else {
    media.addListener(handleChange);
  }

  return () => {
    window.removeEventListener(CHANGE_EVENT, handleChange);
    window.removeEventListener("storage", handleStorage);

    if (media.removeEventListener) {
      media.removeEventListener("change", handleChange);
    } else {
      media.removeListener(handleChange);
    }
  };
}

function setTheme(mode) {
  memoryMode = mode;

  try {
    window.localStorage.setItem(STORAGE_KEY, mode);
  } catch {
    // Continue with the in-memory preference.
  }

  applyTheme();

  window.dispatchEvent(new Event(CHANGE_EVENT));
}

const labels = {
  ar: {
    light: "\u062A\u0628\u062F\u064A\u0644 \u0625\u0644\u0649 \u0627\u0644\u0648\u0636\u0639 \u0627\u0644\u0641\u0627\u062A\u062D",
    dark: "\u062A\u0628\u062F\u064A\u0644 \u0625\u0644\u0649 \u0627\u0644\u0648\u0636\u0639 \u0627\u0644\u062F\u0627\u0643\u0646",
  },
  he: {
    light: "\u05DE\u05E2\u05D1\u05E8 \u05DC\u05DE\u05E6\u05D1 \u05D1\u05D4\u05D9\u05E8",
    dark: "\u05DE\u05E2\u05D1\u05E8 \u05DC\u05DE\u05E6\u05D1 \u05DB\u05D4\u05D4",
  },
  en: {
    light: "Switch to light mode",
    dark: "Switch to dark mode",
  },
};

export default function ThemeSelector() {
  const { i18n } = useTranslation();

  const theme = useSyncExternalStore(
    subscribe,
    getResolvedTheme,
    () => "light"
  );

  useEffect(() => {
    applyTheme();
  }, [theme]);

  const isDark = theme === "dark";
  const nextTheme = isDark ? "light" : "dark";

  const language = (
    i18n.resolvedLanguage ||
    i18n.language ||
    "ar"
  ).split("-")[0];

  const label = (labels[language] || labels.en)[nextTheme];

  const Icon = isDark ? Sun : Moon;

  return (
    <button
      type="button"
      className="arfat-theme-picker arfat-theme-toggle"
      onClick={() => setTheme(nextTheme)}
      aria-label={label}
      title={label}
    >
      <Icon
        key={theme}
        className="arfat-theme-toggle-icon"
        size={20}
        strokeWidth={1.8}
        aria-hidden="true"
      />
    </button>
  );
}