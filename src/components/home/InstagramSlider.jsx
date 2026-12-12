import PortfolioImage from "./PortfolioImage";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Swiper, SwiperSlide } from "swiper/react";
import { Thumbs, Zoom } from "swiper/modules";

import AOS from "aos";
import "aos/dist/aos.css";

import "swiper/css";
import "swiper/css/thumbs";
import "swiper/css/zoom";


const images = [
  "/cuts/p1.jpg",
  "/cuts/p2.jpg",
  "/cuts/p3.jpg",
  "/cuts/p4.jpg",
  "/cuts/p5.jpg",
  "/cuts/p6.jpg",
  "/cuts/p8.jpg",
  "/cuts/p9.jpg",
  "/cuts/p10.jpg",
  "/cuts/p11.jpg",
  "/cuts/p12.jpg",
  "/cuts/p13.jpg",
  "/cuts/p14.jpg",
  "/cuts/p15.jpg",
  "/cuts/p16.jpg",
];

function CloseIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-6 w-6"
      aria-hidden="true"
    >
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

function InstagramSlider() {
  const { t, i18n } = useTranslation();

  const [thumbsSwiper, setThumbsSwiper] = useState(null);
  const [mainSwiper, setMainSwiper] = useState(null);
  const [viewerSwiper, setViewerSwiper] = useState(null);
  const viewerClosingRef = useRef(false);

  const [activeIndex, setActiveIndex] = useState(0);
  const [openedImage, setOpenedImage] = useState(null);

  // V17G_OPTIMIZED_ASSETS
  // V17F_NATIVE_GESTURE - V17F.2 DOM WRAPPER FIX
  const gestureRef = useRef(null);
  const gestureSurfaceRef = useRef(null);
  const gestureBlockedRef = useRef(false);

  const [dismissDrag, setDismissDrag] = useState(0);
  const [gestureDragging, setGestureDragging] = useState(false);

  const restoreViewerSwipe = () => {
    const gesture = gestureRef.current;

    if (
      gesture?.swiper &&
      !gesture.swiper.destroyed &&
      gesture.previousAllowTouchMove !== undefined
    ) {
      gesture.swiper.allowTouchMove =
        gesture.previousAllowTouchMove;
    }
  };

  const resetDismissGesture = () => {
    restoreViewerSwipe();
    gestureRef.current = null;
    setGestureDragging(false);
    setDismissDrag(0);
  };

  const isViewerZoomed = () => {
    return Number(viewerSwiper?.zoom?.scale || 1) > 1.015;
  };

  const handleDismissTouchStart = (event) => {
    if (viewerClosingRef.current) return;

    if (
      event.touches.length !== 1 ||
      isViewerZoomed()
    ) {
      gestureBlockedRef.current = true;
      resetDismissGesture();
      return;
    }

    if (gestureBlockedRef.current) return;

    if (event.target.closest(
      "button, a, input, [data-swiper-no-swiping]"
    )) {
      return;
    }

    const touch = event.touches[0];

    gestureRef.current = {
      x: touch.clientX,
      y: touch.clientY,
      time: performance.now(),
      lastY: touch.clientY,
      lastTime: performance.now(),
      velocity: 0,
      axis: null,
      swiper: viewerSwiper,
      previousAllowTouchMove:
        viewerSwiper?.allowTouchMove,
    };
  };

  const handleDismissTouchMove = (event) => {
    const gesture = gestureRef.current;

    if (
      event.touches.length !== 1 ||
      isViewerZoomed()
    ) {
      gestureBlockedRef.current = true;
      resetDismissGesture();
      return;
    }

    if (!gesture || gestureBlockedRef.current) return;

    const touch = event.touches[0];

    const dx = touch.clientX - gesture.x;
    const dy = touch.clientY - gesture.y;

    if (!gesture.axis) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 12) {
        return;
      }

      if (dy > 0 && dy > Math.abs(dx) * 1.25) {
        gesture.axis = "dismiss";

        if (gesture.swiper && !gesture.swiper.destroyed) {
          gesture.swiper.allowTouchMove = false;
        }

        setGestureDragging(true);
      } else {
        gesture.axis = "other";
        return;
      }
    }

    if (gesture.axis !== "dismiss") return;

    const now = performance.now();
    const elapsed = now - gesture.lastTime;

    if (elapsed > 0) {
      gesture.velocity =
        (touch.clientY - gesture.lastY) / elapsed;
    }

    gesture.lastY = touch.clientY;
    gesture.lastTime = now;

    setDismissDrag(Math.max(
      0,
      Math.min(dy, window.innerHeight * 0.7)
    ));
  };

  const handleDismissTouchEnd = (event) => {
    if (event.touches.length > 0) return;

    const gesture = gestureRef.current;
    const blocked = gestureBlockedRef.current;

    gestureBlockedRef.current = false;

    if (
      !gesture ||
      blocked ||
      gesture.axis !== "dismiss" ||
      isViewerZoomed()
    ) {
      resetDismissGesture();
      return;
    }

    const touch = event.changedTouches[0];
    const distance = touch
      ? Math.max(0, touch.clientY - gesture.y)
      : 0;

    const threshold = Math.min(
      150,
      Math.max(85, window.innerHeight * 0.15)
    );

    const recentVelocity =
      performance.now() - gesture.lastTime < 100
        ? gesture.velocity
        : 0;

    const shouldDismiss =
      distance >= threshold ||
      (distance >= 65 && recentVelocity > 0.85);

    resetDismissGesture();

    if (shouldDismiss) {
      closeFullscreen();
    }
  };

  const handleDismissTouchCancel = () => {
    gestureBlockedRef.current = false;
    resetDismissGesture();
  };

  useEffect(() => {
    if (openedImage === null) {
      restoreViewerSwipe();
      gestureRef.current = null;
      gestureBlockedRef.current = false;
      setDismissDrag(0);
      setGestureDragging(false);
    }
  }, [openedImage]);


  // V17D_GALLERY_BALANCE
  const portfolioSectionRef = useRef(null);

  // V17G2_SMART_PRELOAD
  useEffect(() => {
    const section = portfolioSectionRef.current;
    if (!section) return;

    const connection =
      navigator.connection ||
      navigator.mozConnection ||
      navigator.webkitConnection;

    if (
      connection?.saveData ||
      ["slow-2g", "2g"].includes(connection?.effectiveType)
    ) {
      return;
    }

    let observer;
    let cancelled = false;
    let timer;
    const pending = [];

    const preload = () => {
      if (cancelled || timer) return;

      timer = window.setTimeout(() => {
        if (cancelled) return;

        const index = openedImage ?? activeIndex;
        const total = images.length;

        const neighbors = [
          (index + 1) % total,
          (index - 1 + total) % total,
        ];

        neighbors.forEach((position) => {
          const image = new Image();
          image.decoding = "async";
          image.fetchPriority = "low";
          image.src = images[position].replace(
            "/cuts/",
            "/cuts/optimized/gallery/"
          );

          pending.push(image);
        });
      }, 180);
    };

    if (
      openedImage !== null ||
      typeof IntersectionObserver === "undefined"
    ) {
      preload();
    } else {
      observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            preload();
            observer.disconnect();
          }
        },
        { rootMargin: "180px" }
      );

      observer.observe(section);
    }

    return () => {
      cancelled = true;
      observer?.disconnect();
      window.clearTimeout(timer);
      pending.length = 0;
    };
  }, [activeIndex, openedImage]);


  useEffect(() => {
    const section = portfolioSectionRef.current;
    if (!section) return;

    const media = window.matchMedia("(max-width: 767px)");
    let frame = 0;

    const update = () => {
      frame = 0;

      const slider = section.querySelector(
        ".arfat-portfolio-slider"
      );

      const pagination = section.querySelector(
        ".arfat-portfolio-pagination"
      );

      if (!slider) return;

      const imageRect = slider.getBoundingClientRect();
      const progressRect =
        pagination?.getBoundingClientRect();

      const viewportHeight = window.innerHeight;

      const controlsTop = viewportHeight - 144;
      const controlsBottom = viewportHeight;

      const overlaps =
        imageRect.top < controlsBottom &&
        (progressRect?.bottom ?? imageRect.bottom) >
          controlsTop;

      document.documentElement.toggleAttribute(
        "data-arfat-gallery-active",
        media.matches && overlaps
      );
    };

    const schedule = () => {
      if (!frame) {
        frame = requestAnimationFrame(update);
      }
    };

    window.addEventListener("scroll", schedule, {
      passive: true
    });

    window.addEventListener("resize", schedule);

    const observer = typeof ResizeObserver !== "undefined"
      ? new ResizeObserver(schedule)
      : null;

    observer?.observe(section);

    schedule();

    return () => {
      if (frame) cancelAnimationFrame(frame);

      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);

      observer?.disconnect();

      document.documentElement.removeAttribute(
        "data-arfat-gallery-active"
      );
    };
  }, []);


  // V16B: synchronize gallery without remounting.
  const galleryLanguage = (
    i18n.resolvedLanguage || i18n.language || "ar"
  ).toLowerCase().split("-")[0];

  const galleryDirection =
    galleryLanguage === "en" ? "ltr" : "rtl";

  useLayoutEffect(() => {
    const syncSwiper = (swiper, preserveIndex = true) => {
      if (!swiper || swiper.destroyed || !swiper.el) return;

      const previousIndex = swiper.realIndex;
      const currentDirection = swiper.rtl ? "rtl" : "ltr";

      if (currentDirection !== galleryDirection) {
        swiper.changeLanguageDirection(galleryDirection);
      }

      if (swiper.el.clientWidth === 0) return;

      swiper.update();

      if (
        preserveIndex &&
        Number.isInteger(previousIndex) &&
        swiper.realIndex !== previousIndex
      ) {
        if (swiper.params.loop) {
          swiper.slideToLoop(previousIndex, 0, false);
        } else {
          swiper.slideTo(previousIndex, 0, false);
        }
      }
    };

    syncSwiper(thumbsSwiper, false);
    syncSwiper(mainSwiper);
    syncSwiper(viewerSwiper);

    AOS.refresh();
  }, [
    galleryLanguage,
    galleryDirection,
    thumbsSwiper,
    mainSwiper,
    viewerSwiper,
  ]);


  useEffect(() => {
    if (openedImage !== null) {
      viewerClosingRef.current = false;
    }
  }, [openedImage]);


  useEffect(() => {
    AOS.init({
      duration: 900,
      once: true,
    });
  }, []);

  useEffect(() => {
    if (openedImage === null) {
      document.body.style.overflow = "";
      return undefined;
    }

    document.body.style.overflow = "hidden";




    return () => {
      document.body.style.overflow = "";

    };
  }, [openedImage]);

  useEffect(() => {
    if (openedImage === null || !viewerSwiper) {
      return undefined;
    }

    const handleViewerKeys = (event) => {
      if (event.key === "ArrowLeft") {
        viewerSwiper.slidePrev();
      }

      if (event.key === "ArrowRight") {
        viewerSwiper.slideNext();
      }
    };

    window.addEventListener("keydown", handleViewerKeys);

    return () => {
      window.removeEventListener("keydown", handleViewerKeys);
    };
  }, [openedImage, viewerSwiper]);

  // Original images are upgraded on demand by PortfolioImage.

  const handleMainSlideChange = (swiper) => {
    setActiveIndex(swiper.realIndex);
  };

  const handleThumbnailClick = (index) => {
    mainSwiper?.slideToLoop(index);
  };

  const closeFullscreen = () => {
    if (viewerClosingRef.current) {
      return;
    }

    viewerClosingRef.current = true;
    const lastViewedIndex = openedImage;

    // Close immediately. Do not call viewer methods while unmounting.
    setOpenedImage(null);
    setViewerSwiper(null);

    if (lastViewedIndex !== null) {
      requestAnimationFrame(() => {
        try {
          mainSwiper?.slideToLoop(lastViewedIndex, 0);
        } catch (error) {
          console.warn("Gallery position sync skipped:", error);
        }
      });
    }
  };

  const validThumbsSwiper =
    thumbsSwiper && !thumbsSwiper.destroyed ? thumbsSwiper : null;

  // V17H2_ACCESSIBILITY
  const viewerDialogRef = useRef(null);
  const closeActionRef = useRef(null);
  const returnFocusRef = useRef(false);
  const viewerIsOpen = openedImage !== null;
  // V17H4_HISTORY
  const viewerHistoryRef = useRef(null);

  useLayoutEffect(() => {
    if (!viewerIsOpen) return;

    const history = window.history;
    const marker = "__arfatGalleryViewer";

    const token =
      Date.now().toString(36) +
      Math.random().toString(36).slice(2);

    const session = {
      token,
      marker,
      url: window.location.href,
      popped: false,
      added: false,
    };

    viewerHistoryRef.current = session;

    const previousState = history.state;

    try {
      history.pushState(
        {
          ...(previousState || {}),
          [marker]: token,
        },
        "",
        session.url
      );

      session.added = true;
    } catch {
      session.added = false;
    }

    const onPopState = () => {
      if (
        !session.added ||
        viewerHistoryRef.current !== session
      ) {
        return;
      }

      if (history.state?.[marker] === token) {
        return;
      }

      session.popped = true;

      if (window.location.href === session.url) {
        closeActionRef.current?.();
      }
    };

    window.addEventListener(
      "popstate",
      onPopState
    );

    return () => {
      window.removeEventListener(
        "popstate",
        onPopState
      );
    };
  }, [viewerIsOpen]);

  useLayoutEffect(() => {
    if (viewerIsOpen) return;

    const session = viewerHistoryRef.current;

    if (!session) return;

    viewerHistoryRef.current = null;

    if (
      session.added &&
      !session.popped &&
      window.location.href === session.url &&
      window.history.state?.[session.marker] === session.token
    ) {
      window.history.back();
    }
  }, [viewerIsOpen]);


  useLayoutEffect(() => {
    closeActionRef.current = closeFullscreen;
  });

  useEffect(() => {
    if (!viewerIsOpen) return;

    returnFocusRef.current = true;

    const dialog = viewerDialogRef.current;

    if (!dialog) return;

    const getFocusable = () =>
      Array.from(dialog.querySelectorAll(
        'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )).filter((element) =>
        element.getClientRects().length > 0 &&
        getComputedStyle(element).visibility !== "hidden"
      );

    const initialFrame = requestAnimationFrame(() => {
      const closeButton = dialog.querySelector(
        'button[class*="z-[10000]"]'
      );

      (closeButton || dialog).focus({
        preventScroll: true,
      });
    });

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        closeActionRef.current?.();
        return;
      }

      if (event.key !== "Tab") return;

      const items = getFocusable();

      if (!items.length) {
        event.preventDefault();
        dialog.focus({ preventScroll: true });
        return;
      }

      const first = items[0];
      const last = items[items.length - 1];
      const current = document.activeElement;

      if (!dialog.contains(current)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus({
          preventScroll: true,
        });
      } else if (event.shiftKey && current === first) {
        event.preventDefault();
        last.focus({ preventScroll: true });
      } else if (!event.shiftKey && current === last) {
        event.preventDefault();
        first.focus({ preventScroll: true });
      }
    };

    document.addEventListener(
      "keydown", onKeyDown, true
    );

    return () => {
      cancelAnimationFrame(initialFrame);

      document.removeEventListener(
        "keydown", onKeyDown, true
      );
    };
  }, [viewerIsOpen]);

  useLayoutEffect(() => {
    if (viewerIsOpen || !returnFocusRef.current) return;

    const restore = () => {
      const section = portfolioSectionRef.current;

      const button = section?.querySelector(
        ".arfat-portfolio-slider .swiper-slide-active button"
      );

      button?.focus({ preventScroll: true });
    };

    restore();

    const firstFrame = requestAnimationFrame(restore);

    const secondFrame = window.setTimeout(() => {
      restore();
      returnFocusRef.current = false;
    }, 120);

    return () => {
      cancelAnimationFrame(firstFrame);
      window.clearTimeout(secondFrame);
    };
  }, [viewerIsOpen]);

  return (
    <>
      <section ref={portfolioSectionRef} className="arfat-portfolio relative overflow-hidden bg-[var(--arfat-page)] text-[var(--arfat-text)] px-3 py-10 text-center sm:px-5 md:px-10 md:py-16">


        <div
          className="relative isolate mx-auto max-w-5xl px-0 py-2 sm:px-2 md:px-5 md:py-4"
          data-aos="fade-up"
        >
          <div className="relative z-10 mx-auto mb-5 max-w-2xl px-2 md:mb-7">
            <span className="arfat-portfolio-signature" aria-hidden="true" dir="ltr">ARFAT PORTFOLIO</span>

            <h2 className="arfat-portfolio-heading font-heading text-[1.8rem] font-bold leading-tight text-[var(--arfat-text)] sm:text-3xl md:text-[2.15rem]">
              <span className="relative inline-block">
                {t("slider_title") || "????? ?? ???????"}


              </span>
            </h2>

            <div
              className="mt-3 flex items-center justify-center md:hidden"
              aria-hidden="true"
            >
              <div className="inline-flex items-center gap-2 px-1">
                <svg
                  viewBox="0 0 32 16"
                  fill="none"
                  className="h-4 w-8 text-[var(--arfat-muted)]"
                >
                  <path
                    d="M2 8h28M6 4 2 8l4 4M26 4l4 4-4 4"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>


              </div>
            </div>
          </div>

          <div className="relative mx-auto max-w-4xl overflow-hidden rounded-[20px] md:rounded-[26px]">




            <Swiper
              modules={[Thumbs]}
              onSwiper={setMainSwiper}
              onSlideChange={handleMainSlideChange}
              thumbs={{
                swiper: validThumbsSwiper,
              }}
              loop
              speed={480}
              grabCursor
              resistanceRatio={0.82}
              threshold={5}
              touchRatio={1}
              followFinger
              longSwipesRatio={0.22}
              longSwipesMs={220}
              watchSlidesProgress
              spaceBetween={10}
              slidesPerView={1}
              centeredSlides
              breakpoints={{
                640: {
                  slidesPerView: 1,
                  centeredSlides: false,
                  spaceBetween: 0,
                },
              }}
              className="arfat-portfolio-slider"
            >
              {images.map((image, index) => (
                <SwiperSlide key={image}>
                  <button
                    type="button"
                    onClick={() => setOpenedImage(index)}
                    className="group relative block w-full cursor-zoom-in overflow-hidden rounded-[18px] bg-[var(--arfat-night)] text-left outline-none transition duration-200 active:scale-[0.995] focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-gold/40 md:rounded-[24px]"
                    aria-label={`${t("open_image") || "فتح الصورة"} ${
                      index + 1
                    }`}
                  >
                    <div className="relative isolate flex aspect-[4/5] w-full items-center justify-center overflow-hidden bg-[var(--arfat-night)] sm:aspect-[16/11] md:aspect-[16/10]">
                      <img
                        src={image.replace("/cuts/", "/cuts/optimized/thumb/")}
                        alt=""
                        aria-hidden="true"
                        className="absolute inset-0 h-full w-full scale-110 object-cover opacity-35 blur-2xl saturate-75"
                        loading="lazy"
                        draggable="false"
                      />

                      <div
                        className="absolute inset-0 z-[1] bg-gradient-to-b from-black/5 via-transparent to-black/25"
                        aria-hidden="true"
                      />

                      <PortfolioImage
                        fallbackSrc={image}
                        active={index === activeIndex}
                        fetchPriority={index === activeIndex ? "high" : "low"}
                        src={image.replace("/cuts/", "/cuts/optimized/gallery/")}
                        alt={`${t("slider_title")} ${index + 1}`}
                        className="relative z-[2] h-full w-full object-contain"
                        loading={index === activeIndex ? "eager" : "lazy"}
                        draggable="false"
                      />

                      <span className="arfat-portfolio-expand" aria-hidden="true">
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <path d="M8 3H3v5M16 3h5v5M21 16v5h-5M3 16v5h5"/>
  </svg>
</span>
                    </div>
                  </button>
                </SwiperSlide>
              ))}
            </Swiper>

            <div className="arfat-portfolio-pagination mt-3 flex items-center gap-3 px-2 md:mt-4">
              <div className="h-1 flex-1 overflow-hidden rounded-full bg-[var(--arfat-track)]">
                <div
                  className="h-full rounded-full bg-[var(--arfat-gold-fill)] transition-[width] duration-300 ease-out"
                  style={{
                    width: `${((activeIndex + 1) / images.length) * 100}%`,
                  }}
                />
              </div>

              <span dir="ltr" className="arfat-portfolio-counter text-center text-sm font-semibold tabular-nums text-[var(--arfat-muted)]">
                {activeIndex + 1} / {images.length}
              </span>
            </div>

            <div className="mt-4 md:mt-5">
              <Swiper
                modules={[Thumbs]}
                onSwiper={setThumbsSwiper}
                watchSlidesProgress
                freeMode
                grabCursor
                resistanceRatio={0.65}
                spaceBetween={10}
                slidesPerView={3.35}
                breakpoints={{
                  480: {
                    slidesPerView: 4.2,
                    spaceBetween: 10,
                  },
                  640: {
                    slidesPerView: 5.2,
                    spaceBetween: 12,
                  },
                  900: {
                    slidesPerView: 6.4,
                    spaceBetween: 12,
                  },
                }}
                className="hidden select-none sm:block"
              >
                {images.map((image, index) => {
                  const isActive = activeIndex === index;

                  return (
                    <SwiperSlide key={`thumbnail-${image}`}>
                      <button
                        type="button"
                        onClick={() => handleThumbnailClick(index)}
                        className={`relative block aspect-square w-full overflow-hidden rounded-[15px] border-[3px] bg-[var(--arfat-soft)] outline-none transition-all duration-300 focus-visible:ring-4 focus-visible:ring-gold/30 ${
                          isActive
                            ? "scale-[0.98] border-gold opacity-100 shadow-[0_8px_22px_rgba(179,135,39,0.24)]"
                            : "border-transparent opacity-55 hover:opacity-85"
                        }`}
                        aria-label={`${t("show_image") || "عرض الصورة"} ${
                          index + 1
                        }`}
                        aria-current={isActive ? "true" : undefined}
                      >
                        <img
                          src={image.replace("/cuts/", "/cuts/optimized/thumb/")}
                          alt=""
                          className="h-full w-full object-contain"
                          loading="lazy"
                          draggable="false"
                        />

                        {isActive && (
                          <span
                            className="pointer-events-none absolute inset-0 rounded-[12px] ring-1 ring-inset ring-white/70"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    </SwiperSlide>
                  );
                })}
              </Swiper>
            </div>
          </div>
        </div>
      </section>

      {openedImage !== null && (
        <div
          className="arfat-native-viewer fixed inset-0 z-[9999] overflow-hidden"
          ref={viewerDialogRef}
          tabIndex={-1}
          style={{
            backgroundColor: `rgba(8, 8, 8, ${Math.max(
              0.25,
              0.98 - dismissDrag / 500
            )})`,
          }}
          role="dialog"
          aria-modal="true"
          aria-label={t("image_preview") || "??? ????? ?????? ??????"}
        >
          <div
            className="pointer-events-none absolute inset-0 z-20 bg-[radial-gradient(circle_at_50%_45%,rgba(255,255,255,0.04),transparent_55%)]"
            aria-hidden="true"
          />

          <div
            className="pointer-events-none absolute left-1/2 top-4 z-40 hidden -translate-x-1/2 sm:block sm:top-6"
            style={{
              top: "max(1rem, env(safe-area-inset-top))",
            }}
          >
            <div dir="ltr" className="rounded-full border border-white/15 bg-black/45 px-3.5 py-1.5 text-xs font-bold tabular-nums text-white shadow-lg backdrop-blur-xl">
              {openedImage + 1} / {images.length}
            </div>
          </div>

          <button
            type="button"
            data-swiper-no-swiping
            onPointerDown={(event) => {
              event.stopPropagation();
            }}
            onPointerUp={(event) => {
              event.preventDefault();
              event.stopPropagation();
              closeFullscreen();
            }}
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
              closeFullscreen();
            }}
            className="swiper-no-swiping pointer-events-auto absolute z-[10000] flex h-12 w-12 touch-manipulation items-center justify-center rounded-full border border-white/20 bg-[#171717]/95 text-white transition duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            style={{
              top: "max(0.75rem, env(safe-area-inset-top))",
              right: "max(0.75rem, env(safe-area-inset-right))",
              pointerEvents: "auto",
            }}
            aria-label={t("close") || "Close"}
          >
            <CloseIcon />
          </button>

          <div
            className="arfat-native-gesture-surface h-[100svh] w-full select-none"
            ref={gestureSurfaceRef}
            onTouchStartCapture={handleDismissTouchStart}
            onTouchMoveCapture={handleDismissTouchMove}
            onTouchEndCapture={handleDismissTouchEnd}
            onTouchCancelCapture={handleDismissTouchCancel}
            style={{
              transform: `translate3d(0, ${dismissDrag}px, 0)`,
              transition: gestureDragging ? "none" : undefined,
              touchAction: "none",
            }}
          >
            <Swiper
            modules={[Zoom]}
            onSwiper={setViewerSwiper}
            initialSlide={openedImage}
            onSlideChange={(swiper) => {
              if (!viewerClosingRef.current) {
                setOpenedImage(swiper.realIndex);
              }
            }}
            loop
            zoom={{
              maxRatio: 3,
              minRatio: 1,
              toggle: true,
            }}
            speed={420}
            threshold={5}
            resistanceRatio={0.85}
            longSwipesRatio={0.2}
            longSwipesMs={220}
            grabCursor
            noSwiping
            noSwipingSelector="button, [data-swiper-no-swiping]"
            touchStartPreventDefault={false}
            className="h-full w-full select-none"
          >
            {images.map((image, index) => (
              <SwiperSlide
                key={`fullscreen-${image}`}
                className="!flex h-full items-center justify-center"
              >
                <div
                  className="flex h-full w-full items-center justify-center px-2 pb-24 pt-20 sm:px-20 sm:pb-14 sm:pt-14"
                >
                  <div className="swiper-zoom-container !flex h-full w-full !items-center !justify-center">
                    <PortfolioImage
                        fallbackSrc={image}
                        upgradeSrc={image}
                        active={index === openedImage}
                        fetchPriority={index === openedImage ? "high" : "low"}
                      src={image.replace("/cuts/", "/cuts/optimized/gallery/")}
                      alt={`${t("slider_title")} ${index + 1}`}
                      className="max-h-[78svh] max-w-full rounded-[14px] object-contain shadow-[0_24px_80px_rgba(0,0,0,0.45)] sm:max-h-[88vh] sm:rounded-[22px]"
                      loading={index === openedImage ? "eager" : "lazy"}
                      draggable="false"
                    />
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
          </div>

          <button
            type="button"
            onClick={() => viewerSwiper?.slidePrev()}
            className="absolute left-5 top-1/2 z-40 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/40 text-white shadow-xl backdrop-blur-xl transition hover:scale-105 hover:bg-white hover:text-black active:scale-95 sm:flex"
            aria-label={t("previous_image") || "?????? ???????"}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-6 w-6"
              aria-hidden="true"
            >
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>

          <button
            type="button"
            onClick={() => viewerSwiper?.slideNext()}
            className="absolute right-5 top-1/2 z-40 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/40 text-white shadow-xl backdrop-blur-xl transition hover:scale-105 hover:bg-white hover:text-black active:scale-95 sm:flex"
            aria-label={t("next_image") || "?????? ???????"}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-6 w-6"
              aria-hidden="true"
            >
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>

          <div className="pointer-events-none absolute bottom-7 left-1/2 z-40 hidden w-28 -translate-x-1/2 sm:block">
            <div className="h-1 overflow-hidden rounded-full bg-white/20 backdrop-blur">
              <div
                className="h-full rounded-full bg-white transition-[width] duration-300 ease-out"
                style={{
                  width: `${((openedImage + 1) / images.length) * 100}%`,
                }}
              />
            </div>
          </div>

          {/* V17E_MINIMAL_NATIVE */}
          <div
            className="absolute inset-x-0 bottom-0 z-[90] px-3 sm:hidden"
            style={{
              paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))",
            }}
          >
            <div
              dir="ltr"
              className="mx-auto grid max-w-sm grid-cols-[48px_minmax(0,1fr)_48px] items-center gap-3"
            >
              <button
                type="button"
                data-swiper-no-swiping
                onPointerDown={(event) => event.stopPropagation()}
                onTouchStart={(event) => event.stopPropagation()}
                onClick={(event) => {
                  event.stopPropagation();
                  if (!viewerSwiper || viewerSwiper.destroyed) return;

                  if (galleryDirection === "rtl") {
                    viewerSwiper.slideNext();
                  } else {
                    viewerSwiper.slidePrev();
                  }
                }}
                className="swiper-no-swiping grid h-12 w-12 touch-manipulation place-items-center rounded-full border border-white/15 bg-[#1b1b1b] text-white transition active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                aria-label={
                  galleryDirection === "rtl"
                    ? t("next_image") || "Next image"
                    : t("previous_image") || "Previous image"
                }
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5"
                  aria-hidden="true"
                >
                  <path d="m15 18-6-6 6-6" />
                </svg>
              </button>

              <div
                dir="ltr"
                className="flex min-h-[54px] min-w-0 flex-col items-center justify-center gap-2 rounded-full border border-white/10 bg-[#171717] px-4 py-2"
              >
                <span className="whitespace-nowrap text-sm font-medium tabular-nums text-[#eee8dd]">
                  {String(openedImage + 1).padStart(2, "0")} / {images.length}
                </span>

                <div
                  role="progressbar"
                  aria-label={t("slider_title")}
                  aria-valuemin={1}
                  aria-valuemax={images.length}
                  aria-valuenow={openedImage + 1}
                  className="h-[3px] w-full max-w-[120px] overflow-hidden rounded-full bg-white/20"
                >
                  <div
                    className="h-full rounded-full bg-[#D4B583] transition-[width] duration-200 motion-reduce:transition-none"
                    style={{
                      width: `${((openedImage + 1) / images.length) * 100}%`,
                    }}
                  />
                </div>
              </div>

              <button
                type="button"
                data-swiper-no-swiping
                onPointerDown={(event) => event.stopPropagation()}
                onTouchStart={(event) => event.stopPropagation()}
                onClick={(event) => {
                  event.stopPropagation();
                  if (!viewerSwiper || viewerSwiper.destroyed) return;

                  if (galleryDirection === "rtl") {
                    viewerSwiper.slidePrev();
                  } else {
                    viewerSwiper.slideNext();
                  }
                }}
                className="swiper-no-swiping grid h-12 w-12 touch-manipulation place-items-center rounded-full border border-white/15 bg-[#1b1b1b] text-white transition active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                aria-label={
                  galleryDirection === "rtl"
                    ? t("previous_image") || "Previous image"
                    : t("next_image") || "Next image"
                }
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5"
                  aria-hidden="true"
                >
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}

    </>
  );
}

export default InstagramSlider;
