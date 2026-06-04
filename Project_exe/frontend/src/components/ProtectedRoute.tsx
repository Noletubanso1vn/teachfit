import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import type { ReactNode } from "react";

/**
 * Protected Route Component
 * Protects routes based on authentication and role
 *
 * Usage:
 * <ProtectedRoute> → Only requires authentication
 * <ProtectedRoute requiredRole="admin"> → Requires admin role
 * <ProtectedRoute requiredRole="user"> → Requires user role
 */

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRole?: string;
}

const ProtectedRoute = ({ children, requiredRole }: ProtectedRouteProps) => {
  const { isAuthenticated, role, loading } = useAuth();

  // Show loading state while checking auth
  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
          fontSize: "18px",
          color: "#666",
        }}
      >
        <div>
          <div style={{ marginBottom: "10px", textAlign: "center" }}>🔒</div>
          Loading...
        </div>
      </div>
    );
  }

  // Not authenticated → redirect to login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Check role if required
  if (requiredRole && role !== requiredRole) {
    return <Navigate to="/forbidden" replace />;
  }

  // All checks passed, render children
  return <>{children}</>;
};

export default ProtectedRoute;
