import { Routes, Route, Navigate } from "react-router-dom";

import React, { useEffect, useState } from "react";

import Home from "./pages/Home";
import BookingIntro from "./pages/BookingIntro";
import NotFound from "./pages/NotFound";
import Contact from "./pages/Contact";
import BookingForm from "./pages/BookingForm";
import ProductsPage from "./pages/products/ProductsPage";
import Login from "./pages/Login";

import BarberMobileApp from "./pages/barberPanel/BarberMobileApp";

function PrivateRoute({ children }) {
  const [loading, setLoading] = useState(true);

  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const user = localStorage.getItem("barberUser");

    setIsLoggedIn(Boolean(user));
    setLoading(false);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  return isLoggedIn ? children : <Navigate to="/login" replace />;
}

function ProtectedBarberApp() {
  return (
    <PrivateRoute>
      <BarberMobileApp />
    </PrivateRoute>
  );
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />

      <Route path="/booking" element={<BookingIntro />} />

      <Route path="/booking-form" element={<BookingForm />} />

      <Route path="/contact" element={<Contact />} />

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
  );
}
