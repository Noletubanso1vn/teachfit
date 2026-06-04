import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Forbidden.css";

/**
 * Forbidden Page
 * Shown when user tries to access a route they don't have permission for
 */

const ForbiddenPage = () => {
  const navigate = useNavigate();
  const { role, user } = useAuth();

  const handleGoBack = () => {
    if (role === "admin") {
      navigate("/admin");
    } else if (role === "user") {
      navigate("/chat");
    } else {
      navigate("/login");
    }
  };

  return (
    <div className="forbidden-container">
      <div className="forbidden-content">
        <div className="forbidden-icon">🚫</div>
        <h1>403 - Access Forbidden</h1>
        <p className="forbidden-message">
          Sorry, you don't have permission to access this page.
        </p>

        {user && (
          <div className="user-info">
            <p>
              Logged in as: <strong>{user.email}</strong>
            </p>
            <p>
              Your role: <strong>{role}</strong>
            </p>
          </div>
        )}

        <div className="forbidden-actions">
          <button onClick={handleGoBack} className="btn-primary">
            Go to Home
          </button>
          <button onClick={() => navigate(-1)} className="btn-secondary">
            Go Back
          </button>
        </div>

        <div className="forbidden-help">
          <p>
            If you believe this is an error, please contact your administrator.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ForbiddenPage;
