import { getMessaging, getToken, isSupported } from "firebase/messaging";
import { getFunctions, httpsCallable } from "firebase/functions";
import { getIdTokenResult } from "firebase/auth";
import { app, auth } from "../firebase";

async function requireBarber() {
    await auth.authStateReady();

    const user = auth.currentUser;

    if (!user) {
        throw new Error("BARBER_AUTH_REQUIRED");
    }

    const result = await getIdTokenResult(user, true);

    if (
        auth.currentUser !== user ||
        result.claims.barber !== true
    ) {
        throw new Error("BARBER_PERMISSION_REQUIRED");
    }

    return user;
}

async function invoke(name, data) {
    const user = await requireBarber();

    const functions = getFunctions(app, "us-central1");

    const callable = httpsCallable(functions, name, {
        timeout: 30000
    });

    const result = await callable(data);

    if (auth.currentUser !== user) {
        throw new Error("BARBER_SESSION_CHANGED");
    }

    return result.data;
}

export async function registerProfessionalDevice(
    token,
    language = "ar"
) {
    if (!token || typeof token !== "string") {
        throw new Error("INVALID_DEVICE_TOKEN");
    }

    return invoke("professionalRegisterDevice", {
        token,
        language
    });
}

export async function unregisterProfessionalDevice(deviceId) {
    if (!/^[a-f0-9]{64}$/.test(deviceId || "")) {
        throw new Error("INVALID_DEVICE_ID");
    }

    return invoke("professionalUnregisterDevice", {
        deviceId
    });
}

export async function sendProfessionalTest(deviceId) {
    if (!/^[a-f0-9]{64}$/.test(deviceId || "")) {
        throw new Error("INVALID_DEVICE_ID");
    }

    return invoke("professionalTestNotification", {
        deviceId
    });
}

const VAPID_KEY = "BMSKYpj6OfL2RinVjw4jUNlL-Hbi1Ev4eiTibIKlvFwqSULUm42ricVJRcKbptmiepuDbl3andf-F2tf7Cmr-U8";

export function professionalPermission() {
    if (
        typeof Notification === "undefined" ||
        !navigator.serviceWorker
    ) {
        return "unsupported";
    }

    return Notification.permission;
}

export async function getProfessionalDeviceToken() {
    if (professionalPermission() === "unsupported") {
        throw new Error("NOTIFICATIONS_UNSUPPORTED");
    }

    // Request permission directly from the button interaction.
    const permission = Notification.permission === "default"
        ? await Notification.requestPermission()
        : Notification.permission;

    if (permission !== "granted") {
        throw new Error("NOTIFICATION_PERMISSION_DENIED");
    }

    await requireBarber();

    if (!(await isSupported())) {
        throw new Error("NOTIFICATIONS_UNSUPPORTED");
    }

    const token = await getToken(getMessaging(app), {
        vapidKey: VAPID_KEY
    });

    if (!token) {
        throw new Error("DEVICE_TOKEN_UNAVAILABLE");
    }

    return token;
}