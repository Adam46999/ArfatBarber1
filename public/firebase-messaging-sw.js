"use strict";

function safeNotificationPath(value) {
    if (
        typeof value !== "string" ||
        !value.startsWith("/") ||
        value.startsWith("//") ||
        value.includes("\\") ||
        /[\x00-\x1f\x7f]/.test(value)
    ) return "/";

    try {
        const target = new URL(value, self.location.origin);

        return target.origin === self.location.origin
            ? target.pathname + target.search + target.hash
            : "/";
    } catch {
        return "/";
    }
}

self.addEventListener("notificationclick", event => {
    event.stopImmediatePropagation();
    event.notification.close();

    const data =
        event.notification?.data?.FCM_MSG?.data ||
        event.notification?.data ||
        {};

    const path = safeNotificationPath(data.url);
    const target = new URL(path, self.location.origin).href;

    event.waitUntil((async () => {
        const windows = await clients.matchAll({
            type: "window",
            includeUncontrolled: true
        });

        for (const windowClient of windows) {
            try {
                if (windowClient.url === target) {
                    return windowClient.focus();
                }
            } catch {}
        }

        for (const windowClient of windows) {
            try {
                if (
                    new URL(windowClient.url).origin ===
                    self.location.origin
                ) {
                    const opened = await windowClient.navigate(target);

                    if (opened) return opened.focus();
                }
            } catch {}
        }

        return clients.openWindow(target);
    })());
});

/* global importScripts, firebase */
importScripts('https://www.gstatic.com/firebasejs/10.11.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.11.0/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyCRpZf2RKFWk7aT8rF5CEEDVkjblJg5uC8",
  authDomain: "arfatbarber.firebaseapp.com",
  projectId: "arfatbarber",
  storageBucket: "arfatbarber.appspot.com",
  messagingSenderId: "275175753990",
  appId: "1:275175753990:web:20bd913d8fef6da6c37687"
});

const messaging = firebase.messaging();


messaging.onBackgroundMessage(payload => {
    // Firebase displays notification payloads automatically.
    // Only data-only messages require manual display here.
    if (payload?.notification) return;

    const data = payload?.data || {};

    if (typeof data.title !== "string" || !data.title.trim()) {
        return;
    }

    const title = data.title.slice(0, 120);

    const body = typeof data.body === "string"
        ? data.body.slice(0, 400)
        : "";

    const eventId =
        typeof data.eventId === "string" &&
        /^[a-z0-9-]{16,64}$/i.test(data.eventId)
            ? data.eventId
            : undefined;

    const options = {
        body,
        icon: "/barber-logo.png",
        badge: "/barber-logo.png",
        data: {
            url: safeNotificationPath(data.url),
            eventId
        },
        renotify: false
    };

    if (eventId) options.tag = "arfat-" + eventId;

    return self.registration.showNotification(title, options);
});