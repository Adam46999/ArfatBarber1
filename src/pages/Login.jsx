// src/pages/Login.jsx

import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { auth } from "../firebase";
import { authenticateBarber } from "../services/barberAuthService.mjs";

const BARBER_ACCOUNTS = Object.freeze({
  Arafat1999: "arfat99@example.com",
});

export default function Login() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    if (submittingRef.current) return;

    setError("");

    if (!username.trim() || !password) {
      setError(t("fill_required_fields") || "يرجى تعبئة جميع الحقول");
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);

    try {
      await authenticateBarber(
        auth,
        username,
        password,
        BARBER_ACCOUNTS
      );

      try {
        localStorage.removeItem("barberUser");
      } catch {
        // Legacy storage is not an authority.
      }

      setPassword("");
      navigate("/barber", { replace: true });
    } catch (err) {
      const code = err?.code || err?.message;

      const invalidCredentials = [
        "INVALID_CREDENTIALS",
        "BARBER_PERMISSION_REQUIRED",
        "auth/invalid-credential",
        "auth/invalid-login-credentials",
        "auth/user-not-found",
        "auth/wrong-password",
        "auth/user-disabled",
        "auth/invalid-email"
      ].includes(code);

      setError(
        invalidCredentials
          ? t("wrong_username_or_password")
          : t("login_error")
      );
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center px-4">
      {/* Spacer للهيدر الثابت */}
      <div className="h-16"></div>

      <div className="w-full max-w-sm bg-white rounded-2xl shadow-lg p-6">
        <h2 className="text-2xl font-semibold text-center text-gray-800 mb-6">
          {t("login") || "دخول"}
        </h2>

        {error && (
          <p role="alert" className="text-red-600 text-sm mb-4 text-center">{error}</p>
        )}

        <form onSubmit={handleLogin} autoComplete="on" className="space-y-4">
          <input
            id="barber-username"
            name="username"
            type="text"
            autoComplete="username"
            placeholder={t("username") || "اسم المستخدم"}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="
              w-full bg-gray-50 border border-gray-300
              rounded-lg px-4 py-3
              focus:outline-none focus:ring-2 focus:ring-gold
              transition
            "
            required
          />

          <input
            id="barber-password"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder={t("enter_password") || "كلمة المرور"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="
              w-full bg-gray-50 border border-gray-300
              rounded-lg px-4 py-3
              focus:outline-none focus:ring-2 focus:ring-gold
              transition
            "
            required
          />

          <button
            type="submit" disabled={submitting} aria-busy={submitting}
            className="
              w-full bg-gold text-white font-medium
              py-3 rounded-lg
              hover:bg-yellow-600 transition-colors
            "
          >
            {t("login") || "دخول"}
          </button>
          
        </form>
      </div>
    </div>
  );
}
