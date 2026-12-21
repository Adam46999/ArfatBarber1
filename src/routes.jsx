import { Routes, Route, Navigate } from "react-router-dom";

import React, { createContext, useContext, useEffect, useState } from "react";
import { onIdTokenChanged, getIdTokenResult } from "firebase/auth";
import { auth } from "./firebase";
import {
  useBarberIdleSession,
  isBarberIdleExpired,
} from "./hooks/useBarberIdleSession.mjs";

import Home from "./pages/Home";
import BookingIntro from "./pages/BookingIntro";
import NotFound from "./pages/NotFound";
import Contact from "./pages/Contact";
import BookingForm from "./pages/BookingForm";
import ProductsPage from "./pages/products/ProductsPage";
import Login from "./pages/Login";

import BarberMobileApp from "./pages/barberPanel/BarberMobileApp";

const WebsiteInquiryPage = React.lazy(() => import("./features/websiteInquiry/WebsiteInquiryPage"));

const BarberSessionContext = createContext(null);

function useVerifiedBarberSession() {
  const [session, setSession] = useState({
    loading: true,
    allowed: false,
    uid: null,
  });

  useEffect(() => {
    let active = true;
    let generation = 0;

    const deny = () => {
      if (active) {
        setSession({
          loading: false,
          allowed: false,
          uid: null,
        });
      }
    };

    const unsubscribe = onIdTokenChanged(
      auth,
      async (user) => {
        const request = ++generation;

        if (!user) {
          deny();
          return;
        }

        if (active) {
          setSession({
            loading: true,
            allowed: false,
            uid: null,
          });
        }

        try {
          const result = await getIdTokenResult(user);

          if (
            !active ||
            request !== generation ||
            auth.currentUser !== user
          ) return;

                    const allowed = result.claims.barber === true;



          setSession({
            loading: false,
            allowed,
            uid: user.uid,
            user,
            authTime: result.authTime,
          });
        } catch {
          if (request === generation) deny();
        }
      },
      () => {
        generation++;
        deny();
      }
    );

    return () => {
      active = false;
      generation++;
      unsubscribe();
    };
  }, []);

  return session;
}

function PrivateRoute({ children }) {
  const session = useContext(BarberSessionContext);

  const idleLocked = useBarberIdleSession(
    session.allowed,
    session.uid,
    session.authTime
  );

  if (session.loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  return !idleLocked && session.allowed &&
    auth.currentUser === session.user &&
    auth.currentUser?.uid === session.uid &&
    !isBarberIdleExpired(session.uid, session.authTime)
    ? children
    : <Navigate to="/login" replace />;
}

function ProtectedBarberApp() {
  return (
    <PrivateRoute>
      <BarberMobileApp />
    </PrivateRoute>
  );
}

export default function AppRoutes() {
  const session = useVerifiedBarberSession();

  return (
    <BarberSessionContext.Provider value={session}>
    <Routes>
      <Route path="/" element={<Home />} />

      <Route path="/booking" element={<BookingIntro />} />

      <Route path="/booking-form" element={<BookingForm />} />

      <Route path="/contact" element={<Contact />} />
      <Route
        path="/website-request"
        element={
          <React.Suspense fallback={<main className="min-h-screen grid place-items-center bg-[#171717] text-[#a3e635]">WebAppix</main>}>
            <WebsiteInquiryPage />
          </React.Suspense>
        }
      />

      <Route
        path="/products"
        element={
          <PrivateRoute>
            <ProductsPage />
          </PrivateRoute>
        }
      />

      <Route path="/login" element={<Login />} />

      <Route path="/barber" element={<ProtectedBarberApp />} />

      <Route path="/barber/bookings" element={<ProtectedBarberApp />} />

      <Route path="/barber/weekly-hours" element={<ProtectedBarberApp />} />

      <Route path="/barber/reviews" element={<ProtectedBarberApp />} />

      <Route path="/barber/products" element={<ProtectedBarberApp />} />
      <Route path="/barber/customer-store" element={<ProtectedBarberApp />} />

      <Route path="/barber/blocked" element={<ProtectedBarberApp />} />

      <Route path="/barber/stats" element={<ProtectedBarberApp />} />

      <Route
        path="/admin-bookings"
        element={
          <PrivateRoute>
            <Navigate to="/barber/bookings" replace />
          </PrivateRoute>
        }
      />

      <Route
        path="/admin-bookings-v2"
        element={
          <PrivateRoute>
            <Navigate to="/barber/bookings" replace />
          </PrivateRoute>
        }
      />

      <Route
        path="/blocked-phones"
        element={
          <PrivateRoute>
            <Navigate to="/barber/blocked" replace />
          </PrivateRoute>
        }
      />

      <Route
        path="/dashboard"
        element={
          <PrivateRoute>
            <Navigate to="/barber/stats" replace />
          </PrivateRoute>
        }
      />

      <Route path="*" element={<NotFound />} />
    </Routes>
    </BarberSessionContext.Provider>
  );
}
