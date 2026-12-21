import { signOut } from "firebase/auth";
import { auth as barberSessionAuth } from "../../firebase";
import StoryViewer from "../../components/stories/StoryViewer";
import { useStoryConnection } from "../../components/stories/useStoryConnection";
import StoryComposer from "../../components/stories/StoryComposer";
import BarberStoryButton from "./components/BarberStoryButton";
const storyPreview = import.meta.env.DEV && new URLSearchParams(window.location.search).get("storiesPreview") === "1";
import ThemeSelector from "../../components/layout/ThemeSelector";
// src/pages/barberPanel/BarberMobileApp.jsx

import { createElement, useCallback, useEffect, useRef, useState } from "react";

import {
  animate,
  motion,
  useDragControls,
  useMotionValue,
} from "framer-motion";

import { useLocation, useNavigate } from "react-router-dom";

import {
  FaBan,
  FaCalendarAlt,
  FaCalendarCheck,
  FaChartBar,
  FaClock,
  FaStar,
  FaBoxOpen,
  FaStore,
  FaEllipsisH,
  FaSignOutAlt,
} from "react-icons/fa";

import BarberPanel from "./BarberPanel";
import AdminBookings from "../AdminBookings";
import WeeklyHoursPage from "./WeeklyHoursPage";
import ReviewsManagerPage from "./reviews/ReviewsManagerPage";
import ProductsPreviewOnly from "./products/ProductsPreviewOnly";
import ProductsPage from "../products/ProductsPage";
import BlockedPhones from "../BlockedPhones";
import Dashboard from "../Dashboard";

import barberLogo from "../../assets/arfatblacklogo.png";

import "./BarberMobileApp.css";

const MotionDiv = motion.div;

const TABS = [
  {
    id: "manage",
    path: "/barber",
    shortLabel: "إدارة",
    fullLabel: "إدارة الساعات",
    icon: FaClock,
    component: BarberPanel,
    slideClassName: "barber-manage-slide",
  },
  {
    id: "bookings",
    path: "/barber/bookings",
    shortLabel: "حجوزات",
    fullLabel: "لوحة الحجوزات",
    icon: FaCalendarCheck,
    component: AdminBookings,
  },
  {
    id: "stats",
    path: "/barber/stats",
    shortLabel: "إحصائيات",
    fullLabel: "الإحصائيات",
    icon: FaChartBar,
    component: Dashboard,
  },
  {
    id: "reviews",
    path: "/barber/reviews",
    shortLabel: "تقييمات",
    fullLabel: "إدارة التقييمات",
    icon: FaStar,
    component: ReviewsManagerPage,
  },
  {
    id: "weekly-hours",
    path: "/barber/weekly-hours",
    shortLabel: "أسبوعي",
    fullLabel: "ساعات العمل الأسبوعية",
    icon: FaCalendarAlt,
    component: WeeklyHoursPage,
  },
  {
    id: "blocked",
    path: "/barber/blocked",
    shortLabel: "محظورون",
    fullLabel: "الأرقام المحظورة",
    icon: FaBan,
    component: BlockedPhones,
  },
  {
    id: "products",
    path: "/barber/products",
    shortLabel: "منتجات",
    fullLabel: "إدارة المنتجات",
    icon: FaBoxOpen,
    component: ProductsPreviewOnly,
  },
  {
    id: "customer-store",
    path: "/barber/customer-store",
    shortLabel: "المتجر",
    fullLabel: "متجر الزبائن",
    icon: FaStore,
    component: ProductsPage,
  },
];

const REVERSED_TABS = [...TABS].reverse();

const BLOCK_SWIPE_SELECTOR = [
  "[data-no-page-swipe]",
  "[data-horizontal-scroll]",
  ".overflow-x-auto",
  "input",
  "textarea",
  "select",
  "option",
  "button",
  "a",
  "[role='button']",
  "[contenteditable='true']",
].join(",");

const SPRING_TRANSITION = {
  type: "spring",
  stiffness: 340,
  damping: 42,
  mass: 0.82,
  restDelta: 0.5,
  restSpeed: 8,
};

function getTabIndexFromPath(pathname) {
  if (pathname === "/barber" || pathname === "/barber/") {
    return 0;
  }

  const index = TABS.findIndex(
    (tab) => tab.path !== "/barber" && pathname.startsWith(tab.path),
  );

  return index >= 0 ? index : 0;
}

function shouldBlockSwipe(target) {
  return (
    target instanceof Element && Boolean(target.closest(BLOCK_SWIPE_SELECTOR))
  );
}

function clampTabIndex(index) {
  return Math.max(0, Math.min(TABS.length - 1, index));
}

function getVisualIndex(tabIndex) {
  return TABS.length - 1 - tabIndex;
}

function getTargetX(tabIndex, width) {
  return -getVisualIndex(tabIndex) * width;
}

export default function BarberMobileApp() {
  const [storyComposerOpen, setStoryComposerOpen] = useState(false);
  const [ownerStoryViewerOpen, setOwnerStoryViewerOpen] = useState(false);
  const storyConnection = useStoryConnection();
  const previewStories = storyConnection.stories;
  const storyEnabled = storyConnection.enabled;

  useEffect(() => {
    if (!previewStories.length) {
      setOwnerStoryViewerOpen(false);
    }
  }, [previewStories.length]);
  const closeStoryComposer = useCallback(() => {
    setStoryComposerOpen(false);
  }, []);
  const previewStoryPublication = useCallback(async (photo) => {
    if (!storyEnabled || !(photo?.blob instanceof Blob)) {
      throw new Error("STORY_PUBLICATION_UNAVAILABLE");
    }
    return await storyConnection.publish(photo);
  }, [storyEnabled, storyConnection.publish]);

  const location = useLocation();
  const navigate = useNavigate();

  const initialIndex = getTabIndexFromPath(location.pathname);

  const [moreNavOpen, setMoreNavOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(initialIndex);

  const [containerWidth, setContainerWidth] = useState(() => window.innerWidth);

  const [isDragging, setIsDragging] = useState(false);

  const viewportRef = useRef(null);
  const activeIndexRef = useRef(initialIndex);

  const currentAnimationRef = useRef(null);

  const dragControls = useDragControls();

  const x = useMotionValue(0);

  const stopCurrentAnimation = useCallback(() => {
    if (currentAnimationRef.current) {
      currentAnimationRef.current.stop();
      currentAnimationRef.current = null;
    }

    x.stop();
  }, [x]);

  const animateToIndex = useCallback(
    (tabIndex, width = containerWidth, immediate = false) => {
      const targetX = getTargetX(tabIndex, width);

      stopCurrentAnimation();

      if (immediate) {
        x.jump(targetX);
        return;
      }

      currentAnimationRef.current = animate(x, targetX, SPRING_TRANSITION);
    },
    [containerWidth, stopCurrentAnimation, x],
  );

  const goToTab = useCallback(
    (nextIndex, { updateUrl = true, immediate = false } = {}) => {
      const safeIndex = clampTabIndex(nextIndex);

      activeIndexRef.current = safeIndex;

      setActiveIndex(safeIndex);
      setIsDragging(false);

      animateToIndex(safeIndex, containerWidth, immediate);

      if (updateUrl && location.pathname !== TABS[safeIndex].path) {
        navigate(TABS[safeIndex].path);
      }
    },
    [animateToIndex, containerWidth, location.pathname, navigate],
  );

  useEffect(() => {
    const pathIndex = getTabIndexFromPath(location.pathname);

    if (pathIndex === activeIndexRef.current) {
      return;
    }

    activeIndexRef.current = pathIndex;

    setActiveIndex(pathIndex);
    setIsDragging(false);

    animateToIndex(pathIndex, undefined, true);
  }, [animateToIndex, location.pathname]);

  useEffect(() => {
    const viewport = viewportRef.current;

    if (!viewport) {
      return undefined;
    }

    const updateWidth = () => {
      const measuredWidth = viewport.getBoundingClientRect().width;

      const nextWidth = measuredWidth || window.innerWidth;

      setContainerWidth(nextWidth);

      x.jump(getTargetX(activeIndexRef.current, nextWidth));
    };

    updateWidth();

    const resizeObserver = new ResizeObserver(updateWidth);

    resizeObserver.observe(viewport);

    window.addEventListener("orientationchange", updateWidth);

    return () => {
      resizeObserver.disconnect();

      window.removeEventListener("orientationchange", updateWidth);
    };
  }, [x]);

  useEffect(() => {
    return () => {
      stopCurrentAnimation();
    };
  }, [stopCurrentAnimation]);

  useEffect(() => {
    if (TABS[activeIndex]?.id !== "bookings") return;
    window.dispatchEvent(new Event("barber-bookings-refresh"));
  }, [activeIndex]);

  const handleBarberLogout = async () => {
    const confirmed = window.confirm("هل تريد تسجيل الخروج من لوحة الحلاق؟");

    if (!confirmed) {
      return;
    }

    try {
      await signOut(barberSessionAuth);
    } catch {
      window.alert("تعذر تسجيل الخروج، حاول مرة أخرى.");
      return;
    }

    try {
      localStorage.removeItem("barberUser");
    } catch {
      // Legacy cleanup only.
    }
    setMoreNavOpen(false);
    navigate("/login", { replace: true });
  };

  const handlePointerDown = (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) {
      return;
    }

    if (shouldBlockSwipe(event.target)) {
      return;
    }

    stopCurrentAnimation();

    dragControls.start(event);
  };

  const handleDragStart = () => {
    stopCurrentAnimation();
    setIsDragging(true);
  };

  const handleDragEnd = (event, info) => {
    event.stopPropagation();

    setIsDragging(false);

    const offsetX = info.offset.x;

    const velocityX = info.velocity.x;

    const distanceThreshold = Math.min(110, containerWidth * 0.2);

    const velocityThreshold = 520;

    const projectedOffset = offsetX + velocityX * 0.14;

    let nextIndex = activeIndexRef.current;

    const shouldMoveRight =
      projectedOffset > distanceThreshold || velocityX > velocityThreshold;

    const shouldMoveLeft =
      projectedOffset < -distanceThreshold || velocityX < -velocityThreshold;

    if (shouldMoveRight) {
      nextIndex += 1;
    } else if (shouldMoveLeft) {
      nextIndex -= 1;
    }

    nextIndex = clampTabIndex(nextIndex);

    goToTab(nextIndex);
  };

  const dragLeftConstraint = -(TABS.length - 1) * containerWidth;

  const dragRightConstraint = 0;

  return (
    <div className="barber-mobile-app" data-product-shell={["products","customer-store"].includes(TABS[activeIndex]?.id) ? "editorial" : undefined} dir="rtl">
      {storyEnabled && ownerStoryViewerOpen && previewStories.length > 0 && (
        <StoryViewer
          stories={previewStories}
          language="ar"
          onClose={() => setOwnerStoryViewerOpen(false)}
          loadImage={storyConnection.loadImage}
          allowVideo={storyConnection.allowVideo}
          loadVideo={storyConnection.loadVideo}
          onDelete={async id => {
            const story = previewStories.find(item => item.id === id);
            if (!story) {
              throw new Error("STORY_NOT_FOUND");
            }
            return storyConnection.remove(story);
          }}
          onHome={() => {
            setOwnerStoryViewerOpen(false);
            navigate("/");
          }}
          onAdd={() => {
            setOwnerStoryViewerOpen(false);
            setStoryComposerOpen(true);
          }}
        />
      )}
      {storyEnabled && storyComposerOpen && (
        <StoryComposer
          onClose={closeStoryComposer}
          onPublish={previewStoryPublication}
          allowVideo={storyConnection.allowVideo}
          onHome={() => {
            setStoryComposerOpen(false);
            navigate("/");
          }}
        />
      )}
      <header className="barber-app-header" data-no-page-swipe>
        <div
          className="barber-app-header-content"
          data-story-tools={
            storyEnabled &&
            ["products","customer-store"].includes(TABS[activeIndex]?.id)
              ? "with-theme"
              : undefined
          }
        >
          <button
            type="button"
            className="barber-app-home-button"
            onClick={() => navigate("/")}
            aria-label="العودة إلى الصفحة الرئيسية"
            title="الرئيسية"
            data-no-page-swipe
          >
            <span className="barber-app-logo-shell">
              <img
                src={barberLogo}
                alt="Arfat Barber"
                className="barber-app-logo"
                draggable="false"
              />
            </span>
          </button>

          <div className="barber-app-page-heading">
            <span className="barber-app-header-kicker">
              لوحة الحلاق
            </span>

            <h1 className="barber-app-header-title">
              {["products","customer-store"].includes(TABS[activeIndex]?.id) ? "المنتجات" : TABS[activeIndex]?.fullLabel}
            </h1>
          </div>

          <div className="barber-app-story-tools">
            {storyEnabled && (
              <BarberStoryButton
                stories={previewStories}
                loadImage={storyConnection.loadImage}
                onClick={() => {
                  if (previewStories.length) {
                    setOwnerStoryViewerOpen(true);
                  } else {
                    setStoryComposerOpen(true);
                  }
                }}
              />
            )}

            {["products","customer-store"].includes(TABS[activeIndex]?.id)
              ? <div className="flex h-11 w-11 items-center justify-center"><ThemeSelector /></div>
              : !storyEnabled
                ? <span className="barber-app-header-balance" aria-hidden="true" />
                : null}
          </div>
        </div>
      {["products","customer-store"].includes(TABS[activeIndex]?.id) && <div className="product-workspace-switch" role="group" aria-label="عرض المنتجات" data-no-page-swipe>{[["products","إدارة المنتجات",FaBoxOpen],["customer-store","متجر الزبائن",FaStore]].map(([id,label,Icon])=><button key={id} type="button" aria-pressed={TABS[activeIndex]?.id===id} onClick={()=>{setMoreNavOpen(false);goToTab(TABS.findIndex(tab=>tab.id===id),{immediate:true});}}><Icon aria-hidden="true"/><span>{label}</span></button>)}</div>}
      </header>
      <div
        ref={viewportRef}
        className={`barber-pages-viewport ${isDragging ? "is-dragging" : ""}`}
        onPointerDown={handlePointerDown}
      >
        <MotionDiv
          className="barber-pages-track"
          style={{ x }}
          drag="x"
          dragListener={false}
          dragControls={dragControls}
          dragConstraints={{
            left: dragLeftConstraint,
            right: dragRightConstraint,
          }}
          dragElastic={0.075}
          dragMomentum={false}
          dragDirectionLock
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          {REVERSED_TABS.map((tab) => {
            const originalIndex = TABS.findIndex((item) => item.id === tab.id);

            return (
              <section
                key={tab.id}
                className={`barber-page-slide ${activeIndex === originalIndex ? "is-active" : ""} ${tab.slideClassName || ""}`}
                aria-hidden={activeIndex !== originalIndex}
              >
                {createElement(tab.component, tab.id === "customer-store" ? { embeddedStore: true } : undefined)}
              </section>
            );
          })}
        </MotionDiv>
      </div>

      {moreNavOpen && (
        <button
          type="button"
          className="barber-nav-backdrop"
          aria-label="إغلاق قائمة المزيد"
          onClick={() => setMoreNavOpen(false)}
          data-no-page-swipe
        />
      )}

      {moreNavOpen && (
        <div
          className="barber-more-menu"
          role="menu"
          aria-label="المزيد من صفحات لوحة الحلاق"
          data-no-page-swipe
        >
          {[
            {
              id: "weekly-hours",
              label: "الساعات الأسبوعية",
              icon: FaCalendarAlt,
            },
            {
              id: "blocked",
              label: "المحظورون",
              icon: FaBan,
            },
            {
              id: "products",
              label: "إدارة المنتجات",
              icon: FaBoxOpen,
            },
            {
              id: "customer-store",
              label: "متجر الزبائن",
              icon: FaStore,
            },
          ].map((item) => {
            const tabIndex = TABS.findIndex(
              (tab) => tab.id === item.id,
            );

            const ItemIcon = item.icon;

            return (
              <button
                key={item.id}
                type="button"
                role="menuitem"
                className="barber-more-menu-item"
                onClick={() => {
                  setMoreNavOpen(false);
                  goToTab(tabIndex, { immediate: true });
                }}
                data-no-page-swipe
              >
                <span className="barber-more-menu-icon">
                  <ItemIcon />
                </span>

                <span>{item.label}</span>
              </button>
            );
          })}
          <div className="barber-more-menu-divider" />

          <button
            type="button"
            role="menuitem"
            className="barber-more-menu-item barber-more-menu-logout"
            onClick={handleBarberLogout}
            data-no-page-swipe
          >
            <span className="barber-more-menu-icon">
              <FaSignOutAlt />
            </span>

            <span>تسجيل الخروج</span>
          </button>
        </div>
      )}

      <nav
        className="barber-floating-nav"
        aria-label="التنقل في لوحة الحلاق"
        data-no-page-swipe
      >
        {[{ id: "manage", label: "الساعات", icon: FaClock }, { id: "bookings", label: "الحجوزات", icon: FaCalendarCheck }, { id: "stats", label: "الإحصائيات", icon: FaChartBar }, { id: "reviews", label: "التقييمات", icon: FaStar }].map((item) => {
          const tabIndex = TABS.findIndex(
            (tab) => tab.id === item.id,
          );

          const Icon = item.icon;
          const active = activeIndex === tabIndex;

          return (
            <button
              key={item.id}
              type="button"
              className={`barber-nav-item ${
                active ? "is-active" : ""
              }`}
              onClick={() => {
                setMoreNavOpen(false);
                goToTab(tabIndex, { immediate: true });
              }}
              aria-current={active ? "page" : undefined}
              aria-label={item.label}
              data-no-page-swipe
            >
              <span
                className="barber-nav-icon"
                aria-hidden="true"
              >
                <Icon />
              </span>

              <span className="barber-nav-label">
                {item.label}
              </span>
            </button>
          );
        })}

        <button
          type="button"
          className={`barber-nav-item ${
            moreNavOpen || ["weekly-hours", "blocked", "products", "customer-store"].includes(
              TABS[activeIndex]?.id,
            )
              ? "is-active"
              : ""
          }`}
          onClick={() =>
            setMoreNavOpen((current) => !current)
          }
          aria-expanded={moreNavOpen}
          aria-label="المزيد"
          data-no-page-swipe
        >
          <span
            className="barber-nav-icon"
            aria-hidden="true"
          >
            <FaEllipsisH />
          </span>

          <span className="barber-nav-label">
            المزيد
          </span>
        </button>
      </nav>
    </div>
  );
}















