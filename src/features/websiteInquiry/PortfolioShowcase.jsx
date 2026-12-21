import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

import arfatDesktop from "./portfolioAssets/arfat-barber-desktop.jpg";
import arfatMobile from "./portfolioAssets/arfat-barber-mobile.jpg";
import lumoraDesktop from "./portfolioAssets/lumora-services-desktop.jpg";
import lumoraMobile from "./portfolioAssets/lumora-services-mobile.jpg";
import moDesktop from "./portfolioAssets/mo-barber-desktop.jpg";
import moMobile from "./portfolioAssets/mo-barber-mobile.jpg";

const projects = [
  {
    id: "arfat",
    name: "Arfat Barber",
    href: "/",
    desktop: arfatDesktop,
    mobile: arfatMobile,
    internal: true
  },
  {
    id: "lumora",
    name: "Lumora Cleaning",
    href: "https://lumora-website-oua2.vercel.app/",
    desktop: lumoraDesktop,
    mobile: lumoraMobile
  },
  {
    id: "mo",
    name: "MO Barber",
    href: "https://mo-barber-eight.vercel.app/",
    desktop: moDesktop,
    mobile: moMobile
  }
];

const copy = {
  ar: {
    title: "أعمالنا على أرض الواقع",
    intro: "مواقع حقيقية، بتصاميم مختلفة تناسب كل مصلحة.",
    visit: "شاهد الموقع",
    desktop: "معاينة الموقع على الكمبيوتر",
    mobile: "معاينة الموقع على الهاتف",
    projects: [
      "موقع حلاقة يجمع عرض الخدمات وحجز المواعيد ومتابعة الحجوزات.",
      "موقع لخدمات تنظيف الكنب والسجاد، مع عرض الخدمات وتجهيز طلب التنظيف.",
      "هوية رقمية لصالون حلاقة، مع حجز المواعيد والتحقق من الحجز."
    ]
  },
  he: {
    title: "העבודות שלנו בפועל",
    intro: "אתרים אמיתיים בעיצובים המותאמים לכל עסק.",
    visit: "לאתר",
    desktop: "תצוגת האתר במחשב",
    mobile: "תצוגת האתר בטלפון",
    projects: [
      "אתר למספרה עם הצגת שירותים, הזמנת תורים ומעקב אחר הזמנות.",
      "אתר לשירותי ניקוי ספות ושטיחים עם הצגת שירותים והכנת הזמנה.",
      "זהות דיגיטלית למספרה עם הזמנת תורים ובדיקת הזמנה."
    ]
  },
  en: {
    title: "Our work in action",
    intro: "Real websites, with designs tailored to different businesses.",
    visit: "Visit website",
    desktop: "Desktop website preview",
    mobile: "Mobile website preview",
    projects: [
      "A barbershop website with service discovery, booking and appointment tracking.",
      "A sofa and carpet cleaning website with service discovery and order preparation.",
      "A digital identity for a barbershop with booking and appointment verification."
    ]
  }
};

export default function PortfolioShowcase({ language }) {

  const t = copy[language] || copy.ar;

  return (
    <section className="wapi-portfolio wapi-section" aria-labelledby="wapi-portfolio-title">

      <h2 id="wapi-portfolio-title">{t.title}</h2>
      <p className="wapi-portfolio-intro">{t.intro}</p>

      <div className="wapi-portfolio-grid">
        {projects.map((project, index) => {

          const action = (
            <>
              {t.visit}
              <ArrowUpRight size={17} aria-hidden="true" />
            </>
          );

          const label = `${t.visit}: ${project.name}`;

          return (
            <article
              className="wapi-project-card"
              data-project={project.id}
              key={project.id}
            >
              <div className="wapi-project-previews" dir="ltr">

                <img
                  src={project.desktop}
                  alt={`${project.name} — ${t.desktop}`}
                  width="1200"
                  height="760"
                  loading="lazy"
                  decoding="async"
                />

                <img
                  src={project.mobile}
                  alt={`${project.name} — ${t.mobile}`}
                  width="390"
                  height="680"
                  loading="lazy"
                  decoding="async"
                />

              </div>

              <div className="wapi-project-body">

                <h3 dir="ltr">{project.name}</h3>
                <p>{t.projects[index]}</p>

                {project.internal ? (
                  <Link
                    className="wapi-secondary wapi-project-link"
                    to={project.href}
                    aria-label={label}
                  >
                    {action}
                  </Link>
                ) : (
                  <a
                    className="wapi-secondary wapi-project-link"
                    href={project.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                  >
                    {action}
                  </a>
                )}

              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}