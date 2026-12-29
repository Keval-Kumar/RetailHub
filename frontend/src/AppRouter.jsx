import { Navigate, Route, Routes } from "react-router-dom";
import RouteSEO from "./RouteSEO.jsx";

import App from "./App.jsx";

import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Checkout from "./pages/Checkout.jsx";
import MyOrders from "./pages/MyOrders.jsx";

import AdminDashboard from "./pages/AdminDashboard.jsx";
import AdminProducts from "./pages/AdminProducts.jsx";

// Read the current authenticated session.
function getCurrentSession() {
  try {
    const token = sessionStorage.getItem("retailhub_access_token");
    const savedUser = sessionStorage.getItem("retailhub_user");

    if (!token || !savedUser) {
      return null;
    }

    const user = JSON.parse(savedUser);

    if (!user || !user.role) {
      return null;
    }

    return {
      token,
      user,
    };
  } catch {
    return null;
  }
}

// Protect routes based on authentication and user role.
function ProtectedRoute({ children, requiredRole }) {
  const session = getCurrentSession();

  // Redirect users who are not logged in.
  if (!session) {
    return <Navigate to="/login" replace />;
  }

  // Prevent customers from accessing admin pages.
  if (requiredRole && session.user.role !== requiredRole) {
    if (session.user.role === "ADMIN") {
      return <Navigate to="/admin" replace />;
    }

    return <Navigate to="/" replace />;
  }

  return children;
}

function AppRouter() {
  return (
    <>
      {/* Update SEO metadata whenever the route changes. */}
      <RouteSEO />

      <Routes>
        {/* Public routes */}
        <Route path="/" element={<App />} />

        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

        {/* Customer routes */}
        <Route
          path="/checkout"
          element={
            <ProtectedRoute requiredRole="CUSTOMER">
              <Checkout />
            </ProtectedRoute>
          }
        />

        <Route
          path="/orders"
          element={
            <ProtectedRoute requiredRole="CUSTOMER">
              <MyOrders />
            </ProtectedRoute>
          }
        />

        {/* Administrator dashboard */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute requiredRole="ADMIN">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* Administrator product management */}
        <Route
          path="/admin/products"
          element={
            <ProtectedRoute requiredRole="ADMIN">
              <AdminProducts />
            </ProtectedRoute>
          }
        />

        {/* Unknown routes */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default AppRouter;
