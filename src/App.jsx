// ✅ App.jsx بعد تعديل حماية FCM
import Header from "./components/layout/Header";
import AppRoutes from "./routes";
import "./i18n";
import "./styles/arfatTheme.css";
import { useTranslation } from "react-i18next";
import FloatingWhatsappButton from "./components/layout/FloatingWhatsappButton";
import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { getMessaging, onMessage } from "firebase/messaging";
import { app } from "./firebase";
import { showForegroundNotification } from "./services/foregroundNotification";

function App() {
  const { i18n } = useTranslation();
  const location = useLocation();
  const isBarberRoute = location.pathname.startsWith("/barber"); const isWebsiteInquiry = location.pathname.replace(/\/+$/, "").toLowerCase() === "/website-request";
  const isArabic = i18n.language === "ar";
  const fontClass = isArabic ? "font-ar" : "font-body";

  useEffect(() => {
    // ✅ تأكد إن المتصفح يدعم الإشعارات
    if (!("Notification" in window)) return;

    try {
      const messaging = getMessaging(app);


      // ✅ استقبال الإشعار في حال كان المستخدم يفتح الموقع
      onMessage(messaging, (payload) => {
        showForegroundNotification(payload);
      });
    } catch (e) {
      console.warn("🔴 FCM Init error", e);
    }
  }, []);

  return (
    <div className={`${fontClass} min-h-screen ${["/", "/booking", "/booking-form", "/contact"].includes(location.pathname) ? "arfat-public" : ""}`}>
      {!isBarberRoute && !isWebsiteInquiry && <Header />}
      <AppRoutes />
      {!isWebsiteInquiry && <FloatingWhatsappButton />}
    </div>
  );
}

export default App;

