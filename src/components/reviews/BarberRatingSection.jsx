import { useEffect, useMemo, useRef, useState } from "react";

import SectionTitle from "../common/SectionTitle";
import { db } from "../../firebase";

import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  where,
  runTransaction,
  serverTimestamp,
  startAfter,
} from "firebase/firestore";

import {
  ArrowDown,
  CheckCircle2,
  MessageSquare,
  Quote,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";

import { isILPhoneE164, toILPhoneE164 } from "../../utils/phone";

/* ================== الإعدادات ================== */

const BARBER_ID = "arfat";
const INITIAL_VISIBLE_REVIEWS = 3;
const PAGE_LIMIT = 6;
const FEATURED_POOL_LIMIT = 20;
const REVIEW_COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000;

/* ================== دوال مساعدة ================== */

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function isActiveReview(review) {
  const status = String(review?.status || "active").toLowerCase();

  return !["archived", "deleted", "removed", "hidden"].includes(status);
}

function toDateSafe(value) {
  if (!value) {
    return null;
  }

  if (typeof value?.toDate === "function") {
    return value.toDate();
  }

  if (typeof value?.seconds === "number") {
    return new Date(value.seconds * 1000);
  }

  if (value instanceof Date) {
    return value;
  }

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
}

function formatTimeAgo(createdAt) {
  const date = toDateSafe(createdAt);

  if (!date) {
    return "";
  }

  const difference = Math.max(0, Date.now() - date.getTime());
  const minutes = Math.floor(difference / 60000);

  if (minutes < 1) {
    return "الآن";
  }

  if (minutes < 60) {
    return `قبل ${minutes} دقيقة`;
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return `قبل ${hours} ساعة`;
  }

  const days = Math.floor(hours / 24);

  if (days < 7) {
    return `قبل ${days} يوم`;
  }

  const weeks = Math.floor(days / 7);

  if (weeks < 5) {
    return `قبل ${weeks} أسبوع`;
  }

  const months = Math.floor(days / 30);

  if (months < 12) {
    return `قبل ${months} شهر`;
  }

  const years = Math.floor(days / 365);

  return `قبل ${years} سنة`;
}

function getPublicName(name) {
  const value = String(name || "").trim();

  if (!value) {
    return "أحد الزبائن";
  }

  const parts = value.split(/\s+/).filter(Boolean);

  if (parts.length === 1) {
    return parts[0];
  }

  return `${parts[0]} ${parts.at(-1)[0]}.`;
}

function getInitials(name) {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length === 0) {
    return "ز";
  }

  return `${parts[0]?.[0] || ""}${parts[1]?.[0] || ""}`.toUpperCase();
}

/* ================== النجوم ================== */

function StarRow({ value, onChange, readonly = false, size = 24 }) {
  const selected = clamp(Number(value || 0), 0, 5);

  return (
    <div
      className="flex flex-row-reverse items-center justify-center gap-1"
      role={readonly ? undefined : "radiogroup"}
      aria-label="اختيار عدد النجوم"
    >
      {Array.from({ length: 5 }).map((_, index) => {
        const starValue = index + 1;
        const active = starValue <= Math.round(selected);

        return (
          <button
            key={starValue}
            type="button"
            disabled={readonly}
            onClick={() => onChange?.(starValue)}
            role={readonly ? undefined : "radio"}
            aria-checked={readonly ? undefined : selected === starValue}
            aria-label={`${starValue} نجوم`}
            className={`rounded-md leading-none transition duration-200 ${
              readonly
                ? "cursor-default"
                : "cursor-pointer hover:-translate-y-1 hover:scale-110 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/40"
            } ${active ? "text-gold drop-shadow-sm" : "text-gray-300"}`}
            style={{
              fontSize: size,
            }}
          >
            ★
          </button>
        );
      })}
    </div>
  );
}

/* ================== توزيع التقييمات ================== */

function RatingBars({ byStar, total }) {
  if (!total) {
    return null;
  }

  return (
    <div className="mt-4 grid gap-2">
      {[5, 4, 3, 2, 1].map((star) => {
        const amount = Number(byStar?.[star] || 0);
        const percentage = Math.round((amount / total) * 100);

        return (
          <div key={star} className="flex items-center gap-3">
            <span className="w-9 shrink-0 text-sm font-black text-[var(--arfat-text)]">
              {star}

              <span className="mr-1 text-gold">★</span>
            </span>

            <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--arfat-track)]">
              <div
                className="h-full rounded-full bg-gradient-to-l from-gold to-yellow-300 transition-all duration-700"
                style={{
                  width: `${percentage}%`,
                }}
              />
            </div>

            <span className="w-11 shrink-0 text-left text-xs font-bold text-[var(--arfat-muted)]">
              {percentage}%
            </span>
          </div>
        );
      })}
    </div>
  );
}

/* ================== محتوى التقييم المميز ================== */

function FeaturedReviewContent({ review }) {
  if (!review) {
    return null;
  }

  const name = getPublicName(
    review.customerName || review.userName || review.displayName,
  );

  const comment = String(review.comment || "").trim();

  return (
    <div className="relative flex min-w-0 flex-col">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-gold/25 bg-gold/10 px-3 py-1.5 text-xs font-black text-gold">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          من تجارب زبائننا
        </div>

        <div className="shrink-0 rounded-xl border border-white/10 bg-white/[0.06] px-2.5 py-1.5">
          <StarRow value={review.rating} readonly size={17} />
        </div>
      </div>

      <div className="mt-5 text-right">
        <Quote
          className="mb-2 h-5 w-5 text-gold/80"
          aria-hidden="true"
        />

        <p className="break-words text-[15px] font-bold leading-7 text-white/95 sm:text-base sm:leading-8">
          “{comment}”
        </p>
      </div>

      <div className="mt-5 border-t border-white/10 pt-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold/25 bg-white/10 text-xs font-black text-gold shadow-inner">
            {getInitials(name)}
          </div>

          <div className="min-w-0 text-right">
            <div className="truncate text-sm font-black text-white">
              {name}
            </div>

            <div className="mt-0.5 text-xs font-medium text-white/55">
              {formatTimeAgo(review.createdAt)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ================== بطاقة التجربة المميزة ================== */

function FeaturedReview({ review, index, total, onSelect }) {
  const touchStartXRef = useRef(null);

  if (!review) {
    return null;
  }

  function handleTouchStart(event) {
    touchStartXRef.current = event.touches?.[0]?.clientX ?? null;
  }

  function handleTouchEnd(event) {
    const startX = touchStartXRef.current;
    const endX = event.changedTouches?.[0]?.clientX ?? null;

    touchStartXRef.current = null;

    if (startX === null || endX === null || Math.abs(endX - startX) < 45) {
      return;
    }

    const direction = endX > startX ? -1 : 1;
    const nextIndex = (index + direction + total) % total;

    onSelect?.(nextIndex);
  }

  return (
    <article
      className="relative self-start overflow-hidden rounded-[22px] border border-gold/20 bg-[var(--arfat-night)] p-5 text-white shadow-[0_16px_38px_rgba(15,23,42,0.16)] sm:p-6"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div
        className="pointer-events-none absolute -left-16 -top-16 h-40 w-40 rounded-full bg-gold/[0.07] blur-3xl"
        aria-hidden="true"
      />

      <div className="relative">
        <FeaturedReviewContent review={review} />

        {total > 1 && (
          <div className="mt-5 flex items-center justify-center gap-2 border-t border-white/10 pt-4">
            {Array.from({ length: total }).map((_, dotIndex) => (
              <button
                key={dotIndex}
                type="button"
                onClick={() => onSelect?.(dotIndex)}
                aria-label={`عرض التجربة ${dotIndex + 1}`}
                aria-current={dotIndex === index ? "true" : undefined}
                className={[
                  "h-2.5 rounded-full transition-all duration-300",
                  dotIndex === index
                    ? "w-7 bg-gold"
                    : "w-2.5 bg-white/25 hover:bg-white/45",
                ].join(" ")}
              />
            ))}
          </div>
        )}
      </div>
    </article>
  );
}

/* ================== بطاقة تقييم عادية ================== */

function ReviewCard({ review, expanded, onToggle, index }) {
  const name = getPublicName(
    review.customerName || review.userName || review.displayName,
  );

  const comment = String(review.comment || "").trim();
  const longComment = comment.length > 135;

  return (
    <article
      className="group rounded-[20px] border arfat-surface p-4 shadow-[0_8px_24px_rgba(35,30,20,0.055)] transition duration-300 sm:p-5 md:hover:-translate-y-0.5 md:hover:border-gold/30 md:hover:shadow-lg"
      style={{
        transitionDelay: `${index * 40}ms`,
      }}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--arfat-avatar-bg)] text-sm font-black text-[var(--arfat-avatar-text)] shadow-sm sm:h-11 sm:w-11">
            {getInitials(name)}
          </div>

          <div className="min-w-0 text-right">
            <div className="truncate font-black text-[var(--arfat-text)]">{name}</div>

            <div className="mt-1 text-xs font-medium text-[var(--arfat-muted)]">
              {formatTimeAgo(review.createdAt)}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--arfat-border)] bg-[var(--arfat-star-bg)] px-2 py-1">
          <StarRow value={review.rating} readonly size={16} />
        </div>
      </div>

      {comment ? (
        <div className="mt-4 text-right">
          <p
            className="text-sm font-medium leading-6 text-[var(--arfat-muted)] sm:leading-7"
            style={
              expanded
                ? undefined
                : {
                    display: "-webkit-box",
                    WebkitLineClamp: 3,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                  }
            }
          >
            {comment}
          </p>

          {longComment && (
            <button
              type="button"
              onClick={onToggle}
              className="mt-2 inline-flex min-h-10 items-center text-xs font-black text-[var(--arfat-star-color)] transition hover:text-[var(--arfat-accent)] hover:underline"
            >
              {expanded ? "عرض أقل" : "قراءة التقييم كاملًا"}
            </button>
          )}
        </div>
      ) : (
        <p className="mt-4 text-right text-sm italic text-[var(--arfat-muted)]">
          اكتفى الزبون بالتقييم بالنجوم.
        </p>
      )}
    </article>
  );
}

/* ================== القسم الرئيسي ================== */

export default function BarberRatingSection() {
  const sectionRef = useRef(null);
  const formRef = useRef(null);
  const listTopRef = useRef(null);


  const [sectionVisible, setSectionVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const [summary, setSummary] = useState({
    count: 0,
    sum: 0,
    byStar: {
      1: 0,
      2: 0,
      3: 0,
      4: 0,
      5: 0,
    },
  });

  const [reviews, setReviews] = useState([]);
  const [lastDocument, setLastDocument] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [expandedList, setExpandedList] = useState(false);
  const [openReviewId, setOpenReviewId] = useState(null);
  const [featuredIndex, setFeaturedIndex] = useState(0);

  const [formOpen, setFormOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [customerName, setCustomerName] = useState("");
  const [verifiedBooking, setVerifiedBooking] = useState(null);
  const [verifyingPhone, setVerifyingPhone] = useState(false);
  const [phone, setPhone] = useState("");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const summaryReference = doc(
    db,
    "barbers",
    BARBER_ID,
    "meta",
    "reviewsSummary",
  );

  const reviewsCollection = collection(db, "barbers", BARBER_ID, "reviews");

  const count = Number(summary.count || 0);

  const average = count > 0 ? Number(summary.sum || 0) / count : 0;

  const featuredReviews = useMemo(() => {
    return reviews
      .filter(
        (review) =>
          String(review.comment || "").trim().length >= 12,
      )
      .sort((a, b) => {
        const ratingDifference =
          Number(b.rating || 0) - Number(a.rating || 0);

        if (ratingDifference !== 0) {
          return ratingDifference;
        }

        const aTime = toDateSafe(a.createdAt)?.getTime() || 0;
        const bTime = toDateSafe(b.createdAt)?.getTime() || 0;

        return bTime - aTime;
      })
      .slice(0, 5);
  }, [reviews]);

  const featuredReview =
    featuredReviews[featuredIndex] ||
    featuredReviews[0] ||
    null;

  const featuredReviewIds = useMemo(
    () => new Set(featuredReviews.map((review) => review.id)),
    [featuredReviews],
  );

  const regularReviews = useMemo(
    () =>
      reviews.filter(
        (review) => !featuredReviewIds.has(review.id),
      ),
    [reviews, featuredReviewIds],
  );

  useEffect(() => {
    if (featuredReviews.length === 0) {
      setFeaturedIndex(0);
      return undefined;
    }

    setFeaturedIndex((current) =>
      Math.min(current, featuredReviews.length - 1),
    );

    if (featuredReviews.length === 1) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      setFeaturedIndex(
        (current) =>
          (current + 1) % featuredReviews.length,
      );
    }, 7000);

    return () => window.clearInterval(timer);
  }, [featuredReviews.length]);

  const visibleReviews = useMemo(() => {
    if (expandedList) {
      return regularReviews;
    }

    return regularReviews.slice(0, INITIAL_VISIBLE_REVIEWS);
  }, [expandedList, regularReviews]);

  useEffect(() => {
    const element = sectionRef.current;

    if (!element) {
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSectionVisible(true);
          observer.disconnect();
        }
      },
      {
        threshold: 0.13,
      },
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, []);

  async function loadSummary() {
    const snapshot = await getDoc(summaryReference);

    if (!snapshot.exists()) {
      setSummary({
        count: 0,
        sum: 0,
        byStar: {
          1: 0,
          2: 0,
          3: 0,
          4: 0,
          5: 0,
        },
      });

      return;
    }

    setSummary(snapshot.data());
  }

  async function loadReviews({ reset = false } = {}) {
    if (reset) {
      setLoading(true);
    } else {
      setLoadingMore(true);
    }

    try {
      if (!reset && !lastDocument) {
        return;
      }

      const reviewsQuery = reset
        ? query(
            reviewsCollection,
            orderBy("createdAt", "desc"),
            limit(FEATURED_POOL_LIMIT),
          )
        : query(
            reviewsCollection,
            orderBy("createdAt", "desc"),
            startAfter(lastDocument),
            limit(PAGE_LIMIT),
          );

      const snapshot = await getDocs(reviewsQuery);

      const newReviews = snapshot.docs
        .map((documentSnapshot) => ({
          id: documentSnapshot.id,
          ...documentSnapshot.data(),
        }))
        .filter(isActiveReview);

      setReviews((currentReviews) => {
        if (reset) {
          return newReviews;
        }

        const existingIds = new Set(currentReviews.map((review) => review.id));

        const uniqueReviews = newReviews.filter(
          (review) => !existingIds.has(review.id),
        );

        return [...currentReviews, ...uniqueReviews];
      });

      setLastDocument(snapshot.docs.at(-1) || null);

      const requestedLimit = reset ? FEATURED_POOL_LIMIT : PAGE_LIMIT;

      setHasMore(snapshot.docs.length === requestedLimit);

      if (reset) {
        setExpandedList(false);
        setOpenReviewId(null);
      }
    } catch (error) {
      console.error("Failed to load reviews:", error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }

  useEffect(() => {
    async function loadRatingSection() {
      try {
        await Promise.all([
          loadSummary(),
          loadReviews({
            reset: true,
          }),
        ]);
      } catch (error) {
        console.error("Failed to load rating section:", error);

        setLoading(false);
      }
    }

    loadRatingSection();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function openReviewForm() {
    setFormOpen(true);
    setFormError("");
    setSuccessMessage("");

    window.setTimeout(() => {
      formRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }, 80);
  }

  function closeReviewForm() {
    if (submitting || verifyingPhone) {
      return;
    }

    setFormOpen(false);
    setVerifiedBooking(null);
    setRating(0);
    setCustomerName("");
    setPhone("");
    setComment("");
    setFormError("");
  }


  function getReviewErrorMessage(error) {
    const code = String(error?.message || "");

    if (code.includes("REVIEW_INVALID_PHONE")) {
      return "اكتب رقم هاتف صحيح.";
    }

    if (code.includes("REVIEW_INVALID_NAME")) {
      return "اكتب اسمك أولًا.";
    }

    if (code.includes("REVIEW_PHONE_BLOCKED")) {
      return "تعذر إرسال تقييم بهذا الرقم.";
    }

    if (code.includes("REVIEW_COOLDOWN_ACTIVE")) {
      return "بتقدر تضيف تقييم جديد بعد مرور 7 أيام على آخر تقييم.";
    }

    return "تعذر إكمال العملية الآن، حاول مرة ثانية.";
  }

  async function resolveReviewIdentity(inputPhone) {
    const normalizedPhone = toILPhoneE164(inputPhone);

    if (!normalizedPhone || !isILPhoneE164(normalizedPhone)) {
      throw new Error("REVIEW_INVALID_PHONE");
    }

    const [globalBlockedSnapshot, reviewBlockedSnapshot] =
      await Promise.all([
        getDoc(doc(db, "blockedPhones", normalizedPhone)),
        getDoc(
          doc(
            db,
            "barbers",
            BARBER_ID,
            "blockedPhones",
            normalizedPhone,
          ),
        ),
      ]);

    if (
      globalBlockedSnapshot.exists() ||
      reviewBlockedSnapshot.exists()
    ) {
      throw new Error("REVIEW_PHONE_BLOCKED");
    }

    const previousReviewsSnapshot = await getDocs(
      query(
        reviewsCollection,
        where("phoneKey", "==", normalizedPhone),
      ),
    );

    let latestReviewTime = 0;

    previousReviewsSnapshot.docs.forEach((reviewDocument) => {
      const reviewData = reviewDocument.data();
      const reviewDate = toDateSafe(reviewData.createdAt);
      const reviewTime = reviewDate?.getTime() || 0;

      if (reviewTime > latestReviewTime) {
        latestReviewTime = reviewTime;
      }
    });

    if (
      latestReviewTime &&
      Date.now() - latestReviewTime < REVIEW_COOLDOWN_MS
    ) {
      throw new Error("REVIEW_COOLDOWN_ACTIVE");
    }

    const reviewReference = doc(reviewsCollection);

    return {
      normalizedPhone,
      reviewReference,
    };
  }
  function validateForm() {
    const cleanName = customerName.trim();

    if (!verifiedBooking) {
      return "أكد رقم الهاتف أولًا.";
    }

    if (cleanName.length < 2) {
      return "اكتب اسمك أولًا.";
    }

    if (cleanName.length > 60) {
      return "الاسم طويل جدًا.";
    }

    if (!rating) {
      return "اختار عدد النجوم أولًا.";
    }

    if (comment.trim().length > 500) {
      return "التعليق طويل جدًا، الحد الأقصى 500 حرف.";
    }

    return "";
  }

  async function submitReview() {
    const validationError = validateForm();

    if (validationError) {
      setFormError(validationError);
      return;
    }

    setSubmitting(true);
    setFormError("");

    try {
      const {
        normalizedPhone,
        reviewReference,
      } = await resolveReviewIdentity(phone);

      const cleanCustomerName =
        customerName.trim().slice(0, 60) || "زبون";

      await runTransaction(db, async (transaction) => {
        const reviewSnapshot =
          await transaction.get(reviewReference);

        if (reviewSnapshot.exists()) {
          throw new Error("REVIEW_ALREADY_EXISTS");
        }

        const summarySnapshot =
          await transaction.get(summaryReference);

        const currentSummary = summarySnapshot.exists()
          ? summarySnapshot.data()
          : {
              count: 0,
              sum: 0,
              byStar: {},
            };

        transaction.set(reviewReference, {
          rating,
          comment: comment.trim(),
          customerName: cleanCustomerName,
          phoneKey: normalizedPhone,
          phonePrivate: true,
          bookingLinked: false,
          source: "public",
          status: "active",
          isNew: true,
          createdAt: serverTimestamp(),
        });

        transaction.set(
          summaryReference,
          {
            count: Number(currentSummary.count || 0) + 1,
            sum: Number(currentSummary.sum || 0) + rating,
            byStar: {
              ...(currentSummary.byStar || {}),
              [rating]:
                Number(
                  currentSummary.byStar?.[rating] || 0,
                ) + 1,
            },
            updatedAt: serverTimestamp(),
          },
          {
            merge: true,
          },
        );
      });

      setRating(0);
      setCustomerName("");
      setPhone("");
      setComment("");
      setVerifiedBooking(null);
      setFormOpen(false);

      setSuccessMessage("شكرًا، وصلنا تقييمك.");

      await Promise.all([
        loadSummary(),
        loadReviews({
          reset: true,
        }),
      ]);

      window.setTimeout(() => {
        setSuccessMessage("");
      }, 5000);
    } catch (error) {
      console.error("Failed to submit review:", error);

      const message = getReviewErrorMessage(error);


      setFormError(message);
    } finally {
      setSubmitting(false);
    }
  }
  async function showMoreReviews() {
    if (!expandedList) {
      setExpandedList(true);
      return;
    }

    if (hasMore) {
      await loadReviews();
    }
  }

  function showLessReviews() {
    setOpenReviewId(null);

    listTopRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });

    window.setTimeout(() => {
      setExpandedList(false);
    }, 180);
  }

  return (
    <section
      ref={sectionRef}
      id="ratings"
      dir="rtl"
      className="relative overflow-hidden bg-[var(--arfat-page)] text-[var(--arfat-text)] px-3 py-12 font-body sm:px-4 sm:py-16"
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -right-20 top-10 h-72 w-72 rounded-full bg-gold/10 blur-3xl" />

        <div className="absolute -left-24 bottom-12 h-64 w-64 rounded-full bg-primary/5 blur-3xl" />

        <div className="absolute right-[12%] top-24 h-2 w-2 rounded-full bg-gold/50" />

        <div className="absolute left-[18%] top-40 h-1.5 w-1.5 rounded-full bg-gold/40" />
      </div>

      <div
        className={`relative mx-auto max-w-5xl transition-all duration-700 ${
          sectionVisible
            ? "translate-y-0 opacity-100"
            : "translate-y-8 opacity-0"
        }`}
      >
        <div className="text-center">
          <SectionTitle
            icon={
              <div className="flex h-11 w-11 items-center justify-center rounded-[14px] border border-[var(--arfat-border)] bg-[var(--arfat-selected)] text-[var(--arfat-accent)] shadow-[0_5px_14px_rgba(128,94,22,0.09)]">
                <MessageSquare className="h-5 w-5 text-gold" />
              </div>
            }
          >
            تقييمات الزبائن
          </SectionTitle>

          <p className="mx-auto mt-2.5 max-w-2xl text-sm font-medium leading-7 text-[var(--arfat-muted)] sm:text-base">
            اطّلع على تقييمات وتجارب زبائن المحل وخذ فكرة أوضح عن التجربة قبل موعدك.
          </p>
        </div>

        <div className="mt-6 grid items-start gap-4 sm:mt-7 sm:gap-5 lg:grid-cols-[0.82fr_1.5fr]">
          <div className="h-fit rounded-[22px] border arfat-surface p-4 shadow-[0_14px_34px_rgba(40,32,20,0.07)] ring-0 sm:p-5">
            <div className="text-center">
              <div className="text-sm font-black text-[var(--arfat-muted)]">
                تقييم الزبائن
              </div>

              <div className="mt-1 flex items-end justify-center gap-2">
                <div className="text-5xl font-black tracking-[-0.04em] text-[var(--arfat-text)] sm:text-6xl">
                  {count ? average.toFixed(1) : "—"}
                </div>

                <div className="pb-1.5 text-base font-black text-[var(--arfat-muted)]">
                  / 5
                </div>
              </div>

              <div className="mt-2">
                <StarRow value={average} readonly size={23} />
              </div>

              <div className="mt-1.5 text-xs font-bold text-[var(--arfat-muted)] sm:text-sm">
                {count ? `بناءً على ${count} تقييم` : "لا يوجد تقييمات بعد"}
              </div>
            </div>

            <RatingBars byStar={summary.byStar} total={count} />
          </div>

          {loading ? (
            <div className="flex h-[230px] items-center justify-center rounded-[26px] border arfat-surface p-5 text-sm font-bold text-[var(--arfat-muted)] shadow-sm sm:h-[240px]">
              جارٍ تحميل تجربة الزبائن...
            </div>
          ) : featuredReview ? (
            <FeaturedReview
              review={featuredReview}
              index={featuredIndex}
              total={featuredReviews.length}
              onSelect={setFeaturedIndex}
            />
          ) : (
            <div className="flex h-[230px] flex-col items-center justify-center rounded-[26px] border border-dashed border-[var(--arfat-border)] bg-[var(--arfat-surface)] p-6 text-center shadow-sm sm:h-[240px]">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gold/10 text-xl text-gold">
                ★
              </div>

              <h3 className="mt-3 text-lg font-black text-[var(--arfat-text)]">
                لا توجد تجربة مكتوبة بعد
              </h3>

              <p className="mt-1 max-w-sm text-sm leading-6 text-[var(--arfat-muted)]">
                عندما يضيف أحد الزبائن تعليقًا على تجربته سيظهر هنا.
              </p>
            </div>
          )}
        </div>

        {successMessage && (
          <div className="mx-auto mt-6 flex max-w-2xl items-center justify-center gap-3 rounded-2xl border border-[var(--arfat-success-border)] bg-[var(--arfat-success-soft)] px-5 py-4 text-sm font-black text-[var(--arfat-success)] shadow-sm">
            <CheckCircle2 className="h-5 w-5 shrink-0" />

            {successMessage}
          </div>
        )}

        <div className="mt-10 flex flex-col gap-5 border-b border-[var(--arfat-divider)] pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="text-right">
<h3 className="mt-2 text-2xl font-black text-[var(--arfat-text)]">
              تجارب الزبائن
            </h3>

            <p className="mt-2 text-sm leading-6 text-[var(--arfat-muted)]">
              اقرأ أحدث التقييمات والتجارب وخذ فكرة أوضح قبل حجز موعدك.
            </p>
          </div>

          <button
            type="button"
            onClick={openReviewForm}
            className="group flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl arfat-color-primary px-6 py-3.5 font-black shadow-lg shadow-primary/15 transition duration-300 active:scale-[0.99] sm:w-auto md:hover:-translate-y-0.5 md:hover:bg-[var(--arfat-gold-fill)] md:hover:shadow-xl"
          >
            <MessageSquare className="h-5 w-5 text-gold transition group-hover:scale-110" />
            قيّم تجربتك
          </button>
        </div>

        {formOpen && (
          <div
            ref={formRef}
            className="mx-auto mt-6 max-w-xl rounded-[22px] border border-[var(--arfat-border)] bg-[var(--arfat-surface)] p-4 shadow-[0_16px_38px_rgba(35,30,20,0.08)] sm:p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 text-right">
                <h3 className="text-xl font-black text-[var(--arfat-text)]">
                  قيّم تجربتك
                </h3>

                <p className="mt-1 text-sm font-medium leading-6 text-[var(--arfat-muted)]">
                  التقييم مفتوح للجميع. اكتب اسمك ورقمك، اختار النجوم، وإذا بتحب أضف تعليق.
                </p>
              </div>

              <button
                type="button"
                onClick={closeReviewForm}
                disabled={submitting}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--arfat-muted)] transition hover:bg-[var(--arfat-soft)] hover:text-[var(--arfat-text)] disabled:opacity-50"
                aria-label="إغلاق نموذج التقييم"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 grid gap-4">
              <div>
                <label
                  htmlFor="review-name"
                  className="mb-2 block text-right text-sm font-black text-[var(--arfat-text)]"
                >
                  الاسم
                </label>

                <input
                  id="review-name"
                  type="text"
                  autoComplete="name"
                  value={customerName}
                  onChange={(event) => {
                    setCustomerName(event.target.value);
                    setFormError("");
                  }}
                  placeholder="اسمك"
                  maxLength={60}
                  className="min-h-[52px] w-full rounded-2xl border border-[var(--arfat-border)] arfat-input px-4 text-right text-base font-semibold outline-none transition focus:border-gold focus:bg-[var(--arfat-input)] focus:ring-2 focus:ring-gold/20"
                />
              </div>

              <div>
                <label
                  htmlFor="review-phone"
                  className="mb-2 block text-right text-sm font-black text-[var(--arfat-text)]"
                >
                  رقم الهاتف
                </label>

                <input
                  id="review-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  dir="ltr"
                  value={phone}
                  onChange={(event) => {
                    setPhone(event.target.value);
                    setVerifiedBooking(null);
                    setFormError("");
                  }}
                  placeholder="05XXXXXXXX"
                  className="min-h-[52px] w-full rounded-2xl border border-[var(--arfat-border)] arfat-input px-4 text-left text-base font-semibold outline-none transition focus:border-gold focus:bg-[var(--arfat-input)] focus:ring-2 focus:ring-gold/20"
                />

                <div className="mt-2.5 flex items-start gap-2 text-right text-xs font-medium leading-5 text-[var(--arfat-muted)]">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--arfat-success)]" />
                  <span>
                    رقم الهاتف لا يظهر للعامة؛ نستخدمه لمنع السبام وإدارة الحظر. يمكنك إضافة تقييم جديد بعد 7 أيام.
                  </span>
                </div>
              </div>

              <div className="rounded-[20px] border border-[var(--arfat-border)] bg-[var(--arfat-star-bg)] p-4 sm:p-5">
                <div className="text-center text-sm font-black text-[var(--arfat-text)]">
                  كيف كانت تجربتك؟
                </div>

                <div className="mt-3">
                  <StarRow
                    value={rating}
                    onChange={(value) => {
                      setRating(value);
                      setFormError("");
                    }}
                    size={38}
                  />
                </div>

                <div className="mt-2 text-center text-sm font-black text-[var(--arfat-muted)]">
                  {rating ? `${rating} من 5` : "اختار عدد النجوم"}
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="review-comment"
                    className="text-right text-sm font-black text-[var(--arfat-text)]"
                  >
                    تعليقك
                  </label>

                  <span className="text-xs font-medium text-[var(--arfat-muted)]">
                    اختياري
                  </span>
                </div>

                <textarea
                  id="review-comment"
                  value={comment}
                  onChange={(event) => {
                    setComment(event.target.value);
                    setFormError("");
                  }}
                  placeholder="احكيلنا عن تجربتك..."
                  maxLength={500}
                  className="min-h-[105px] w-full resize-y rounded-2xl border border-[var(--arfat-border)] arfat-input px-4 py-3.5 text-right leading-7 outline-none transition focus:border-gold focus:bg-[var(--arfat-input)] focus:ring-2 focus:ring-gold/20"
                />

                <div className="mt-1.5 flex items-center justify-between gap-3 text-xs font-medium text-[var(--arfat-muted)]">
                  <span className="text-right">
                    اسمك سيظهر بشكل مختصر حفاظًا على الخصوصية.
                  </span>

                  <span dir="ltr">{comment.length}/500</span>
                </div>
              </div>

              {formError && (
                <div
                  className="rounded-2xl border border-[var(--arfat-danger-border)] bg-[var(--arfat-danger-soft)] px-4 py-3 text-right text-sm font-bold leading-6 text-[var(--arfat-danger)]"
                  role="alert"
                >
                  {formError}
                </div>
              )}

              <button
                type="button"
                onClick={async () => {
                  if (!verifiedBooking) {
                    try {
                      setVerifyingPhone(true);
                      setFormError("");

                      const { normalizedPhone } =
                        await resolveReviewIdentity(phone);

                      setVerifiedBooking({
                        phoneKey: normalizedPhone,
                      });

                      await submitReview();
                    } catch (error) {
                      setVerifiedBooking(null);
                      setFormError(
                        getReviewErrorMessage(error),
                      );
                    } finally {
                      setVerifyingPhone(false);
                    }

                    return;
                  }

                  await submitReview();
                }}
                disabled={
                  submitting ||
                  verifyingPhone ||
                  !rating ||
                  customerName.trim().length < 2
                }
                className="flex min-h-[52px] w-full items-center justify-center rounded-2xl bg-[var(--arfat-gold-fill)] px-5 font-black text-[var(--arfat-on-gold)] shadow-md transition active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 md:hover:brightness-95"
              >
                {submitting || verifyingPhone
                  ? "جارٍ إرسال التقييم..."
                  : "إرسال التقييم"}
              </button>
            </div>
          </div>
        )}
        <div ref={listTopRef} className="scroll-mt-24" />

        {loading ? (
          <div className="mt-8 rounded-3xl border arfat-surface p-8 text-center text-sm font-bold text-[var(--arfat-muted)] shadow-sm">
            جارٍ تحميل التقييمات...
          </div>
        ) : visibleReviews.length === 0 && featuredReview ? (
          <div className="mt-8 rounded-3xl border border-dashed arfat-surface p-7 text-center text-sm font-medium text-[var(--arfat-muted)]">
            لا توجد تقييمات إضافية حاليًا.
          </div>
        ) : (
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {visibleReviews.map((review, index) => (
              <ReviewCard
                key={review.id}
                review={review}
                index={index}
                expanded={openReviewId === review.id}
                onToggle={() => {
                  setOpenReviewId((currentId) =>
                    currentId === review.id ? null : review.id,
                  );
                }}
              />
            ))}
          </div>
        )}

        {!loading && regularReviews.length > 0 && (
          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            {!expandedList && (
              <button
                type="button"
                onClick={showMoreReviews}
                className="group flex w-full items-center justify-center gap-3 rounded-2xl border-2 arfat-color-secondary px-7 py-3.5 font-black text-[var(--arfat-text)] shadow-sm transition duration-300 hover:-translate-y-0.5 hover:bg-[var(--arfat-soft)] hover:text-[var(--arfat-text)] hover:shadow-lg sm:w-auto"
              >
                عرض كل التقييمات
                <ArrowDown className="h-5 w-5 transition duration-300 group-hover:translate-y-1" />
              </button>
            )}

            {expandedList && hasMore && (
              <button
                type="button"
                onClick={showMoreReviews}
                disabled={loadingMore}
                className="group flex w-full items-center justify-center gap-3 rounded-2xl border-2 arfat-color-secondary px-7 py-3.5 font-black text-[var(--arfat-text)] shadow-sm transition duration-300 hover:-translate-y-0.5 hover:bg-[var(--arfat-soft)] hover:text-[var(--arfat-text)] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {loadingMore
                  ? "جارٍ تحميل التقييمات..."
                  : "تحميل تقييمات إضافية"}

                {!loadingMore && (
                  <ArrowDown className="h-5 w-5 transition duration-300 group-hover:translate-y-1" />
                )}
              </button>
            )}

            {expandedList && (
              <button
                type="button"
                onClick={showLessReviews}
                className="w-full rounded-2xl border border-[var(--arfat-border)] bg-[var(--arfat-surface)] px-6 py-3.5 font-black text-[var(--arfat-muted)] transition hover:bg-[var(--arfat-soft)] sm:w-auto"
              >
                عرض أقل
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
