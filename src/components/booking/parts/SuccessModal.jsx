// src/components/booking/SuccessModal.jsx
import { useEffect, useState } from "react";

function formatBookingDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || "").trim());

  if (!match) {
    return String(value || "").trim();
  }

  return `${match[3]}/${match[2]}/${match[1]}`;
}

export default function SuccessModal({
  visible,
  onClose,
  code,
  booking,
  t,
  title = "",
  oldDate = "",
  oldTime = "",
  newDate = "",
  newTime = "",
  codeNote = "",
}) {
  const [copied, setCopied] = useState(false);

  const [whatsappClicked, setWhatsappClicked] = useState(false);

  useEffect(() => {
    setWhatsappClicked(false);
  }, [visible, code]);

  if (!visible) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // تجاهل بهدوء
    }
  };

  const whatsappNumber = String(booking?.phoneNumber || "").replace(/\D/g, "");

  const canSendToWhatsApp = Boolean(
    whatsappNumber &&
      code &&
      booking?.selectedDate &&
      booking?.selectedTime,
  );

  const whatsappMessage = canSendToWhatsApp
    ? [
        "✂️ Arfat Barber",
        "",
        "تم تأكيد حجزك ✅",
        `كود الحجز: ${code}`,
        `التاريخ: ${formatBookingDate(booking.selectedDate)}`,
        `الساعة: ${booking.selectedTime}`,
        "",
        "احتفظ بهذا الكود لتعديل أو إلغاء الحجز لاحقًا.",
      ].join("\n")
    : "";

  const whatsappUrl = canSendToWhatsApp
    ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`
    : "";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-3 py-4 backdrop-blur-[3px] sm:px-4"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[calc(100dvh-2rem)] w-full max-w-sm flex-col items-center gap-3.5 overflow-y-auto overscroll-contain rounded-[24px] border border-emerald-200/90 bg-[linear-gradient(180deg,#fffefb_0%,#ffffff_55%,#f8fff9_100%)] px-4 py-6 text-center text-lg text-emerald-700 shadow-[0_24px_70px_rgba(15,23,42,0.24)] ring-1 ring-white/80 sm:px-6 sm:py-7"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full border border-slate-200/80 bg-white/85 text-xl font-bold text-slate-500 shadow-sm transition hover:bg-slate-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-200"
          aria-label="إغلاق"
        >
          ×
        </button>

        <div className="w-full px-10 text-xl font-black leading-7 text-slate-900">
          ✅ {title || t("thank_you")}
        </div>

        {oldDate && newDate ? (
          <div className="w-full rounded-[16px] border border-[#e7dfcf] bg-gradient-to-b from-[#fffdf8] to-[#faf7f0] p-4 text-right shadow-[0_6px_18px_rgba(31,24,12,0.05)]">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <p className="text-xs font-bold text-gray-500">الموعد السابق</p>
                <p className="mt-1 font-bold text-gray-800">{oldDate}</p>
                <p className="text-sm text-gray-600">الساعة {oldTime}</p>
              </div>

              <div>
                <p className="text-xs font-bold text-green-700">الموعد الجديد</p>
                <p className="mt-1 font-bold text-gray-800">{newDate}</p>
                <p className="text-sm text-gray-600">الساعة {newTime}</p>
              </div>
            </div>
          </div>
        ) : null}

        <div className="flex w-full items-center justify-between gap-3 rounded-[16px] border border-dashed border-emerald-300 bg-gradient-to-r from-emerald-50 via-white to-emerald-50 px-4 py-3 text-base font-semibold text-slate-800 shadow-[0_6px_18px_rgba(5,150,105,0.06)]">
          <div className="min-w-0 text-right">
            <span>🔐 {t("your_code")}: </span>
            <span className="break-all font-mono font-bold">{code}</span>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="min-h-[44px] shrink-0 rounded-xl bg-emerald-600 px-4 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-200"
          >
            {copied ? "✅ تم النسخ!" : "نسخ"}
          </button>
        </div>

        {codeNote ? (
          <p className="text-sm font-bold text-green-800">{codeNote}</p>
        ) : null}

        <p className="text-sm font-medium leading-6 text-slate-600">
          احتفظ بهذا الكود لتعديل أو إلغاء الحجز لاحقًا.
        </p>

        {canSendToWhatsApp ? (
          <div className="w-full rounded-[20px] border border-[#e5d8bb] bg-gradient-to-br from-[#fffdf8] to-[#f8f5ed] p-3.5">

            <style>{`
              @keyframes arfatWhatsappGlow {
                0%, 100% {
                  box-shadow: 0 4px 12px rgba(163,46,50,.06);
                }
                50% {
                  box-shadow: 0 5px 18px rgba(163,46,50,.16),
                    0 0 0 4px rgba(186,85,85,.10);
                }
              }

              @keyframes arfatWhatsappShine {
                0%, 15% {
                  transform: translateX(330%) skewX(-18deg);
                }
                55%, 100% {
                  transform: translateX(-150%) skewX(-18deg);
                }
              }

              @media (prefers-reduced-motion: no-preference) {
                .arfat-whatsapp-attention {
                  animation: arfatWhatsappGlow 3s ease-in-out infinite;
                }

                .arfat-whatsapp-attention::after {
                  content: "";
                  position: absolute;
                  top: -20%;
                  bottom: -20%;
                  left: 0;
                  width: 45%;
                  pointer-events: none;
                  z-index: 0;
                  background: linear-gradient(
                    105deg,
                    transparent,
                    rgba(210,65,75,.12) 25%,
                    rgba(210,65,75,.27) 50%,
                    rgba(210,65,75,.12) 75%,
                    transparent
                  );
                  transform: translateX(330%) skewX(-18deg);
                  animation: arfatWhatsappShine 3s ease-in-out infinite;
                }
              }
              @keyframes arfatBellAttention {
                0%, 65%, 100% { transform: rotate(0); }
                80% { transform: rotate(12deg); }
                84% { transform: rotate(-12deg); }
                88% { transform: rotate(8deg); }
                92% { transform: rotate(-8deg); }
              }

              @keyframes arfatArrowAttention {
                0%, 65%, 100% { transform: translateY(0); }
                82% { transform: translateY(4px); }
                92% { transform: translateY(0); }
              }

              @media (prefers-reduced-motion: no-preference) {
                .arfat-bell-attention {
                  animation: arfatBellAttention 3s ease-in-out infinite;
                  transform-origin: center top;
                }
                .arfat-arrow-attention {
                  animation: arfatArrowAttention 3s ease-in-out infinite;
                }
              }
            `}</style>

            <div className="mb-3 flex flex-col items-center gap-1.5">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="#a48138"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-10 w-10 rounded-[14px] bg-[#f0e7d4] p-2"
                aria-hidden="true"
              >
                <path d="M6 4h12v17l-6-4-6 4z" />
                <path d="m9 10 2 2 4-4" />
              </svg>

              <p className="text-base font-extrabold leading-6 text-[#59451f]">
                {t("success_whatsapp_title", {
                  defaultValue: "احفظ تفاصيل حجزك"
                })}
              </p>
            </div>

            <div className="mb-2 flex flex-col items-center gap-0.5 text-[#ad3535]">
              <div className="flex items-center justify-center gap-1.5 text-xs font-bold">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className={`h-4 w-4 ${!whatsappClicked ? "arfat-bell-attention" : ""}`}
                >
                  <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/>
                  <path d="M10 21h4"/>
                  <path d="M3 3l2 2M21 3l-2 2"/>
                </svg>

                <span>
                  {t("success_whatsapp_reminder", {
                    defaultValue: "لا تنسى تحفظ الكود"
                  })}
                </span>
              </div>

              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className={`h-5 w-5 ${!whatsappClicked ? "arfat-arrow-attention" : ""}`}
              >
                <path d="m6 9 6 6 6-6"/>
              </svg>
            </div>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setWhatsappClicked(true)}
              className={[
                "relative isolate flex min-h-[70px] w-full items-center gap-2.5 overflow-hidden",
                "rounded-[17px] border border-[#ce9996] bg-white px-3 py-3",
                "text-[15px] font-extrabold leading-6 text-[#a32e32]",
                "shadow-sm transition-all duration-200 hover:bg-[#fff8f8] active:scale-[0.985]",
                "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#f2cece]",
                !whatsappClicked ? "arfat-whatsapp-attention" : "",
              ].join(" ")}
            >
              <span className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-[13px] border border-[#d9eee0] bg-[#edf8f0]">
<svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-7 w-7 shrink-0 text-[#16a34a]"
                aria-hidden="true"
              >
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.372-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.095 3.2 5.076 4.487.709.306 1.262.489 1.693.626.712.226 1.36.194 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347M12.004 2a10 10 0 0 0-8.64 15.04L2 22l5.09-1.335A10 10 0 1 0 12.004 2m0 18.166a8.16 8.16 0 0 1-4.163-1.14l-.299-.178-3.022.792.806-2.945-.195-.302a8.166 8.166 0 1 1 6.873 3.773"/>
              </svg>
</span>

              <span className="relative z-10 min-w-0 flex-1 text-start">
                <span className="block text-[14px] font-extrabold leading-5 text-[#a32e32]">
                  {t("success_whatsapp_action", {
                    defaultValue: "إرسال الكود وتفاصيل الحجز"
                  })}
                </span>
                <span className="mt-1 block text-[12px] font-medium leading-5 text-[#947472]">
                  {t("success_whatsapp_subtitle", {
                    defaultValue: "إلى الواتساب الخاص بك"
                  })}
                </span>
              </span>

              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="relative z-10 h-4 w-4 shrink-0 text-[#b33b36] rtl:rotate-180"
                aria-hidden="true"
              >
                <path d="m9 6 6 6-6 6"/>
              </svg>
            </a>

            <p className="mt-3 text-xs font-medium leading-5 text-[#786b55]">
              {t("success_whatsapp_hint", {
                defaultValue: "خلي كود الحجز وتفاصيله محفوظة عندك."
              })}
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}