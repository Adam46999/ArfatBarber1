// src/components/booking/BookingSection.jsx

import { useEffect, useMemo, useState } from "react";

import { useTranslation } from "react-i18next";

import OpeningStatusCard from "./parts/OpeningStatusCard";
import SuccessModal from "./parts/SuccessModal";
import ServiceSelector from "./parts/ServiceSelector";
import TimeSelector from "./parts/TimeSelector";
import DateField from "./parts/DateField";
import ProgressBar from "./parts/ProgressBar";
import PhoneInput from "./parts/PhoneInput";

import SectionTitle from "../common/SectionTitle";

import useAvailableTimes from "../../hooks/useAvailableTimes";
import useMonthAvailability from "../../hooks/useMonthAvailability";
import useBookingSubmit from "../../hooks/useBookingSubmit";
import useWeeklyWorkingHours from "../../hooks/useWeeklyWorkingHours";

import { getOpeningStatus } from "../../utils/dateTime";

import {
  toILPhoneE164,
  isILPhoneE164,
  normalizeDigits,
} from "../../utils/phone";

/* =========================================================
   التحقق من الحقول
   ========================================================= */

/**
 * الاسم:
 *
 * - حرفان على الأقل.
 * - يدعم العربية والعبرية والإنجليزية.
 * - يسمح بالمسافة والشرطة وعلامة الاقتباس.
 */
function isNameValid(value) {
  if (typeof value !== "string") {
    return false;
  }

  const normalizedName = value.trim();

  if (normalizedName.length < 2) {
    return false;
  }

  return /^[\p{L}\s'-]{2,}$/u.test(normalizedName);
}

/**
 * الهاتف:
 *
 * نحوله أولًا إلى الصيغة الموحدة:
 * +9725XXXXXXXX
 */
function isPhoneValid(value) {
  const phoneE164 = toILPhoneE164(value);

  return isILPhoneE164(phoneE164);
}

function isDateValid(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function isTimeValid(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function isServiceValid(value) {
  return typeof value === "string" && value.trim().length > 0;
}

/**
 * فحص النموذج كاملًا.
 */
function validateForm(form) {
  const errors = {};

  if (!isNameValid(form.fullName)) {
    errors.fullName = "invalid_name";
  }

  if (!isPhoneValid(form.phoneNumber)) {
    errors.phoneNumber = "invalid_phone";
  }

  if (!isDateValid(form.selectedDate)) {
    errors.selectedDate = "invalid_date";
  }

  if (!isTimeValid(form.selectedTime)) {
    errors.selectedTime = "invalid_time";
  }

  if (!isServiceValid(form.selectedService)) {
    errors.selectedService = "invalid_service";
  }

  return errors;
}

/* =========================================================
   القيم الأولية
   ========================================================= */

const INITIAL_FORM = {
  fullName: "",
  phoneNumber: "",
  selectedDate: "",
  selectedTime: "",
  selectedService: "",
};

const INITIAL_TOUCHED = {
  fullName: false,
  phoneNumber: false,
  selectedDate: false,
  selectedTime: false,
  selectedService: false,
};

const ALL_TOUCHED = {
  fullName: true,
  phoneNumber: true,
  selectedDate: true,
  selectedTime: true,
  selectedService: true,
};

/**
 * ترتيب الحقول في النموذج.
 *
 * نستخدمه لمعرفة أول خطأ
 * والنزول إليه مباشرة.
 */
const FIELD_ORDER = [
  {
    key: "fullName",
    step: 1,
  },
  {
    key: "phoneNumber",
    step: 2,
  },
  {
    key: "selectedDate",
    step: 3,
  },
  {
    key: "selectedTime",
    step: 4,
  },
  {
    key: "selectedService",
    step: 5,
  },
];

/**
 * ترجمة مع نص احتياطي.
 */
function translate(t, key, fallback, options = {}) {
  const translated = t(key, {
    defaultValue: fallback,
    ...options,
  });

  if (!translated || translated === key) {
    return fallback;
  }

  return translated;
}

/* =========================================================
   المكوّن
   ========================================================= */

function BookingCalendarIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4" />
      <path d="M8 3v4" />
      <path d="M3 10h18" />
      <path d="m8.5 15 2 2 4.5-4.5" />
    </svg>
  );
}

function BookingSection() {
  const { t, i18n } = useTranslation();

  const currentLanguage = i18n.resolvedLanguage || i18n.language || "ar";

  const isArabic = currentLanguage.startsWith("ar");

  const isRTL = i18n.dir() === "rtl";

  const fontClass = isArabic ? "font-ar" : "font-body";

  /* =======================================================
     النموذج
     ======================================================= */

  const [form, setForm] = useState({
    ...INITIAL_FORM,
  });

  const [activeStep, setActiveStep] = useState(1);

  /**
   * الشهر الظاهر حاليًا داخل تقويم الحجز.
   */
  const [visibleCalendarMonth, setVisibleCalendarMonth] = useState(
    () => new Date(),
  );

  /**
   * لا نشغّل ملخص الشهر إلا عندما يصل المستخدم للتقويم.
   */
  const [monthAvailabilityEnabled, setMonthAvailabilityEnabled] = useState(true);

  const [errors, setErrors] = useState({});

  const [touched, setTouched] = useState({
    ...INITIAL_TOUCHED,
  });

  /**
   * رسالة محلية تظهر عندما يختفي
   * الموعد الذي اختاره المستخدم.
   */
  const [availabilityNotice, setAvailabilityNotice] = useState("");

  /* =======================================================
     ساعات العمل الأسبوعية
     ======================================================= */

  const {
    weeklyHours,
    loading: loadingWeeklyHours,
    error: weeklyHoursError,
    invalidDays,
    isStale: weeklyHoursAreStale,
    retry: retryWeeklyHours,
  } = useWeeklyWorkingHours({
    live: true,
  });

  /**
   * لا نستعمل ساعات افتراضية مؤقتة هنا.
   *
   * weeklyHours تبقى null حتى تنتهي
   * قراءة Firebase بشكل مؤكد.
   */
  const workingHours = weeklyHours;

  /**
   * حالة المحل الآن.
   */
  const openingStatus = useMemo(() => {
    if (!workingHours) {
      return null;
    }

    return getOpeningStatus(workingHours);
  }, [workingHours]);

  /* =======================================================
     المواعيد المتاحة
     ======================================================= */

  const {
    availableTimes,
    isDayBlocked,
    loadingTimes,
    timesReady,
    timesError,
    refreshTimes,
  } = useAvailableTimes(form.selectedDate, workingHours);

  /**
   * ملخص توفر الشهر الظاهر في التقويم.
   *
   * يبدأ فقط عند تفاعل المستخدم مع التقويم
   * حتى لا نضيف قراءات Firebase لزائر لم يصل للحجز.
   */
  const {
    summaryByDate: monthAvailabilityByDate,
    loading: monthAvailabilityLoading,
    ready: monthAvailabilityReady,
    error: monthAvailabilityError,
  } = useMonthAvailability({
    monthDate: visibleCalendarMonth,
    workingHours,
    enabled: monthAvailabilityEnabled,
  });

  /* =======================================================
     إرسال الحجز
     ======================================================= */

  const {
    handleSubmit,
    retrySubmit,
    clearSubmitError,

    isSubmitting,
    submitted,

    showSuccessMessage,
    setShowSuccessMessage,

    code,
    messageRef,

    submitStage,
    submitMessage,
    submitError,

    isOnline,
    successBooking,
  } = useBookingSubmit(form, setForm, t);

  /* =======================================================
     إعادة ضبط واجهة النموذج
     ======================================================= */

  const resetFormUI = () => {
    setForm({
      ...INITIAL_FORM,
    });

    setErrors({});

    setTouched({
      ...INITIAL_TOUCHED,
    });

    setAvailabilityNotice("");

    setActiveStep(1);

    clearSubmitError();
  };

  /* =======================================================
     تحقق حي من الحقول
     ======================================================= */

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setErrors(validateForm(form));
    }, 150);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [form]);

  /* =======================================================
     عند نجاح الحجز
     ======================================================= */

  useEffect(() => {
    if (!showSuccessMessage) {
      return;
    }

    setErrors({});

    setTouched({
      ...INITIAL_TOUCHED,
    });

    setAvailabilityNotice("");

    setActiveStep(6);
  }, [showSuccessMessage]);

  /* =======================================================
     إذا أصبح الموعد المختار غير متاح
     ======================================================= */

  useEffect(() => {
    /**
     * لا نفحص قبل اكتمال تحميل
     * كل بيانات اليوم.
     */
    if (
      !form.selectedDate ||
      !form.selectedTime ||
      loadingTimes ||
      !timesReady ||
      timesError ||
      isDayBlocked
    ) {
      return;
    }

    const selectedTimeStillAvailable = availableTimes.includes(
      form.selectedTime,
    );

    if (selectedTimeStillAvailable) {
      return;
    }

    /**
     * نمسح الساعة فقط.
     *
     * الاسم والهاتف والتاريخ والخدمة
     * تبقى كما هي.
     */
    setForm((currentForm) => ({
      ...currentForm,
      selectedTime: "",
    }));

    setTouched((currentTouched) => ({
      ...currentTouched,
      selectedTime: false,
    }));

    setAvailabilityNotice(
      translate(
        t,
        "selected_time_no_longer_available",
        "الموعد الذي اخترته لم يعد متاحًا. اختر ساعة أخرى، وباقي معلوماتك ما زالت محفوظة.",
      ),
    );

    setActiveStep(4);
  }, [
    availableTimes,
    form.selectedDate,
    form.selectedTime,
    isDayBlocked,
    loadingTimes,
    timesError,
    timesReady,
    t,
  ]);

  /* =======================================================
     تحديث المواعيد عند الرجوع إلى الصفحة
     ======================================================= */

  useEffect(() => {
    if (!form.selectedDate) {
      return undefined;
    }

    const refreshWhenVisible = () => {
      if (document.visibilityState === "visible") {
        refreshTimes();
      }
    };

    const refreshWhenFocused = () => {
      refreshTimes();
    };

    const refreshWhenOnline = () => {
      refreshTimes();
    };

    document.addEventListener("visibilitychange", refreshWhenVisible);

    window.addEventListener("focus", refreshWhenFocused);

    window.addEventListener("online", refreshWhenOnline);

    return () => {
      document.removeEventListener("visibilitychange", refreshWhenVisible);

      window.removeEventListener("focus", refreshWhenFocused);

      window.removeEventListener("online", refreshWhenOnline);
    };
  }, [form.selectedDate, refreshTimes]);

  /* =======================================================
     حالات الحقول
     ======================================================= */

  const fieldState = (key) => {
    const fieldHasError = Boolean(errors[key]);

    const fieldWasTouched = Boolean(touched[key]);

    const value = String(form[key] || "");

    return {
      isInvalid: fieldHasError && fieldWasTouched,

      isValid: !fieldHasError && fieldWasTouched && value.length > 0,
    };
  };

  /**
   * هل النموذج ناقص أو يحتوي خطأ؟
   *
   * لا نستعمل هذه القيمة لتعطيل الزر،
   * حتى يستطيع المستخدم الضغط ويحصل
   * على توضيح مباشر لأول حقل ناقص.
   */
  const hasFormErrors = useMemo(() => {
    return Object.keys(validateForm(form)).length > 0;
  }, [form]);

  /**
   * خطوات شريط التقدم.
   */
  const completed = useMemo(
    () => ({
      name: isNameValid(form.fullName),

      phone: isPhoneValid(form.phoneNumber),

      date: isDateValid(form.selectedDate),

      time: isTimeValid(form.selectedTime),

      service: isServiceValid(form.selectedService),

      confirm: submitted,
    }),

    [
      form.fullName,
      form.phoneNumber,
      form.selectedDate,
      form.selectedTime,
      form.selectedService,
      submitted,
    ],
  );

  /* =======================================================
     النزول إلى أول خطأ
     ======================================================= */

  const scrollToFirstError = (currentErrors) => {
    for (const field of FIELD_ORDER) {
      if (!currentErrors[field.key]) {
        continue;
      }

      setActiveStep(field.step);

      const element = document.getElementById(`field-${field.key}`);

      element?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });

      break;
    }
  };

  /* =======================================================
     تحديث الحقول
     ======================================================= */

  const updateFormField = (fieldName, value) => {
    setForm((currentForm) => ({
      ...currentForm,
      [fieldName]: value,
    }));

    /**
     * عندما يبدأ المستخدم بتعديل النموذج
     * نخفي رسالة الخطأ القديمة.
     */
    if (submitError && submitError.code !== "BOOKING_RESULT_UNKNOWN") {
      clearSubmitError();
    }
  };

  /* =======================================================
     إرسال النموذج بعد التحقق
     ======================================================= */

  const handleFormSubmit = (event) => {
    event.preventDefault();

    setTouched({
      ...ALL_TOUCHED,
    });

    const currentErrors = validateForm(form);

    setErrors(currentErrors);

    /**
     * نوضح أول حقل ناقص بدل أن يشعر
     * المستخدم أن الزر لا يعمل.
     */
    if (Object.keys(currentErrors).length > 0) {
      scrollToFirstError(currentErrors);

      return;
    }

    /**
     * ساعات العمل لم تنتهِ من التحميل.
     */
    if (loadingWeeklyHours || !workingHours) {
      return;
    }

    /**
     * المواعيد لم تنتهِ من التحميل
     * أو حدث خطأ في قراءتها.
     */
    if (loadingTimes || timesError || isDayBlocked) {
      setActiveStep(4);

      return;
    }

    setActiveStep(6);

    void handleSubmit({
      preventDefault() {},
    });
  };

  /* =======================================================
     هل النظام يمنع الإرسال مؤقتًا؟
     ======================================================= */

  const bookingSystemUnavailable =
    isSubmitting ||
    !isOnline ||
    loadingWeeklyHours ||
    !workingHours ||
    Boolean(form.selectedDate && (loadingTimes || timesError || isDayBlocked));

  /* =======================================================
     نص زر الحجز
     ======================================================= */

  const submitButtonText = (() => {
    if (!isSubmitting) {
      return translate(t, "confirm_booking", "تأكيد الحجز");
    }

    if (submitStage === "checking") {
      return translate(t, "checking_booking", "جاري التحقق من الحجز...");
    }

    if (submitStage === "verifying") {
      return translate(t, "verifying_booking", "جاري التحقق من النتيجة...");
    }

    return translate(t, "saving_booking", "جاري تثبيت الحجز...");
  })();

  /* =======================================================
     شكل رسالة الإرسال
     ======================================================= */

  const submitMessageClasses = (() => {
    if (submitStage === "error" || submitStage === "offline") {
      return "border-[var(--arfat-danger-border)] bg-[var(--arfat-danger-soft)] text-[var(--arfat-danger)] shadow-[0_10px_26px_rgba(127,29,29,0.08)]";
    }

    if (submitStage === "success") {
      return "border-[var(--arfat-success-border)] " + "bg-[var(--arfat-success-soft)] " + "text-[var(--arfat-success)]";
    }

    return "border-[var(--arfat-warning-border)] bg-[var(--arfat-warning-soft)] text-[var(--arfat-warning)] shadow-[0_10px_26px_rgba(128,94,22,0.10)]";
  })();

  return (
    <section
      id="booking"
      dir={isRTL ? "rtl" : "ltr"}
      className={[
        "border-t border-[var(--arfat-border)] bg-[var(--arfat-section)]",
        "text-[var(--arfat-text)]",
        "py-10 sm:py-14",
        "px-3 sm:px-4",
        fontClass,
      ].join(" ")}
    >
      <div className="mx-auto max-w-xl">
        <SectionTitle icon={<BookingCalendarIcon />}>{translate(t, "book_now", "احجز الآن")}</SectionTitle>

        {/* ===============================================
            حالة الإنترنت
            =============================================== */}

        {!isOnline && (
          <div
            className="mb-4 rounded-[18px] border border-[var(--arfat-danger-border)] bg-[var(--arfat-danger-soft)] px-4 py-3.5 shadow-[0_8px_22px_rgba(127,29,29,0.07)] sm:px-5"
            role="alert"
          >
            <p className="text-sm font-bold text-[var(--arfat-danger)]">
              لا يوجد اتصال بالإنترنت
            </p>

            <p className="mt-1 text-xs leading-5 text-[var(--arfat-danger)]">
              معلوماتك لن تُمسح. يمكنك متابعة الحجز فور عودة الاتصال.
            </p>
          </div>
        )}

        {/* ===============================================
            ساعات العمل
            =============================================== */}

        <div className="mb-6 sm:mb-8">
          {loadingWeeklyHours && !workingHours ? (
            <div className="rounded-[18px] border arfat-surface px-4 py-4 shadow-[0_8px_24px_rgba(31,24,12,0.06)] sm:px-5 sm:py-5">
              <div className="flex items-center justify-center gap-3">
                <div
                  className="h-6 w-6 animate-spin rounded-full border-2 border-gold border-t-transparent"
                  aria-hidden="true"
                />

                <p className="text-sm font-semibold text-[var(--arfat-muted)]">
                  جاري تحميل ساعات العمل...
                </p>
              </div>
            </div>
          ) : weeklyHoursError && !workingHours ? (
            <div
              className="rounded-[18px] border border-[var(--arfat-danger-border)] bg-[var(--arfat-danger-soft)] px-4 py-4 text-center shadow-[0_8px_24px_rgba(127,29,29,0.07)] sm:px-5 sm:py-5"
              role="alert"
            >
              <p className="text-sm font-bold text-[var(--arfat-danger)]">
                تعذر تحميل ساعات العمل
              </p>

              <p className="mt-2 text-xs leading-5 text-[var(--arfat-danger)]">
                لم نعرض أي مواعيد غير مؤكدة. افحص اتصال الإنترنت ثم حاول مرة
                أخرى.
              </p>

              <button
                type="button"
                onClick={retryWeeklyHours}
                className="mt-4 min-h-[44px] rounded-xl bg-[var(--arfat-danger-solid)] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[var(--arfat-danger-hover)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-red-200"
              >
                إعادة المحاولة
              </button>
            </div>
          ) : workingHours ? (
            <>
              <OpeningStatusCard
                status={openingStatus}
                workingHours={workingHours}
              />

              {weeklyHoursError && (
                <div
                  className="mt-3 rounded-[16px] border border-[var(--arfat-warning-border)] bg-[var(--arfat-warning-soft)] px-4 py-3.5 shadow-[0_6px_18px_rgba(146,104,20,0.06)]"
                  role="status"
                >
                  <p className="text-xs font-semibold leading-5 text-[var(--arfat-warning)]">
                    {weeklyHoursAreStale
                      ? "نعرض آخر ساعات عمل تم تحميلها بنجاح. يمكنك إعادة التحديث للتأكد."
                      : invalidDays.length > 0
                        ? "بعض أيام العمل تحتوي إعدادات غير مكتملة، لذلك لن نعرض مواعيد غير مؤكدة في هذه الأيام."
                        : "حدثت مشكلة بسيطة أثناء تحديث ساعات العمل."}
                  </p>

                  <button
                    type="button"
                    onClick={retryWeeklyHours}
                    className="mt-2 inline-flex min-h-[40px] items-center rounded-xl border border-[var(--arfat-warning-border)] bg-[var(--arfat-warning-soft)] px-3 py-2 text-xs font-bold text-[var(--arfat-warning)] transition hover:bg-[var(--arfat-soft)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-200"
                  >
                    تحديث ساعات العمل
                  </button>
                </div>
              )}
            </>
          ) : null}
        </div>

        <div id="booking-form-start" />

        <div className="space-y-6 rounded-[28px] border arfat-surface p-5 shadow-none ring-0 sm:p-8">
          {/* =============================================
              نافذة نجاح الحجز
              ============================================= */}

          <SuccessModal
            visible={submitted && showSuccessMessage}
            onClose={() => {
              setShowSuccessMessage(false);

              resetFormUI();
            }}
            code={code}
            booking={successBooking}
            t={t}
          />

          {/* =============================================
              شريط التقدم
              ============================================= */}

          <ProgressBar
            step={activeStep}
            completed={completed}
            labels={[
              translate(t, "name", "الاسم"),

              translate(t, "phone", "الهاتف"),

              translate(t, "choose_date", "التاريخ"),

              translate(t, "choose_time", "الساعة"),

              translate(t, "choose_service", "الخدمة"),

              translate(t, "confirm_booking", "التأكيد"),
            ]}
          />

          <form
            onSubmit={handleFormSubmit}
            className="space-y-5 sm:space-y-6"
            ref={messageRef}
            noValidate
          >
            {/* ===========================================
                الاسم
                =========================================== */}

            <div id="field-fullName" className="scroll-mt-24 rounded-[20px] border border-[var(--arfat-border)] bg-[var(--arfat-surface)] p-4 shadow-[0_8px_24px_rgba(15,23,42,0.045)] transition-[border-color,box-shadow] duration-200 focus-within:border-[#c9a44b]/70 focus-within:shadow-[0_10px_28px_rgba(128,94,22,0.10)] sm:p-5">
              <label
                htmlFor="booking-full-name"
                className="mb-2 block text-sm font-semibold text-[var(--arfat-accent)]"
              >
                {translate(t, "name", "الاسم")}
              </label>

              {(() => {
                const { isInvalid, isValid } = fieldState("fullName");

                return (
                  <input
                    id="booking-full-name"
                    type="text"
                    placeholder={translate(t, "name", "الاسم")}
                    autoComplete="name"
                    value={form.fullName}
                    onChange={(event) => {
                      updateFormField("fullName", event.target.value);
                    }}
                    onBlur={() => {
                      setTouched((currentTouched) => ({
                        ...currentTouched,
                        fullName: true,
                      }));
                    }}
                    onFocus={() => {
                      setActiveStep(1);
                    }}
                    aria-invalid={isInvalid ? "true" : "false"}
                    aria-describedby={isInvalid ? "err-fullName" : undefined}
                    className={[
                      "w-full",
                      "min-h-[54px] rounded-[16px] arfat-input px-4 py-3.5 text-[15px] shadow-[inset_0_1px_2px_rgba(15,23,42,0.04)]",
                      "border",
                      "outline-none",
                      "transition",
                      "focus:ring-2",

                      isInvalid
                        ? "border-[var(--arfat-danger)] focus:ring-[var(--arfat-danger-ring)]"
                        : isValid
                          ? "border-[var(--arfat-success)] focus:ring-[var(--arfat-success-ring)]"
                          : "border-[var(--arfat-control-border)] hover:border-[#c8a34d]/55 focus:border-[#c8a34d] focus:ring-[#c8a34d]/25",
                    ].join(" ")}
                  />
                );
              })()}

              {touched.fullName && errors.fullName && (
                <p
                  id="err-fullName"
                  className="mt-1 text-xs font-medium text-[var(--arfat-danger)]"
                >
                  {translate(
                    t,
                    errors.fullName,
                    "أدخل اسمًا صحيحًا من حرفين على الأقل.",
                  )}
                </p>
              )}
            </div>

            {/* ===========================================
                الهاتف
                =========================================== */}

            <div id="field-phoneNumber" className="scroll-mt-24 rounded-[20px] border border-[var(--arfat-border)] bg-[var(--arfat-surface)] p-4 shadow-[0_8px_24px_rgba(15,23,42,0.045)] transition-[border-color,box-shadow] duration-200 focus-within:border-[#c9a44b]/70 focus-within:shadow-[0_10px_28px_rgba(128,94,22,0.10)] sm:p-5">
              <label
                htmlFor="booking-phone"
                className="mb-2 block text-sm font-semibold text-[var(--arfat-accent)]"
              >
                {translate(t, "phone", "رقم الهاتف")}
              </label>

              <div
                onFocusCapture={() => {
                  setActiveStep(2);
                }}
              >
                <PhoneInput
                  id="booking-phone"
                  value={form.phoneNumber}
                  onChange={(value) => {
                    updateFormField("phoneNumber", normalizeDigits(value));
                  }}
                  onBlur={() => {
                    setTouched((currentTouched) => ({
                      ...currentTouched,
                      phoneNumber: true,
                    }));
                  }}
                  placeholder={translate(t, "phone", "رقم الهاتف")}
                  inputMode="numeric"
                  autoComplete="tel"
                  enterKeyHint="done"
                  onKeyDown={(event) => {
                    if (
                      event.key === "Enter" &&
                      !isPhoneValid(form.phoneNumber)
                    ) {
                      event.preventDefault();
                    }
                  }}
                  isValid={isPhoneValid(form.phoneNumber)}
                  isInvalid={
                    touched.phoneNumber && !isPhoneValid(form.phoneNumber)
                  }
                  aria-invalid={
                    touched.phoneNumber && !isPhoneValid(form.phoneNumber)
                      ? "true"
                      : "false"
                  }
                  aria-describedby={
                    touched.phoneNumber && !isPhoneValid(form.phoneNumber)
                      ? "err-phone"
                      : undefined
                  }
                />

                {touched.phoneNumber && !isPhoneValid(form.phoneNumber) && (
                  <p
                    id="err-phone"
                    className="mt-1 text-xs font-medium text-[var(--arfat-danger)]"
                  >
                    {translate(
                      t,
                      "invalid_phone",
                      "أدخل رقم هاتف محمول صحيحًا.",
                    )}
                  </p>
                )}
              </div>
            </div>

            {/* ===========================================
                التاريخ
                =========================================== */}

            <div id="field-selectedDate" className="scroll-mt-24 rounded-[20px] border border-[var(--arfat-border)] bg-[var(--arfat-surface)] p-4 shadow-[0_8px_24px_rgba(15,23,42,0.045)] transition-[border-color,box-shadow] duration-200 focus-within:border-[#c9a44b]/70 focus-within:shadow-[0_10px_28px_rgba(128,94,22,0.10)] sm:p-5">
              <label className="mb-2 block text-sm font-semibold text-[var(--arfat-accent)]">
                {translate(t, "choose_date", "اختر التاريخ")}
              </label>

              <div
                onFocusCapture={() => {
                  setActiveStep(3);
                  setMonthAvailabilityEnabled(true);
                }}
              >
                <DateField
                  valueYMD={form.selectedDate}
                  workingHours={workingHours}
                  onVisibleMonthChange={setVisibleCalendarMonth}
                  availabilityByDate={monthAvailabilityByDate}
                  availabilityReady={monthAvailabilityReady}
                  availabilityLoading={monthAvailabilityLoading}
                  availabilityError={monthAvailabilityError}
                  onChangeYMD={(selectedDate) => {
                    setForm((currentForm) => ({
                      ...currentForm,

                      selectedDate,

                      /**
                       * نعيد اختيار الساعة
                       * لأن ساعات اليوم الجديد مختلفة.
                       */
                      selectedTime: "",
                    }));

                    setAvailabilityNotice("");

                    setTouched((currentTouched) => ({
                      ...currentTouched,

                      selectedDate: true,

                      selectedTime: false,
                    }));

                    clearSubmitError();


                    setActiveStep(3);


                    /*

                     * Smart scroll after choosing a date.

                     */

                    window.requestAnimationFrame(() => {

                      window.requestAnimationFrame(() => {

                        const timeSection =

                          document.getElementById("field-selectedTime");


                        if (!timeSection) {

                          return;

                        }


                        const rect = timeSection.getBoundingClientRect();

                        const viewportHeight =

                          window.innerHeight ||

                          document.documentElement.clientHeight;


                        const alreadyComfortablyVisible =

                          rect.top >= 96 &&

                          rect.top <= viewportHeight * 0.8;


                        if (alreadyComfortablyVisible) {

                          return;

                        }


                        const reduceMotion =

                          window.matchMedia?.(

                            "(prefers-reduced-motion: reduce)",

                          )?.matches === true;


                        timeSection.scrollIntoView({

                          behavior: reduceMotion ? "auto" : "smooth",

                          block: "start",

                        });

                      });

                    });

                  }}
                  t={t}
                  onBlur={() => {
                    setTouched((currentTouched) => ({
                      ...currentTouched,
                      selectedDate: true,
                    }));
                  }}
                  aria-invalid={
                    touched.selectedDate && errors.selectedDate
                      ? "true"
                      : "false"
                  }
                  aria-describedby={
                    touched.selectedDate && errors.selectedDate
                      ? "err-date"
                      : undefined
                  }
                />
              </div>

              {touched.selectedDate && errors.selectedDate && (
                <p
                  id="err-date"
                  className="mt-1 text-xs font-medium text-[var(--arfat-danger)]"
                >
                  {translate(t, errors.selectedDate, "اختر تاريخ الحجز.")}
                </p>
              )}
            </div>

            {/* ===========================================
                الساعة
                =========================================== */}

            <div id="field-selectedTime" className="scroll-mt-24 rounded-[20px] border border-[var(--arfat-border)] bg-[var(--arfat-surface)] p-4 shadow-[0_8px_24px_rgba(15,23,42,0.045)] transition-[border-color,box-shadow] duration-200 focus-within:border-[#c9a44b]/70 focus-within:shadow-[0_10px_28px_rgba(128,94,22,0.10)] sm:p-5">
              <label className="mb-3 block text-sm font-semibold text-[var(--arfat-accent)]">
                {translate(t, "choose_time", "اختر الساعة")}
              </label>

              {!form.selectedDate ? (
                <div className="rounded-xl border border-dashed border-[var(--arfat-border)] bg-[var(--arfat-soft)] p-4 text-center text-sm text-[var(--arfat-muted)]">
                  {translate(
                    t,
                    "pick_date_first",
                    "اختر التاريخ أولًا لعرض المواعيد المتاحة.",
                  )}
                </div>
              ) : loadingWeeklyHours || !workingHours ? (
                <div
                  className="flex items-center justify-center gap-3 rounded-[16px] border arfat-surface px-4 py-4 shadow-[0_6px_18px_rgba(31,24,12,0.05)] sm:py-5"
                  role="status"
                >
                  <div
                    className="h-6 w-6 animate-spin rounded-full border-2 border-gold border-t-transparent"
                    aria-hidden="true"
                  />

                  <span className="text-sm font-medium text-[var(--arfat-muted)]">
                    جاري تحميل ساعات العمل...
                  </span>
                </div>
              ) : loadingTimes || !timesReady ? (
                <div
                  className="flex items-center justify-center gap-3 rounded-[16px] border arfat-surface px-4 py-4 shadow-[0_6px_18px_rgba(31,24,12,0.05)] sm:py-5"
                  role="status"
                >
                  <div
                    className="h-6 w-6 animate-spin rounded-full border-2 border-gold border-t-transparent"
                    aria-hidden="true"
                  />

                  <span className="text-sm font-medium text-[var(--arfat-muted)]">
                    {translate(
                      t,
                      "loading_times",
                      "جاري تحميل المواعيد المتاحة...",
                    )}
                  </span>
                </div>
              ) : timesError ? (
                <div
                  className="rounded-[16px] border border-[var(--arfat-danger-border)] bg-[var(--arfat-danger-soft)] px-4 py-4 text-center shadow-[0_6px_18px_rgba(127,29,29,0.06)]"
                  role="alert"
                >
                  <p className="text-sm font-bold text-[var(--arfat-danger)]">
                    تعذر تحميل المواعيد
                  </p>

                  <p className="mt-1 text-xs leading-5 text-[var(--arfat-danger)]">
                    لم نعرض ساعات غير مؤكدة. معلوماتك ما زالت محفوظة.
                  </p>

                  <button
                    type="button"
                    onClick={refreshTimes}
                    className="mt-3 min-h-[44px] rounded-xl bg-[var(--arfat-danger-solid)] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[var(--arfat-danger-hover)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-red-200"
                  >
                    إعادة المحاولة
                  </button>
                </div>
              ) : isDayBlocked ? (
                <div
                  className="rounded-[16px] border border-[var(--arfat-warning-border)] bg-[var(--arfat-warning-soft)] px-4 py-4 text-center shadow-[0_6px_18px_rgba(146,104,20,0.05)]"
                  role="status"
                >
                  <p className="text-sm font-bold text-[var(--arfat-warning)]">
                    {translate(
                      t,
                      "no_hours",
                      "لا توجد مواعيد متاحة في هذا اليوم.",
                    )}
                  </p>

                  <p className="mt-1 text-xs leading-5 text-[var(--arfat-warning)]">
                    {translate(
                      t,
                      "choose_another_day",
                      "اختر يومًا آخر لمشاهدة المواعيد المتاحة.",
                    )}
                  </p>
                </div>
              ) : (
                <div
                  onFocusCapture={() => {
                    setActiveStep(4);
                  }}
                >
                  <TimeSelector
                    selectedDate={form.selectedDate}
                    selectedTime={form.selectedTime}
                    onSelectTime={(selectedTime) => {
                      updateFormField("selectedTime", selectedTime);

                      setTouched((currentTouched) => ({
                        ...currentTouched,
                        selectedTime: true,
                      }));

                      setAvailabilityNotice("");

                      setActiveStep(4);
                    }}
                    availableTimes={availableTimes}
                    workingHours={workingHours}
                    t={t}
                  />
                </div>
              )}

              {availabilityNotice && (
                <div
                  className="mt-3 rounded-[14px] border border-[var(--arfat-warning-border)] bg-[var(--arfat-warning-soft)] px-4 py-3.5 shadow-[0_5px_16px_rgba(146,104,20,0.05)]"
                  role="alert"
                >
                  <p className="text-xs font-semibold leading-5 text-[var(--arfat-warning)]">
                    {availabilityNotice}
                  </p>
                </div>
              )}

              {touched.selectedTime &&
                errors.selectedTime &&
                !loadingTimes &&
                !timesError &&
                !isDayBlocked && (
                  <p
                    id="err-time"
                    className="mt-2 text-xs font-medium text-[var(--arfat-danger)]"
                  >
                    {translate(t, errors.selectedTime, "اختر ساعة الحجز.")}
                  </p>
                )}
            </div>

            {/* ===========================================
                الخدمة
                =========================================== */}

            <div id="field-selectedService" className="scroll-mt-24 rounded-[20px] border border-[var(--arfat-border)] bg-[var(--arfat-surface)] p-4 shadow-[0_8px_24px_rgba(15,23,42,0.045)] transition-[border-color,box-shadow] duration-200 focus-within:border-[#c9a44b]/70 focus-within:shadow-[0_10px_28px_rgba(128,94,22,0.10)] sm:p-5">
              <label className="mb-3 block text-sm font-semibold text-[var(--arfat-accent)]">
                {translate(t, "choose_service", "اختر الخدمة")}
              </label>

              <div
                onFocusCapture={() => {
                  setActiveStep(5);
                }}
              >
                <ServiceSelector
                  selectedService={form.selectedService}
                  onSelect={(serviceId) => {
                    updateFormField("selectedService", serviceId);

                    setTouched((currentTouched) => ({
                      ...currentTouched,
                      selectedService: true,
                    }));

                    setActiveStep(5);
                  }}
                  rtl={isRTL}
                />
              </div>

              {touched.selectedService && errors.selectedService && (
                <p className="mt-1 text-xs font-medium text-[var(--arfat-danger)]">
                  {translate(
                    t,
                    errors.selectedService,
                    "اختر الخدمة المطلوبة.",
                  )}
                </p>
              )}
            </div>

            {/* ===========================================
                حالة عملية الحجز
                =========================================== */}

            {submitMessage && submitStage !== "success" && (
              <div
                className={[
                  "rounded-[18px]",
                  "border",
                  "px-4 sm:px-5",
                  "py-4 sm:py-[18px]",
                  "shadow-[0_8px_22px_rgba(15,23,42,0.06)]",
                  submitMessageClasses,
                ].join(" ")}
                role={
                  submitStage === "error" || submitStage === "offline"
                    ? "alert"
                    : "status"
                }
                aria-live="polite"
              >
                <div className="flex items-start gap-3">
                  {isSubmitting && (
                    <div
                      className="mt-0.5 h-5 w-5 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent"
                      aria-hidden="true"
                    />
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold leading-6">
                      {submitMessage}
                    </p>

                    {submitError?.retryable && !isSubmitting && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={retrySubmit}
                          disabled={!isOnline}
                          className="min-h-[44px] rounded-xl bg-[var(--arfat-danger-solid)] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[var(--arfat-danger-hover)] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {translate(t, "retry", "إعادة المحاولة")}
                        </button>

                        <button
                          type="button"
                          onClick={clearSubmitError}
                          className="min-h-[44px] rounded-xl border border-current px-4 py-2.5 text-xs font-bold transition hover:bg-[var(--arfat-soft)]"
                        >
                          {translate(t, "close_message", "إغلاق الرسالة")}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ===========================================
                زر تأكيد الحجز
                =========================================== */}

            <div className="rounded-[22px] border border-[var(--arfat-border)] bg-[var(--arfat-soft)] p-3 shadow-[0_10px_30px_rgba(128,94,22,0.08)] sm:p-4">
              <button
                type="submit"
                disabled={bookingSystemUnavailable}
              aria-busy={isSubmitting ? "true" : "false"}
              className={[
                "w-full min-h-[58px] touch-manipulation sm:min-h-[60px]",
                "rounded-[16px]",
                "px-5 py-4",
                "text-[15px] font-extrabold tracking-[0.01em] sm:text-base",
                "shadow-[0_12px_28px_rgba(128,94,22,0.20)]",
                "outline-none transition-[filter,box-shadow,border-color] duration-200 focus-visible:ring-4 focus-visible:ring-[#c8a34d]/25",

                bookingSystemUnavailable
                  ? "cursor-not-allowed border border-[var(--arfat-border)] bg-[var(--arfat-disabled-bg)] text-[var(--arfat-disabled-text)] shadow-none"
                  : "border border-[#b98b32]/70 bg-[var(--arfat-gold-fill)] text-[var(--arfat-on-gold)] hover:brightness-[1.04] hover:shadow-[0_15px_34px_rgba(128,94,22,0.26)]",

                hasFormErrors && !bookingSystemUnavailable
                  ? "ring-1 ring-amber-300"
                  : "",
              ].join(" ")}
            >
              <span className="inline-flex items-center justify-center gap-2">
                {isSubmitting && (
                  <span
                    className="h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent"
                    aria-hidden="true"
                  />
                )}

                <span>{submitButtonText}</span>
              </span>
            </button>

            {!isSubmitting && hasFormErrors && (
              <p className="mt-2.5 px-2 text-center text-xs font-medium leading-5 text-[var(--arfat-muted)]">
                {translate(t, "missing_fields_hint", "اضغط تأكيد الحجز وسنوضح لك أي معلومة ناقصة.")}
              </p>
            )}
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}

export default BookingSection;
