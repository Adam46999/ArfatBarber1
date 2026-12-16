import { useEffect, useState } from "react";
import { signOut } from "firebase/auth";
import { auth } from "../firebase";

export const BARBER_IDLE_TIMEOUT_MS = 2 * 60 * 60 * 1000;

const memoryActivity = new Map();

function sessionInfo(uid, authTime) {
  const start = Date.parse(authTime);

  if (!uid || !Number.isFinite(start) || start > Date.now()) {
    return null;
  }

  return {
    start,
    key: `arfat:barber:activity:v1:${uid}:${start}`,
  };
}

function lastActivity(info) {
  const now = Date.now();
  let stored = 0;

  try {
    stored = Number(localStorage.getItem(info.key));
  } catch {
    // Same-document fallback only.
  }

  const memory = memoryActivity.get(info.key) || 0;

  return Math.max(
    info.start,
    Number.isFinite(stored) && stored <= now ? stored : 0,
    memory <= now ? memory : 0
  );
}

function recordActivity(info) {
  const now = Date.now();

  memoryActivity.set(info.key, now);

  try {
    localStorage.setItem(info.key, String(now));
  } catch {
    // Do not grant authorization based on local storage.
  }
}

export function isBarberIdleExpired(uid, authTime) {
  const info = sessionInfo(uid, authTime);

  if (!info) return true;

  return Date.now() - lastActivity(info) >= BARBER_IDLE_TIMEOUT_MS;
}

export async function expireBarberSession(expectedUser) {
  if (!expectedUser || auth.currentUser !== expectedUser) {
    return;
  }

  try {
    await signOut(auth);
    window.alert("تم تسجيل الخروج بسبب عدم النشاط لمدة ساعتين.");
  } catch {
    window.alert("تعذر تسجيل الخروج التلقائي، يرجى تسجيل الخروج يدويًا.");
  }
}

export function useBarberIdleSession(enabled, uid, authTime) {
  const [lockedKey, setLockedKey] = useState(null);

  const info = enabled ? sessionInfo(uid, authTime) : null;
  const key = info?.key || null;

  useEffect(() => {
    if (!enabled || !key) return undefined;

    const session = sessionInfo(uid, authTime);
    const user = auth.currentUser;

    if (!session || !user || user.uid !== uid) {
      return undefined;
    }

    let timer = null;
    let stopped = false;
    let expiring = false;

    function clearTimer() {
      if (timer !== null) {
        window.clearTimeout(timer);
        timer = null;
      }
    }

    function expire() {
      if (
        stopped ||
        expiring ||
        auth.currentUser !== user
      ) return;

      expiring = true;
      clearTimer();
      setLockedKey(key);

      void expireBarberSession(user);
    }

    function schedule() {
      clearTimer();

      if (
        stopped ||
        expiring ||
        auth.currentUser !== user
      ) return;

      const remaining =
        BARBER_IDLE_TIMEOUT_MS -
        (Date.now() - lastActivity(session));

      if (remaining <= 0) {
        expire();
        return;
      }

      timer = window.setTimeout(schedule, remaining);
    }

    function onActivity(event) {
      if (
        stopped ||
        expiring ||
        auth.currentUser !== user ||
        event.isTrusted !== true
      ) return;

      if (isBarberIdleExpired(uid, authTime)) {
        expire();
        return;
      }

      recordActivity(session);
      schedule();
    }

    function onStorage(event) {
      if (event.key === key || event.key === null) {
        schedule();
      }
    }

    function onVisibility() {
      if (document.visibilityState === "visible") {
        schedule();
      }
    }

    const events = [
      "click",
      "keydown",
      "pointerdown",
      "touchstart",
      "touchmove",
      "wheel",
    ];

    const options = {
      capture: true,
      passive: true,
    };

    for (const event of events) {
      window.addEventListener(event, onActivity, options);
    }

    window.addEventListener("storage", onStorage);
    window.addEventListener("focus", schedule);
    document.addEventListener("visibilitychange", onVisibility);

    schedule();

    return () => {
      stopped = true;
      clearTimer();

      for (const event of events) {
        window.removeEventListener(event, onActivity, true);
      }

      window.removeEventListener("storage", onStorage);
      window.removeEventListener("focus", schedule);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [enabled, uid, authTime, key]);

  return Boolean(enabled && (!key || lockedKey === key));
}