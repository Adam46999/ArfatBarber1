// src/components/booking/parts/OpeningStatusCard.jsx

import { FaClock, FaDoorClosed, FaDoorOpen } from "react-icons/fa";
import { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { useTranslation } from "react-i18next";

import { db } from "../../../firebase";
import {
  addDaysToYMD,
  generateShiftSlots30Min,
  safeInt,
} from "../../../utils/slots";

const DAY_KEYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const FALLBACK_DAY_LABELS = {
  ar: ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"],
  he: ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"],
  en: [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ],
};

// OVERNIGHT_OPENING_STATUS_V1
function localDateYMD(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getHoursForShiftDate(workingHours, dateYMD) {
  const date = new Date(`${dateYMD}T12:00:00`);
  if (Number.isNaN(date.getTime())) return null;
  return workingHours?.[DAY_KEYS[date.getDay()]] || null;
}

function timeToToday(time) {
  const [hours, minutes] = String(time || "00:00")
    .split(":")
    .map(Number);

  const date = new Date();

  date.setHours(
    Number.isFinite(hours) ? hours : 0,
    Number.isFinite(minutes) ? minutes : 0,
    0,
    0,
  );

  return date;
}

function normalizeLanguage(language) {
  if (language?.startsWith("he")) return "he";
  if (language?.startsWith("en")) return "en";

  return "ar";
}

function getDayLabels(t, language) {
  const translatedLabels = t("weekdays", {
    returnObjects: true,
    defaultValue: FALLBACK_DAY_LABELS[language],
  });

  if (Array.isArray(translatedLabels) && translatedLabels.length >= 7) {
    return translatedLabels;
  }

  return FALLBACK_DAY_LABELS[language];
}

function formatHours(hours) {
  if (!hours?.from || !hours?.to) return null;

  return `${hours.from} – ${hours.to}`;
}

export default function OpeningStatusCard({ status, workingHours = {} }) {
  const { t, i18n } = useTranslation();

  const language = normalizeLanguage(i18n.resolvedLanguage || i18n.language);

  const isRTL = language === "ar" || language === "he";
  const dayLabels = getDayLabels(t, language);

  const [clockNow, setClockNow] = useState(() => new Date());
  const [slotExtrasByDate, setSlotExtrasByDate] = useState({});

  const now = clockNow;
  const todayIndex = now.getDay();
  const todayKey = DAY_KEYS[todayIndex];
  const todayHours = workingHours?.[todayKey] || null;
  const todayYMD = localDateYMD(now);
  const previousShiftYMD = addDaysToYMD(todayYMD, -1);

  useEffect(() => {
    const timer = window.setInterval(() => setClockNow(new Date()), 30 * 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const dates = [todayYMD, previousShiftYMD].filter(Boolean);
    const unsubscribers = dates.map((dateYMD) =>
      onSnapshot(
        doc(db, "slotExtras", dateYMD),
        (snapshot) => {
          const nextValue = snapshot.exists()
            ? safeInt(snapshot.data()?.extraSlots, 0)
            : 0;

          setSlotExtrasByDate((current) => ({
            ...current,
            [dateYMD]: nextValue,
          }));
        },
        (error) => {
          console.error("opening status slotExtras error:", error);
          setSlotExtrasByDate((current) => ({
            ...current,
            [dateYMD]: 0,
          }));
        },
      ),
    );

    return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
  }, [todayYMD, previousShiftYMD]);

  function buildShiftWindow(shiftDateYMD) {
    if (!shiftDateYMD) return null;

    const hours = getHoursForShiftDate(workingHours, shiftDateYMD);
    if (!hours?.from || !hours?.to) return null;

    const shiftSlots = generateShiftSlots30Min(
      hours.from,
      hours.to,
      safeInt(slotExtrasByDate[shiftDateYMD], 0),
    );

    if (!shiftSlots.length) return null;

    const firstSlot = shiftSlots[0];
    const lastSlot = shiftSlots[shiftSlots.length - 1];
    const lastSlotDate = addDaysToYMD(
      shiftDateYMD,
      safeInt(lastSlot.dayOffset, 0),
    );

    if (!lastSlotDate) return null;

    const opensAt = new Date(`${shiftDateYMD}T${firstSlot.time}:00`);
    const closesAt = new Date(`${lastSlotDate}T${lastSlot.time}:00`);

    if (
      Number.isNaN(opensAt.getTime()) ||
      Number.isNaN(closesAt.getTime())
    ) {
      return null;
    }

    return {
      shiftDateYMD,
      opensAt,
      closesAt,
      closeTime: lastSlot.time,
      isOpen: now >= opensAt && now <= closesAt,
    };
  }

  const previousShiftWindow = buildShiftWindow(previousShiftYMD);
  const todayShiftWindow = buildShiftWindow(todayYMD);

  const activeShiftWindow = previousShiftWindow?.isOpen
    ? previousShiftWindow
    : todayShiftWindow?.isOpen
      ? todayShiftWindow
      : null;

  const calculatedIsOpen = Boolean(activeShiftWindow);
  const isOpenNow = calculatedIsOpen;

  const nextOpening = (() => {
    if (status?.nextOpen instanceof Date) {
      const nextOpenDate = status.nextOpen;

      if (!Number.isNaN(nextOpenDate.getTime())) {
        return {
          dayIndex: nextOpenDate.getDay(),
          time: `${String(nextOpenDate.getHours()).padStart(2, "0")}:${String(
            nextOpenDate.getMinutes(),
          ).padStart(2, "0")}`,
        };
      }
    }

    if (todayHours?.from) {
      const opensAt = timeToToday(todayHours.from);

      if (now < opensAt) {
        return {
          dayIndex: todayIndex,
          time: todayHours.from,
        };
      }
    }

    for (let offset = 1; offset <= 7; offset += 1) {
      const dayIndex = (todayIndex + offset) % 7;
      const hours = workingHours?.[DAY_KEYS[dayIndex]];

      if (hours?.from) {
        return {
          dayIndex,
          time: hours.from,
        };
      }
    }

    return null;
  })();

  const statusDescription = (() => {
    if (isOpenNow && activeShiftWindow?.closeTime) {
      return t("open_until", {
        time: activeShiftWindow.closeTime,
        defaultValue: `مفتوح حتى ${activeShiftWindow.closeTime}`,
      });
    }

    if (!nextOpening) {
      return t("opening_time_unavailable", {
        defaultValue: "موعد الفتح القادم غير محدد",
      });
    }

    const nextDayLabel =
      nextOpening.dayIndex === todayIndex
        ? t("today", {
            defaultValue:
              language === "he"
                ? "היום"
                : language === "en"
                  ? "Today"
                  : "اليوم",
          })
        : dayLabels[nextOpening.dayIndex];

    return t("opens_next", {
      day: nextDayLabel,
      time: nextOpening.time,
      defaultValue:
        language === "he"
          ? `נפתח ${nextDayLabel} בשעה ${nextOpening.time}`
          : language === "en"
            ? `Opens ${nextDayLabel} at ${nextOpening.time}`
            : `يفتح ${nextDayLabel} الساعة ${nextOpening.time}`,
    });
  })();

  return (
    <section
      className="overflow-hidden rounded-[20px] border arfat-surface shadow-[0_12px_32px_rgba(35,29,20,0.07)] ring-0"
      dir={isRTL ? "rtl" : "ltr"}
      aria-label={t("working_hours", {
        defaultValue: "ساعات العمل",
      })}
    >
      <div className="border-b border-[var(--arfat-border)] bg-[var(--arfat-soft)] px-4 py-3.5 sm:px-5 sm:py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px] border border-[var(--arfat-border)] bg-[var(--arfat-selected)] text-[var(--arfat-accent)] shadow-[0_4px_12px_rgba(128,94,22,0.08)]">
            <FaClock className="h-4 w-4" aria-hidden="true" />
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="text-base font-black text-[var(--arfat-text)]">
              {t("working_hours", {
                defaultValue: "ساعات العمل",
              })}
            </h3>

            <div className="mt-1 flex items-center gap-2">
              <span
                className={[
                  "h-2.5 w-2.5 shrink-0 rounded-full",
                  isOpenNow ? "bg-[var(--arfat-success)]" : "bg-[var(--arfat-danger)]",
                ].join(" ")}
                aria-hidden="true"
              />

              <p
                className={[
                  "text-sm font-extrabold",
                  isOpenNow ? "text-[var(--arfat-success)]" : "text-[var(--arfat-danger)]",
                ].join(" ")}
              >
                {isOpenNow
                  ? t("shop_open_now", {
                      defaultValue: "المحل مفتوح الآن",
                    })
                  : t("shop_closed_now", {
                      defaultValue: "المحل مغلق الآن",
                    })}
              </p>
            </div>

            <p className="mt-1 text-xs font-medium text-[var(--arfat-muted)]">
              {statusDescription}
            </p>
          </div>

          <div
            className={[
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
              isOpenNow
                ? "bg-[var(--arfat-success-soft)] text-[var(--arfat-success)]"
                : "bg-[var(--arfat-danger-soft)] text-[var(--arfat-danger)]",
            ].join(" ")}
            aria-hidden="true"
          >
            {isOpenNow ? (
              <FaDoorOpen className="h-4 w-4" />
            ) : (
              <FaDoorClosed className="h-4 w-4" />
            )}
          </div>
        </div>
      </div>

      <div className="px-2.5 py-2 sm:px-4 sm:py-2.5">
        {DAY_KEYS.map((dayKey, index) => {
          const hours = workingHours?.[dayKey] || null;
          const isToday = index === todayIndex;

          return (
            <div
              key={dayKey}
              className={[
                "relative flex min-h-[46px] items-center justify-between gap-3 sm:gap-4",
                "border-b border-[#eeeae2] px-3 py-2.5 last:border-b-0",
                isToday ? "rounded-[14px] bg-[var(--arfat-selected)] shadow-[inset_0_0_0_1px_rgba(199,157,63,0.12)]" : "bg-transparent",
              ].join(" ")}
              aria-current={isToday ? "date" : undefined}
            >
              {isToday && (
                <span
                  className={[
                    "absolute inset-y-2 w-[3px] rounded-full bg-[var(--arfat-accent)]",
                    isRTL ? "right-0" : "left-0",
                  ].join(" ")}
                  aria-hidden="true"
                />
              )}

              <div className="flex min-w-0 items-center gap-2">
                <span
                  className={[
                    "text-sm",
                    isToday
                      ? "font-black text-[var(--arfat-text)]"
                      : "font-semibold text-[var(--arfat-muted)]",
                  ].join(" ")}
                >
                  {dayLabels[index]}
                </span>

                {isToday && (
                  <span className="rounded-full border border-[var(--arfat-accent)] bg-[var(--arfat-selected)] px-2 py-0.5 text-[10px] font-black text-[var(--arfat-accent)]">
                    {t("today", {
                      defaultValue:
                        language === "he"
                          ? "היום"
                          : language === "en"
                            ? "Today"
                            : "اليوم",
                    })}
                  </span>
                )}
              </div>

              {hours ? (
                <span
                  className={[
                    "shrink-0 text-sm tabular-nums",
                    isToday
                      ? "font-black text-[var(--arfat-text)]"
                      : "font-semibold text-[var(--arfat-text)]",
                  ].join(" ")}
                  dir="ltr"
                >
                  {formatHours(hours)}
                </span>
              ) : (
                <span className="shrink-0 rounded-full border border-[var(--arfat-danger-border)] bg-[var(--arfat-danger-soft)] px-2.5 py-1 text-xs font-bold text-[var(--arfat-danger)]">
                  {t("closed_all_day", {
                    defaultValue: "مغلق طوال اليوم",
                  })}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
