import React, { useEffect, useRef, useState } from "react";

import {
  professionalPermission,
  getProfessionalDeviceToken,
  registerProfessionalDevice,
  unregisterProfessionalDevice,
  sendProfessionalTest,
} from "../../../services/professionalNotifications";

const DEVICE_KEY = "arfat.professionalDeviceId.v1";

function readDeviceId() {
  try {
    const value = localStorage.getItem(DEVICE_KEY);
    return /^[a-f0-9]{64}$/.test(value || "") ? value : null;
  } catch {
    return null;
  }
}

function storeDeviceId(id) {
  try {
    if (id) {
      localStorage.setItem(DEVICE_KEY, id);
    } else {
      localStorage.removeItem(DEVICE_KEY);
    }
    return true;
  } catch {
    return false;
  }
}

function errorMessage(error) {
  const code = error?.code || error?.message;

  switch (code) {
    case "functions/resource-exhausted":
      return "وصلت لحد الاختبارات أو الأجهزة. حاول لاحقًا.";
    case "functions/unauthenticated":
    case "functions/permission-denied":
    case "BARBER_AUTH_REQUIRED":
    case "BARBER_PERMISSION_REQUIRED":
    case "BARBER_SESSION_CHANGED":
      return "سجّل دخولك بحساب الحلاق من جديد.";
    case "NOTIFICATION_PERMISSION_DENIED":
      return "فعّل إذن الإشعارات من إعدادات المتصفح.";
    case "NOTIFICATIONS_UNSUPPORTED":
      return "هذا المتصفح لا يدعم الإشعارات.";
    case "DEVICE_TOKEN_UNAVAILABLE":
      return "تعذّر تسجيل الجهاز. حاول مرة ثانية.";
    case "functions/unavailable":
    case "functions/deadline-exceeded":
      return "تعذّر تأكيد الإرسال. حاول لاحقًا.";
    default:
      return "تعذّرت العملية. افحص الاتصال وحاول مرة ثانية.";
  }
}

const permissionLabels = {
  granted: "الإذن مفعّل",
  denied: "الإذن مرفوض",
  default: "بحاجة لإذن",
  unsupported: "غير مدعوم",
};

export default function NotificationTestCard() {
  const [permission, setPermission] = useState(
    professionalPermission
  );

  const [deviceId, setDeviceId] = useState(readDeviceId);
  const [busy, setBusy] = useState(null);
  const [message, setMessage] = useState(null);

  const locked = useRef(false);

  useEffect(() => {
    const refresh = () => setPermission(
      professionalPermission()
    );

    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);

    return () => {
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  async function ensureRegistered() {
    const token = await getProfessionalDeviceToken();

    const result = await registerProfessionalDevice(
      token,
      "ar"
    );

    if (
      result?.registered !== true ||
      !/^[a-f0-9]{64}$/.test(result.deviceId || "")
    ) {
      throw new Error("REGISTRATION_NOT_CONFIRMED");
    }

    const previousId = deviceId;
    const nextId = result.deviceId;

    setDeviceId(nextId);
    const saved = storeDeviceId(nextId);

    let cleanupPending = false;

    if (previousId && previousId !== nextId) {
      try {
        await unregisterProfessionalDevice(previousId);
      } catch {
        cleanupPending = true;
      }
    }

    return {
      deviceId: nextId,
      saved,
      cleanupPending
    };
  }

  async function run(action) {
    if (locked.current) return;

    locked.current = true;
    setBusy(action);
    setMessage(null);

    try {
      if (action === "disable") {
        if (!deviceId) return;

        await unregisterProfessionalDevice(deviceId);

        storeDeviceId(null);
        setDeviceId(null);

        setMessage({
          success: true,
          text: "تم إيقاف إشعارات الحلاق لهذا الجهاز.",
        });

        return;
      }

      const registration = await ensureRegistered();

      const warnings = [];

      if (!registration.saved) {
        warnings.push("تعذّر حفظ التسجيل محليًا.");
      }

      if (registration.cleanupPending) {
        warnings.push("تعذّر حذف تسجيل الجهاز السابق.");
      }

      if (action === "test") {
        const result = await sendProfessionalTest(
          registration.deviceId
        );

        if (result?.accepted !== true) {
          throw new Error("TEST_NOT_ACCEPTED");
        }

        setMessage({
          success: true,
          text: [
            "تم قبول الإرسال. تأكد من وصول الإشعار لجهازك.",
            ...warnings
          ].join(" "),
        });
      } else {
        setMessage({
          success: true,
          text: [
            "تم تسجيل الجهاز بنجاح.",
            ...warnings
          ].join(" "),
        });
      }
    } catch (error) {
      setMessage({
        success: false,
        text: errorMessage(error),
      });
    } finally {
      setPermission(professionalPermission());
      setBusy(null);
      locked.current = false;
    }
  }

  const unavailable =
    permission === "unsupported" ||
    permission === "denied";

  const disabled = Boolean(busy) || unavailable;

  return (
    <section
      dir="rtl"
      aria-label="إدارة الإشعارات"
      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-base font-black text-slate-900">
            الإشعارات
          </h2>
          <p className="mt-1 text-xs leading-5 text-slate-500">
            إدارة إشعارات هذا الجهاز
          </p>
        </div>

        <span
          className={
            "rounded-full border px-2.5 py-1 text-xs font-bold " +
            (permission === "granted"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-slate-200 bg-slate-50 text-slate-700")
          }
        >
          {permissionLabels[permission] || "غير متاح"}
        </span>
      </div>

      <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3">
        <p className="text-sm font-bold text-slate-900">
          هذا الجهاز
        </p>
        <p className="mt-1 text-xs leading-5 text-slate-600">
          {deviceId
            ? "يوجد تسجيل محفوظ لهذا الجهاز"
            : "لم يتم حفظ تسجيل لهذا الجهاز بعد"}
        </p>
      </div>

      {message && (
        <div
          role={message.success ? "status" : "alert"}
          aria-live="polite"
          className={
            "mt-3 rounded-xl border p-3 text-sm leading-6 " +
            (message.success
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-800")
          }
        >
          {message.text}
        </div>
      )}

      <div className="mt-4 grid gap-2">
        <button
          type="button"
          disabled={disabled}
          onClick={() => run("test")}
          className="min-h-[44px] rounded-xl bg-emerald-700 px-4 py-3 text-sm font-bold text-white disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
        >
          {busy === "test"
            ? "جارٍ تجهيز الإشعار..."
            : "إرسال إشعار تجريبي"}
        </button>

        <button
          type="button"
          disabled={disabled}
          onClick={() => run("enable")}
          className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-bold text-slate-900 disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          {busy === "enable"
            ? "جارٍ التسجيل..."
            : deviceId
              ? "تحديث تسجيل الجهاز"
              : "تفعيل الإشعارات"}
        </button>

        {deviceId && (
          <button
            type="button"
            disabled={Boolean(busy)}
            onClick={() => run("disable")}
            className="min-h-[44px] rounded-xl px-4 py-2 text-sm font-bold text-rose-700 disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            {busy === "disable"
              ? "جارٍ الإيقاف..."
              : "إيقاف إشعارات هذا الجهاز"}
          </button>
        )}
      </div>

      {unavailable && (
        <p className="mt-3 text-xs leading-5 text-slate-600">
          راجع إعدادات الإشعارات أو استخدم متصفحًا مدعومًا.
        </p>
      )}
    </section>
  );
}