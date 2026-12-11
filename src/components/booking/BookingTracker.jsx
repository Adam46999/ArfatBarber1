// src/components/booking/BookingTracker.jsx

import { useState } from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { useTranslation } from "react-i18next";
import {
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  Clock3,
  KeyRound,
  LoaderCircle,
  Phone,
  Scissors,
  Search,
  ShieldCheck,
  Trash2,
  UserRound,
} from "lucide-react";

import { db } from "../../firebase";
import SectionTitle from "../common/SectionTitle";
import {
  e164ToLocalPretty,
  isILPhoneE164,
  normalizeDigits,
  toILPhoneE164,
} from "../../utils/phone";
import { cancelBooking } from "../../services/bookingService";
import ReschedulePanel from "./ReschedulePanel";
import SuccessModal from "./parts/SuccessModal";

const CANCELLATION_WINDOW_MIN = 50;

function diffMinutes(fromDate, toDate) {
  const milliseconds = toDate.getTime() - fromDate.getTime();

  return Math.floor(milliseconds / 60000);
}

function getStartAtDate(booking) {
  if (!booking) return null;

  if (booking?.startAt?.toDate) {
    const date = booking.startAt.toDate();

    return date instanceof Date && !Number.isNaN(date.getTime()) ? date : null;
  }

  if (booking?.startAt instanceof Date && !Number.isNaN(booking.startAt.getTime())) {
    return booking.startAt;
  }

  const numericTimestamp = Number(booking?.timestamp);
  if (Number.isFinite(numericTimestamp) && numericTimestamp > 0) {
    const date = new Date(numericTimestamp);
    if (!Number.isNaN(date.getTime())) return date;
  }

  if (booking?.selectedTime) {
    const dateYMD =
      typeof booking?.slotDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(booking.slotDate)
        ? booking.slotDate
        : booking?.selectedDate;

    if (dateYMD) {
      const date = new Date(`${dateYMD}T${booking.selectedTime}:00`);
      return date instanceof Date && !Number.isNaN(date.getTime()) ? date : null;
    }
  }

  return null;
}

function isBookingActiveNow(booking) {
  if (!booking || booking.cancelledAt) return false;

  const startAtDate = getStartAtDate(booking);

  if (!startAtDate) return false;

  return startAtDate.getTime() > Date.now();
}

function canCancelFixed(startAtDate) {
  if (!(startAtDate instanceof Date) || Number.isNaN(startAtDate.getTime())) {
    return {
      ok: false,
      reason: "بيانات الموعد غير صالحة.",
    };
  }

  const minutesLeft = diffMinutes(new Date(), startAtDate);

  if (minutesLeft < 0) {
    return {
      ok: false,
      reason: "لا يمكن الإلغاء: موعد الحجز انتهى بالفعل.",
    };
  }

  if (minutesLeft < CANCELLATION_WINDOW_MIN) {
    return {
      ok: false,
      reason: `لا يمكن الإلغاء: تبقّى أقل من ${CANCELLATION_WINDOW_MIN} دقيقة على موعدك.`,
    };
  }

  return { ok: true };
}

function formatDayAndDate(dateYMD) {
  if (!dateYMD) return "";

  const date = new Date(`${dateYMD}T00:00:00`);

  if (Number.isNaN(date.getTime())) {
    return dateYMD;
  }

  const weekdayNames = [
    "الأحد",
    "الإثنين",
    "الثلاثاء",
    "الأربعاء",
    "الخميس",
    "الجمعة",
    "السبت",
  ];

  const dayName = weekdayNames[date.getDay()];
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();

  return `${dayName}، ${day}-${month}-${year}`;
}

function DetailItem({ icon, label, value, featured = false, className = "" }) {
  return (
    <div
      className={[
        "min-w-0 rounded-2xl border p-3.5",
        featured
          ? "border-[var(--arfat-accent)] bg-[var(--arfat-selected)]"
          : "border-[var(--arfat-border)] bg-[var(--arfat-disabled-bg)]",
        className,
      ].join(" ")}
    >
      <div className="flex items-center gap-2 text-xs font-bold text-[var(--arfat-muted)]">
        <span
          className={[
            "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg",
            featured
              ? "bg-[var(--arfat-selected)] text-[var(--arfat-accent)]"
              : "bg-[var(--arfat-soft)] text-[var(--arfat-muted)] shadow-sm",
          ].join(" ")}
        >
          {icon}
        </span>

        <span>{label}</span>
      </div>

      <p
        className={[
          "mt-2 break-words text-sm font-black",
          featured ? "text-[var(--arfat-accent)]" : "text-[var(--arfat-text)]",
        ].join(" ")}
      >
        {value || "—"}
      </p>
    </div>
  );
}

function BookingTracker() {
  const { t } = useTranslation();

  const [phone, setPhone] = useState("");
  const [results, setResults] = useState([]);
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [codeInputs, setCodeInputs] = useState({});
  const [errorMessages, setErrorMessages] = useState({});
  const [cancellingId, setCancellingId] = useState("");
  const [reschedulingId, setReschedulingId] = useState("");
  const [rescheduleSuccess, setRescheduleSuccess] = useState(null);

  const handlePhoneChange = (event) => {
    setPhone(event.target.value);

    if (notFound) {
      setNotFound(false);
    }

    if (successMessage) {
      setSuccessMessage("");
    }
  };

  const handleCheck = async (event) => {
    event?.preventDefault();

    setResults([]);
    setNotFound(false);
    setSuccessMessage("");
    setErrorMessages({});

    const input = phone.trim();

    if (!input) return;

    const localNumber = normalizeDigits(input);
    const phoneE164 = toILPhoneE164(input);
    const hasValidE164 = isILPhoneE164(phoneE164);

    setLoading(true);

    try {
      const bookingsById = {};

      if (hasValidE164) {
        const e164Query = query(
          collection(db, "bookings"),
          where("phoneNumber", "==", phoneE164),
        );

        const e164Snapshot = await getDocs(e164Query);

        e164Snapshot.forEach((document) => {
          bookingsById[document.id] = {
            docId: document.id,
            ...document.data(),
          };
        });
      }

      if (localNumber) {
        const localQuery = query(
          collection(db, "bookings"),
          where("phoneNumber", "==", localNumber),
        );

        const localSnapshot = await getDocs(localQuery);

        localSnapshot.forEach((document) => {
          bookingsById[document.id] = {
            docId: document.id,
            ...document.data(),
          };
        });
      }

      const activeBookings = Object.values(bookingsById)
        .filter(isBookingActiveNow)
        .sort((firstBooking, secondBooking) => {
          const firstDate = getStartAtDate(firstBooking);
          const secondDate = getStartAtDate(secondBooking);

          if (!firstDate && !secondDate) return 0;
          if (!firstDate) return 1;
          if (!secondDate) return -1;

          return firstDate.getTime() - secondDate.getTime();
        });

      if (activeBookings.length === 0) {
        setNotFound(true);
      } else {
        setResults(activeBookings);
      }
    } catch (error) {
      console.error("Error fetching bookings:", error);
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  };

  const handleCodeChange = (bookingId, nextCode) => {
    setCodeInputs((previous) => ({
      ...previous,
      [bookingId]: nextCode,
    }));

    if (errorMessages[bookingId]) {
      setErrorMessages((previous) => ({
        ...previous,
        [bookingId]: "",
      }));
    }
  };

  const handleStartReschedule = (booking) => {
    const code = (codeInputs[booking.docId] || "").trim();
    if (!code || code !== booking.bookingCode) {
      setErrorMessages((p) => ({ ...p, [booking.docId]: "رمز التحقق غير صحيح." }));
      return;
    }
    const check = canCancelFixed(getStartAtDate(booking));
    if (!check.ok) {
      setErrorMessages((p) => ({ ...p, [booking.docId]: check.reason.replaceAll("الإلغاء", "التعديل") }));
      return;
    }
    setErrorMessages((p) => ({ ...p, [booking.docId]: "" }));
    setReschedulingId(booking.docId);
  };
  const handleCancel = async (booking) => {
    const code = (codeInputs[booking.docId] || "").trim();

    if (!code || code !== booking.bookingCode) {
      setErrorMessages((previous) => ({
        ...previous,
        [booking.docId]: "رمز التحقق غير صحيح.",
      }));
      return;
    }

    if (!isBookingActiveNow(booking)) {
      setErrorMessages((previous) => ({
        ...previous,
        [booking.docId]: "هذا الحجز لم يعد فعّالًا، ولا يمكن إلغاؤه.",
      }));
      return;
    }

    const startAtDate = getStartAtDate(booking);
    const cancellationCheck = canCancelFixed(startAtDate);

    if (!cancellationCheck.ok) {
      setErrorMessages((previous) => ({
        ...previous,
        [booking.docId]: cancellationCheck.reason,
      }));
      return;
    }

    setCancellingId(booking.docId);

    try {
      await cancelBooking(booking.docId);

      setResults((previous) =>
        previous.filter(
          (currentBooking) => currentBooking.docId !== booking.docId,
        ),
      );

      setSuccessMessage("تم إلغاء الحجز بنجاح.");

      setCodeInputs((previous) => {
        const nextInputs = { ...previous };

        delete nextInputs[booking.docId];

        return nextInputs;
      });
    } catch (error) {
      console.error("Error while cancelling:", error);

      setErrorMessages((previous) => ({
        ...previous,
        [booking.docId]: "حدث خطأ أثناء الإلغاء. حاول مرة أخرى.",
      }));
    } finally {
      setCancellingId("");
    }
  };

  return (
    <section
      id="check-booking"
      dir="rtl"
      className="relative scroll-mt-28 overflow-hidden bg-[var(--arfat-section)] px-3 py-10 font-body text-[var(--arfat-text)] sm:px-4 sm:py-14 md:scroll-mt-32 md:py-16"
      style={{ scrollMarginTop: 120 }}
    >
      <SuccessModal visible={Boolean(rescheduleSuccess)} onClose={() => setRescheduleSuccess(null)} code={rescheduleSuccess?.code || ""} t={t} title="تم تغيير موعدك بنجاح" oldDate={rescheduleSuccess?.oldDate ? formatDayAndDate(rescheduleSuccess.oldDate) : ""} oldTime={rescheduleSuccess?.oldTime || ""} newDate={rescheduleSuccess?.newDate ? formatDayAndDate(rescheduleSuccess.newDate) : ""} newTime={rescheduleSuccess?.newTime || ""} codeNote="هذا نفس كود الحجز السابق، لم يتغيّر." />
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -bottom-24 left-10 h-72 w-72 rounded-full bg-gold/10 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-2xl">
        <SectionTitle
          icon={
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gold/15 text-gold shadow-sm">
              <CalendarCheck className="h-6 w-6" aria-hidden="true" />
            </div>
          }
        >
          <span className="text-lg font-semibold tracking-wide">
            {t("check_booking", {
              defaultValue: "تحقّق من الحجز",
            })}
          </span>
        </SectionTitle>

        <div className="mt-5 rounded-[24px] border arfat-surface p-4 shadow-[0_14px_36px_rgba(40,32,20,0.07)] ring-0 sm:mt-6 sm:p-5">
          <form
            onSubmit={handleCheck}
            className="flex flex-col gap-2.5 sm:flex-row sm:gap-3"
          >
            <div className="relative min-w-0 flex-1">
              <Phone
                className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--arfat-accent)]"
                aria-hidden="true"
              />

              <input
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder={t("phone", {
                  defaultValue: "رقم الهاتف",
                })}
                value={phone}
                onChange={handlePhoneChange}
                disabled={loading}
                className="h-[54px] w-full rounded-[16px] border border-[var(--arfat-control-border)] arfat-input py-3 pl-4 pr-12 text-right text-[15px] font-semibold text-[var(--arfat-text)] shadow-[inset_0_1px_2px_rgba(15,23,42,0.04)] outline-none transition placeholder:text-slate-400 focus:border-[#c9a44b] focus:ring-4 focus:ring-[#c9a44b]/15 disabled:bg-[var(--arfat-disabled-bg)]"
              />
            </div>

            <button
              type="submit"
              disabled={loading || !phone.trim()}
              className={[
                "flex min-h-[54px] items-center justify-center gap-2 rounded-[16px] px-6 text-sm font-extrabold transition-[filter,box-shadow,background-color] sm:min-w-[145px]",
                loading || !phone.trim()
                  ? "cursor-not-allowed border arfat-color-disabled"
                  : "border border-[#b98b32]/70 bg-[var(--arfat-gold-fill)] text-[var(--arfat-on-gold)] shadow-[0_10px_22px_rgba(128,94,22,0.18)] hover:brightness-[1.04] hover:shadow-[0_12px_26px_rgba(128,94,22,0.24)]",
              ].join(" ")}
            >
              {loading ? (
                <>
                  <LoaderCircle
                    className="h-5 w-5 animate-spin"
                    aria-hidden="true"
                  />

                  <span>
                    {t("loading", {
                      defaultValue: "جارٍ التحقق...",
                    })}
                  </span>
                </>
              ) : (
                <>
                  <Search className="h-5 w-5" aria-hidden="true" />

                  <span>
                    {t("check", {
                      defaultValue: "تحقّق",
                    })}
                  </span>
                </>
              )}
            </button>
          </form>

          {successMessage && (
            <div
              className="mt-4 flex items-center gap-3 rounded-[16px] border border-[var(--arfat-success-border)] bg-[var(--arfat-success-soft)] px-4 py-3.5 text-sm font-bold text-[var(--arfat-success)] shadow-[0_6px_18px_rgba(5,150,105,0.05)]"
              role="status"
            >
              <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />

              <span>{successMessage}</span>
            </div>
          )}

          {notFound && (
            <div
              className="mt-4 rounded-[16px] border border-[var(--arfat-warning-border)] bg-[var(--arfat-warning-soft)] px-4 py-3.5 text-right shadow-[0_6px_18px_rgba(146,104,20,0.05)]"
              role="status"
            >
              <p className="text-sm font-extrabold text-[var(--arfat-warning)]">
                {t("no_booking_found", {
                  defaultValue: "لا يوجد حجز فعّال مرتبط بهذا الرقم.",
                })}
              </p>

              <p className="mt-1 text-xs leading-6 text-[var(--arfat-warning)]">
                تأكد أن الرقم هو نفسه المستخدم عند الحجز.
              </p>
            </div>
          )}
        </div>

        {results.length > 0 && (
          <div className="mt-5 space-y-4">
            {results.map((booking) => {
              const prettyDate = formatDayAndDate(booking.selectedDate);

              const serviceTitle = t(`service_${booking.selectedService}`, {
                defaultValue: booking.selectedService || "—",
              });

              const isCancelling = cancellingId === booking.docId;
              const isRescheduling = reschedulingId === booking.docId;

              const enteredCode = codeInputs[booking.docId] || "";

              return (
                <article
                  key={booking.docId}
                  className="overflow-hidden rounded-[24px] border arfat-surface shadow-[0_14px_38px_rgba(38,31,20,0.075)] ring-0"
                >
                  <header className="border-b border-[var(--arfat-border)] bg-[var(--arfat-soft)] p-3.5 sm:p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] border border-[#e1cb8b] bg-[var(--arfat-selected)] text-[var(--arfat-accent)] shadow-[0_4px_12px_rgba(128,94,22,0.07)]">
                          <UserRound className="h-6 w-6" aria-hidden="true" />
                        </div>

                        <div className="min-w-0">
                          <h3 className="truncate text-lg font-black text-[var(--arfat-text)]">
                            {booking.fullName || "بدون اسم"}
                          </h3>

                          <div className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-[var(--arfat-muted)]">
                            <Phone className="h-4 w-4" aria-hidden="true" />

                            <span dir="ltr">
                              {e164ToLocalPretty(booking.phoneNumber)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[var(--arfat-success-border)] bg-[var(--arfat-success-soft)] px-2.5 py-1.5 text-[11px] font-extrabold text-[var(--arfat-success)] shadow-sm sm:px-3 sm:text-xs">
                        <ShieldCheck className="h-4 w-4" aria-hidden="true" />

                        {t("active_booking", {
                          defaultValue: "حجز نشط",
                        })}
                      </span>
                    </div>
                  </header>

                  <div className="p-4 sm:p-5">
                    <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                      <DetailItem
                        label={t("date", {
                          defaultValue: "التاريخ",
                        })}
                        value={prettyDate}
                        icon={
                          <CalendarDays
                            className="h-4 w-4"
                            aria-hidden="true"
                          />
                        }
                        featured
                      />

                      <DetailItem
                        label={t("time", {
                          defaultValue: "الساعة",
                        })}
                        value={booking.selectedTime}
                        icon={<Clock3 className="h-4 w-4" aria-hidden="true" />}
                        featured
                      />

                      <DetailItem
                        label={t("service", {
                          defaultValue: "الخدمة",
                        })}
                        value={serviceTitle}
                        icon={
                          <Scissors className="h-4 w-4" aria-hidden="true" />
                        }
                        className="col-span-2"
                      />
                    </div>

                    <div className="mt-4 rounded-[18px] border arfat-surface p-3.5 shadow-[0_8px_22px_rgba(31,24,12,0.05)] sm:mt-5 sm:p-4">
                      <div className="flex items-start gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#eadfca] bg-[var(--arfat-soft)] text-[var(--arfat-accent)] shadow-sm">
                          <KeyRound className="h-5 w-5" aria-hidden="true" />
                        </div>

                        <div>
                          <h4 className="text-sm font-extrabold text-[var(--arfat-text)]">
                            {t("cancel_booking", {
                              defaultValue: "إلغاء الحجز",
                            })}
                          </h4>

                          <p className="mt-1 text-xs leading-5 text-[var(--arfat-muted)]">
                            أدخل كود الحجز الذي حصلت عليه عند التأكيد.
                          </p>
                        </div>
                      </div>

                      <div className="mt-4">
                        <label
                          htmlFor={`cancel-code-${booking.docId}`}
                          className="mb-2 block text-sm font-extrabold text-[var(--arfat-text)]"
                        >
                          {t("booking_code", {
                            defaultValue: "كود الحجز",
                          })}
                        </label>

                        <div className="flex flex-col gap-3 sm:flex-row">
                          <div className="relative min-w-0 flex-1">
                            <KeyRound
                              className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--arfat-muted)]"
                              aria-hidden="true"
                            />

                            <input
                              id={`cancel-code-${booking.docId}`}
                              type="text"
                              inputMode="text"
                              autoComplete="one-time-code"
                              value={enteredCode}
                              onChange={(event) =>
                                handleCodeChange(
                                  booking.docId,
                                  event.target.value,
                                )
                              }
                              placeholder={t("enter_code", {
                                defaultValue: "أدخل كود الحجز",
                              })}
                              disabled={isCancelling}
                              className={[
                                "h-[54px] w-full rounded-[16px] border arfat-input py-3 pl-4 pr-12 shadow-[inset_0_1px_2px_rgba(15,23,42,0.04)]",
                                "text-right text-base font-extrabold tracking-wide text-[var(--arfat-text)]",
                                "outline-none transition",
                                "placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400",
                                "focus:border-[#b98a21] focus:ring-4 focus:ring-[#d7b55c]/20",
                                "disabled:cursor-not-allowed disabled:bg-[var(--arfat-disabled-bg)] disabled:opacity-70",
                                errorMessages[booking.docId]
                                  ? "border-[var(--arfat-danger)]"
                                  : "border-[var(--arfat-control-border)]",
                              ].join(" ")}
                            />
                          </div>

                          <button type="button" onClick={() => handleStartReschedule(booking)} disabled={isCancelling || isRescheduling || !enteredCode.trim()} className="flex min-h-[54px] items-center justify-center gap-2 rounded-[16px] border border-[#c9a64d] bg-[var(--arfat-selected)] px-5 text-sm font-extrabold text-[var(--arfat-accent)] shadow-[0_6px_16px_rgba(128,94,22,0.08)] transition hover:bg-[var(--arfat-soft)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#c9a44b]/20 disabled:cursor-not-allowed disabled:opacity-50">
                            <CalendarDays className="h-5 w-5" aria-hidden="true" />
                            <span>تعديل الموعد</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleCancel(booking)}
                            disabled={isCancelling || !enteredCode.trim()}
                            className={[
                              "flex min-h-[54px] items-center justify-center gap-2 rounded-[16px] px-5",
                              "text-sm font-extrabold transition",
                              "sm:min-w-[150px]",
                              isCancelling || !enteredCode.trim()
                                ? "cursor-not-allowed bg-[var(--arfat-disabled-bg)] text-[var(--arfat-muted)]"
                                : "bg-[var(--arfat-danger-solid)] text-[var(--arfat-on-danger)] shadow-[0_8px_18px_rgba(220,38,38,0.16)] hover:bg-[var(--arfat-danger-hover)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-red-200",
                            ].join(" ")}
                          >
                            {isCancelling ? (
                              <>
                                <LoaderCircle
                                  className="h-5 w-5 animate-spin"
                                  aria-hidden="true"
                                />

                                <span>جارٍ الإلغاء</span>
                              </>
                            ) : (
                              <>
                                <Trash2
                                  className="h-5 w-5"
                                  aria-hidden="true"
                                />

                                <span>
                                  {t("cancel_booking", {
                                    defaultValue: "إلغاء الحجز",
                                  })}
                                </span>
                              </>
                            )}
                          </button>
                        </div>

                        {errorMessages[booking.docId] && (
                          <p
                            className="mt-2 text-sm font-bold text-[var(--arfat-danger)]"
                            role="alert"
                          >
                            {errorMessages[booking.docId]}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                  {isRescheduling ? (
                    <ReschedulePanel
                      booking={booking}
                      bookingCode={enteredCode}
                      onClose={() => setReschedulingId("")}
                      onSuccess={({ selectedDate, selectedTime }) => { setReschedulingId(""); setRescheduleSuccess({ code: enteredCode, oldDate: booking.selectedDate, oldTime: booking.selectedTime, newDate: selectedDate, newTime: selectedTime }); void handleCheck(); }}
                    />
                  ) : null}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export default BookingTracker;
