import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Navbar.css";
import logo from "../img/Logo.jpg";

/**
 * Navigation Component
 * Role-based navigation with authentication
 */

const Navbar = () => {
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // Don't show navbar on auth pages, admin pages, or chat page
  if (
    location.pathname === "/" ||
    location.pathname === "/login" ||
    location.pathname === "/register" ||
    location.pathname === "/chat" ||
    location.pathname.startsWith("/admin") ||
    location.pathname.startsWith("/products") ||
    location.pathname.startsWith("/compare") ||
    location.pathname.startsWith("/cart")
  ) {
    return null;
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <nav className="main-nav">
      <div className="nav-brand">
        <img src={logo} alt="TECHFIX Logo" className="nav-logo" />
        <span>TECHFIX</span>
      </div>

      <div className="nav-user">
        <button onClick={handleLogout} className="logout-btn">
          🚪 Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
