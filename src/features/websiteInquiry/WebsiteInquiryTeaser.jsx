import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowUpRight, MonitorSmartphone } from "lucide-react";
import { getInquiryLanguage, WEBAPPIX_ROUTE } from "./contact.mjs";

import "./webappix-teaser.css";

const copy = {
  ar: {
    title: "عجبك الموقع؟",
    body: "مواقع وتطبيقات مصممة خصيصًا لمصلحتك.",
    action: "خلّينا نحكي عن مشروعك",
    note: "استشارة أولية بدون التزام"
  },
  he: {
    title: "אהבתם את האתר?",
    body: "אתרים ואפליקציות בהתאמה אישית לעסק שלכם.",
    action: "בואו נדבר על הפרויקט שלכם",
    note: "ייעוץ ראשוני ללא התחייבות"
  },
  en: {
    title: "Like this website?",
    body: "Websites and apps designed for your business.",
    action: "Let's talk about your project",
    note: "Initial consultation, no obligation"
  }
};

export default function WebsiteInquiryTeaser() {
  const { pathname } = useLocation();
  const { i18n } = useTranslation();
  const language = getInquiryLanguage(i18n.resolvedLanguage || i18n.language);

  const cardRef = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {

    setVisible(false);

    if (
      pathname !== "/" ||
      !cardRef.current ||
      typeof IntersectionObserver === "undefined"
    ) {
      return undefined;
    }

    let intersecting = false;

    function update() {
      setVisible(
        intersecting && document.visibilityState === "visible"
      );
    }

    const observer = new IntersectionObserver(
      entries => {
        const entry = entries[0];

        intersecting = Boolean(
          entry?.isIntersecting && entry.intersectionRatio >= 0.15
        );

        update();
      },
      { threshold: 0.15 }
    );

    observer.observe(cardRef.current);

    document.addEventListener("visibilitychange", update);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [pathname]);

  if (pathname !== "/") return null;

  const t = copy[language];

  return (
    <aside
      ref={cardRef}
      data-webappix-visible={visible ? "true" : "false"}
      dir={language === "en" ? "ltr" : "rtl"}
      lang={language}
      className="webappix-teaser"
    >
      <div className="webappix-teaser-main">
        <div className="webappix-teaser-mark">
          <MonitorSmartphone
            size={24}
            className="webappix-teaser-icon"
            aria-hidden="true"
          />
        </div>

        <div className="webappix-teaser-copy">
          <span className="webappix-teaser-brand" dir="ltr">
            Web<span>Appix</span>
          </span>

          <p className="webappix-teaser-title">{t.title}</p>
          <p className="webappix-teaser-body">{t.body}</p>
        </div>
      </div>

      <div className="webappix-teaser-cta">
        <Link
          data-testid="website-inquiry-teaser"
          to={WEBAPPIX_ROUTE}
          className="webappix-teaser-action"
        >
          <span>{t.action}</span>
          <ArrowUpRight size={16} aria-hidden="true" />
        </Link>

        <p className="webappix-teaser-note">{t.note}</p>
      </div>
    </aside>
  );
}