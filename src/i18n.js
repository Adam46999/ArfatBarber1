import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import translationEN from './translations/en.json';
import translationAR from './translations/ar.json';
import translationHE from './translations/he.json';

const resources = {
  en: { translation: translationEN },
  ar: { translation: translationAR },
  he: { translation: translationHE },
};

// V16B_LANGUAGE_SYNC

const supportedLanguages = ["ar", "he", "en"];

function normalizeLanguage(value) {
  const language = String(value || "")
    .toLowerCase()
    .split("-")[0];

  return supportedLanguages.includes(language)
    ? language
    : "ar";
}

function readSavedLanguage() {
  try {
    return normalizeLanguage(
      localStorage.getItem("lang")
    );
  } catch {
    return "ar";
  }
}

function synchronizeDocumentLanguage(value) {
  const language = normalizeLanguage(value);
  const root = document.documentElement;

  root.lang = language;
  root.dir = language === "en" ? "ltr" : "rtl";

  try {
    localStorage.setItem("lang", language);
  } catch {
    // Language changes still work without storage.
  }
}

const initialLanguage = readSavedLanguage();

synchronizeDocumentLanguage(initialLanguage);

i18n.on("languageChanged", synchronizeDocumentLanguage);

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: initialLanguage,
    supportedLngs: supportedLanguages,
    fallbackLng: "en",
    interpolation: { escapeValue: false },
  });

export default i18n;
