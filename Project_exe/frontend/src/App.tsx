import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Navbar from "./components/Navbar";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ForbiddenPage from "./pages/ForbiddenPage";
import ChatPage from "./pages/ChatPage";
import LandingPage from "./pages/LandingPage";
import AdminLayout from "./components/admin/AdminLayout";
import DashboardOverview from "./pages/admin/dashboard/DashboardOverview";
import UsersManagement from "./pages/admin/users/UsersManagement";
import ProductsManagement from "./pages/admin/products/ProductsManagement";
import LogsManagement from "./pages/admin/logs/LogsManagement";
import CategoryManagement from "./pages/admin/categories/CategoryManagement";
import ProductsPage from "./pages/ProductsPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import ComparePage from "./pages/ComparePage";
import CartPage from "./pages/CartPage.tsx";
import "./App.css";

/**
 * Main App Component
 * Handles authentication and protected routing
 *
 * Route Structure:
 * - /login - Public (login page)
 * - /register - Public (registration page)
 * - /chat - Protected (user + admin)
 * - /admin/* - Protected (admin only with nested routes)
 * - /forbidden - Public (access denied page)
 */

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="app">
          <Navbar />
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forbidden" element={<ForbiddenPage />} />

            {/* Protected Routes - User and Admin */}
            <Route
              path="/chat"
              element={
                <ProtectedRoute>
                  <ChatPage />
                </ProtectedRoute>
              }
            />

            {/* Protected Routes - Admin Only with nested routes */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute requiredRole="admin">
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route
                index
                element={<Navigate to="/admin/overview" replace />}
              />
              <Route path="overview" element={<DashboardOverview />} />
              <Route path="users" element={<UsersManagement />} />
              <Route path="products" element={<ProductsManagement />} />
              <Route path="logs" element={<LogsManagement />} />
              <Route path="categories" element={<CategoryManagement />} />
              <Route
                path="editor"
                element={<div>Editor Page (Coming Soon)</div>}
              />
              <Route
                path="history"
                element={<div>History Page (Coming Soon)</div>}
              />
              <Route
                path="permissions"
                element={<div>Permissions Page (Coming Soon)</div>}
              />
              <Route
                path="documents"
                element={<div>Documents Page (Coming Soon)</div>}
              />
              <Route
                path="authentication"
                element={<div>Authentication Settings (Coming Soon)</div>}
              />
            </Route>

            {/* Public Product Pages */}
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/products/:id" element={<ProductDetailPage />} />
            <Route path="/compare/:id" element={<ComparePage />} />
            <Route path="/cart" element={<CartPage />} />

            {/* Landing Page */}
            <Route path="/" element={<LandingPage />} />

            {/* Catch all - Redirect to login */}
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
