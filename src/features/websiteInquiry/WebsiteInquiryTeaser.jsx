import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowUpRight, MonitorSmartphone } from "lucide-react";
import { getInquiryLanguage, WEBAPPIX_ROUTE } from "./contact.mjs";

import "./webappix-teaser.css";

const copy = {
  ar: {
    title: "عجبك الموقع؟",
    body: "مصلحتك بتستاهل حضور رقمي احترافي.",
    action: "خلّينا نبني موقعك"
  },
  he: {
    title: "אהבתם את האתר?",
    body: "גם לעסק שלכם מגיעה נוכחות דיגיטלית מקצועית.",
    action: "בואו נבנה את האתר שלכם"
  },
  en: {
    title: "Like this website?",
    body: "Give your business a professional digital presence.",
    action: "Let's build your website"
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
    <aside ref={cardRef} data-webappix-visible={visible ? "true" : "false"}
      dir={language === "en" ? "ltr" : "rtl"}
      lang={language}
      className="webappix-teaser mt-10 rounded-2xl border border-white/10 bg-[#181c18] p-5 text-center"
    >
      <MonitorSmartphone size={26} className="webappix-teaser-icon mx-auto text-[#a3e635]" aria-hidden="true" />

      <p className="mt-3 text-lg font-bold text-white">{t.title}</p>
      <p className="mt-1 text-sm leading-6 text-[#c1c9be]">{t.body}</p>

      <Link
        data-testid="website-inquiry-teaser"
        to={WEBAPPIX_ROUTE}
        className="webappix-teaser-action mt-4 inline-flex min-h-[48px] max-w-full items-center justify-center gap-2 rounded-xl bg-[#a3e635] px-4 py-3 text-sm font-bold text-[#17210a] transition hover:bg-[#bef264] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#a3e635]"
      >
        {t.action}
        <ArrowUpRight size={17} aria-hidden="true" />
      </Link>

      <p dir="ltr" className="mt-3 text-xs font-semibold tracking-wide text-[#a3e635]">
        WebAppix
      </p>
    </aside>
  );
}