import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ArrowUpRight, ArrowRight, CalendarDays, Globe2,
  MessageCircle, Smartphone, Settings2, Check, Code2
} from "lucide-react";

import { getInquiryLanguage, whatsappUrl } from "./contact.mjs";
import PortfolioShowcase from "./PortfolioShowcase";
import "./websiteInquiry.css";

const content = {
  ar: {
    home: "العودة لموقع الحلاق",
    language: "اللغة",
    headline: "مصلحتك تستاهل موقع يليق فيها.",
    intro: "مواقع وتطبيقات مصمّمة حسب احتياجات مصلحتك، تساعد زبائنك يتعرّفوا عليك ويوصلولك بسهولة.",
    start: "خلّينا نحكي عن مشروعك",
    direct: "تواصل مباشر عبر واتساب",
    reassurance: "استشارة أولية بدون التزام",
    benefitsTitle: "شو ممكن يضيف الموقع لمصلحتك؟",
    benefits: [
      ["وصول أسهل", "عرّف زبائنك على خدماتك بأي وقت."],
      ["حجوزات إلكترونية", "نظام مواعيد يناسب طريقة شغلك."],
      ["تجربة موبايل", "واجهة مريحة من الهاتف والكمبيوتر."],
      ["إدارة عملية", "أدوات إدارة بحسب احتياجات مصلحتك."]
    ],
    processTitle: "كيف منشتغل معك؟",
    process: [
      "نفهم احتياجات مشروعك.",
      "نتفق على التصميم والوظائف والتكلفة.",
      "نطوّر الموقع ونفحصه قبل التسليم."
    ],
    requestTitle: "احكيلنا عن مشروعك",
    requestBody: "اختار اللي بناسبك، أو تواصل معنا مباشرة.",
    type: "نوع المصلحة",
    types: ["متجر", "مطعم أو كافيه", "صالون", "شركة خدمات", "مشروع آخر"],
    features: "الخدمات اللي بتهمك",
    options: ["موقع تعريفي", "نظام حجز", "متجر إلكتروني", "لوحة تحكم", "تطبيق", "عدة لغات"],
    details: "تفاصيل إضافية (اختياري)",
    placeholder: "احكيلنا باختصار شو ببالك...",
    send: "احكي معنا عبر واتساب",
    privacy: "اختياراتك بتجهّز رسالة واتساب فقط. ما بنخزّن بيانات الطلب بالموقع.",
    message: "مرحبا WebAppix، مهتم أعمل موقع أو تطبيق لمصلحتي.",
    unspecified: "لسه مش محدد"
  },
  he: {
    home: "חזרה לאתר המספרה",
    language: "שפה",
    headline: "לעסק שלכם מגיע אתר שמתאים לו.",
    intro: "אתרים ואפליקציות בהתאמה לצורכי העסק, כדי שלקוחות יוכלו להכיר אתכם וליצור קשר בקלות.",
    start: "בואו נבנה את האתר שלכם",
    direct: "יצירת קשר בוואטסאפ",
    reassurance: "שיחת היכרות ללא התחייבות",
    benefitsTitle: "מה אתר יכול להוסיף לעסק?",
    benefits: [
      ["נגישות ללקוחות", "הציגו את השירותים שלכם בכל שעה."],
      ["הזמנת תורים", "מערכת תורים שמתאימה לעסק."],
      ["חוויית מובייל", "ממשק נוח בטלפון ובמחשב."],
      ["ניהול פשוט", "כלי ניהול בהתאם לצורכי העסק."]
    ],
    processTitle: "איך עובדים יחד?",
    process: [
      "מבינים את צורכי הפרויקט.",
      "מסכמים על העיצוב, הפונקציות והעלות.",
      "מפתחים ובודקים לפני המסירה."
    ],
    requestTitle: "ספרו לנו על הפרויקט שלכם",
    requestBody: "בחרו מה מתאים לכם או צרו קשר ישירות.",
    type: "סוג העסק",
    types: ["חנות", "מסעדה או בית קפה", "מספרה", "חברת שירותים", "פרויקט אחר"],
    features: "השירותים שמעניינים אתכם",
    options: ["אתר תדמית", "מערכת תורים", "חנות מקוונת", "מערכת ניהול", "אפליקציה", "מספר שפות"],
    details: "פרטים נוספים (לא חובה)",
    placeholder: "ספרו לנו בקצרה על הרעיון...",
    send: "דברו איתנו בוואטסאפ",
    privacy: "הבחירות מכינות הודעת וואטסאפ בלבד. פרטי הפנייה לא נשמרים באתר.",
    message: "שלום WebAppix, אני מעוניין באתר או באפליקציה לעסק שלי.",
    unspecified: "עדיין לא החלטתי"
  },
  en: {
    home: "Back to barber website",
    language: "Language",
    headline: "Your business deserves a website that fits.",
    intro: "Tailored websites and applications that help customers discover your business, explore your services and get in touch.",
    start: "Let's build your website",
    direct: "Contact us on WhatsApp",
    reassurance: "Initial consultation, no commitment",
    benefitsTitle: "What can a website do for your business?",
    benefits: [
      ["Easier discovery", "Show your services around the clock."],
      ["Online booking", "Appointments that fit your workflow."],
      ["Mobile experience", "A comfortable experience on phones and computers."],
      ["Practical management", "Tools tailored to your business needs."]
    ],
    processTitle: "How we work with you",
    process: [
      "Understand your project requirements.",
      "Agree on design, features and cost.",
      "Build and test before delivery."
    ],
    requestTitle: "Tell us about your project",
    requestBody: "Choose what suits you or contact us directly.",
    type: "Business type",
    types: ["Retail", "Restaurant or cafe", "Salon", "Service company", "Other project"],
    features: "Services you're interested in",
    options: ["Business website", "Booking system", "Online store", "Admin dashboard", "Application", "Multiple languages"],
    details: "Additional details (optional)",
    placeholder: "Tell us briefly about your idea...",
    send: "Talk to us on WhatsApp",
    privacy: "Your choices prepare a WhatsApp message only. This website does not store your inquiry.",
    message: "Hi WebAppix, I'm interested in a website or application for my business.",
    unspecified: "Not decided yet"
  }
};

const benefitIcons = [Globe2, CalendarDays, Smartphone, Settings2];

export default function WebsiteInquiryPage() {
  const { i18n } = useTranslation();

  const [language, setLanguage] = useState(() =>
    getInquiryLanguage(i18n.resolvedLanguage || i18n.language)
  );

  const [type, setType] = useState(-1);
  const [features, setFeatures] = useState([]);
  const [notes, setNotes] = useState("");

  const t = content[language];

  useEffect(() => {
    const priorTitle = document.title;
    document.title = "WebAppix — Web & Applications";
    window.scrollTo(0, 0);

    return () => {
      document.title = priorTitle;
    };
  }, []);

  const toggle = index => {
    setFeatures(old =>
      old.includes(index)
        ? old.filter(value => value !== index)
        : [...old, index]
    );
  };

  const message = [
    t.message,
    `${t.type}: ${t.types[type] || t.unspecified}`,
    `${t.features}: ${features.map(index => t.options[index]).join(", ") || t.unspecified}`,
    notes.trim() ? `${t.details}: ${notes.trim()}` : ""
  ].filter(Boolean).join("\n");

  return (
    <main className="wapi" lang={language} dir={language === "en" ? "ltr" : "rtl"}>
      <header className="wapi-header">
        <Link to="/" className="wapi-back">
          <ArrowRight size={18} aria-hidden="true" />
          {t.home}
        </Link>

        <select
          className="wapi-language"
          aria-label={t.language}
          value={language}
          onChange={event => setLanguage(event.target.value)}
        >
          <option value="ar">العربية</option>
          <option value="he">עברית</option>
          <option value="en">English</option>
        </select>
      </header>

      <div className="wapi-container">
        <section className="wapi-hero">
          <div className="wapi-brand" dir="ltr">
            <Code2 aria-hidden="true" />
            Web<span>Appix</span>
          </div>
          <p className="wapi-tagline" dir="ltr">Web. Apps. Innovation.</p>

          <h1>{t.headline}</h1>
          <p className="wapi-intro">{t.intro}</p>

          <div className="wapi-actions">
            <a className="wapi-primary" href="#website-inquiry">
              {t.start}
              <ArrowUpRight size={20} aria-hidden="true" />
            </a>
            <a
              className="wapi-secondary"
              href={whatsappUrl(t.message)}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle size={19} aria-hidden="true" />
              {t.direct}
            </a>
          </div>

          <p className="wapi-reassurance">
            <Check size={16} aria-hidden="true" />
            {t.reassurance}
          </p>
        </section>

        <PortfolioShowcase language={language} />

        <section className="wapi-section">
          <h2>{t.benefitsTitle}</h2>

          <div className="wapi-benefits">
            {t.benefits.map(([title, body], index) => {
              const Icon = benefitIcons[index];
              return (
                <article key={index} className="wapi-benefit">
                  <Icon size={25} aria-hidden="true" />
                  <h3>{title}</h3>
                  <p>{body}</p>
                </article>
              );
            })}
          </div>
        </section>

        

        <section className="wapi-section">
          <h2>{t.processTitle}</h2>
          <ol className="wapi-process">
            {t.process.map((text, index) => (
              <li key={index}>
                <span>{index + 1}</span>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="website-inquiry" className="wapi-inquiry">
          <h2>{t.requestTitle}</h2>
          <p>{t.requestBody}</p>

          <fieldset>
            <legend>{t.type}</legend>
            <div className="wapi-options">
              {t.types.map((label, index) => (
                <button
                  type="button"
                  key={index}
                  aria-pressed={type === index}
                  onClick={() => setType(type === index ? -1 : index)}
                >
                  {type === index && <Check size={16} aria-hidden="true" />}
                  {label}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend>{t.features}</legend>
            <div className="wapi-options">
              {t.options.map((label, index) => (
                <button
                  type="button"
                  key={index}
                  aria-pressed={features.includes(index)}
                  onClick={() => toggle(index)}
                >
                  {features.includes(index) && <Check size={16} aria-hidden="true" />}
                  {label}
                </button>
              ))}
            </div>
          </fieldset>

          <label htmlFor="wapi-notes">{t.details}</label>

          <textarea
            id="wapi-notes"
            value={notes}
            onChange={event => setNotes(event.target.value)}
            maxLength={300}
            rows={4}
            placeholder={t.placeholder}
          />

          <a
            data-testid="webappix-inquiry-submit"
            className="wapi-primary wapi-send"
            href={whatsappUrl(message)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle size={21} aria-hidden="true" />
            {t.send}
          </a>

          <p className="wapi-privacy">{t.privacy}</p>
        </section>
      </div>

      <footer className="wapi-footer" dir="ltr">
        WebAppix · Web. Apps. Innovation.
      </footer>
    </main>
  );
}