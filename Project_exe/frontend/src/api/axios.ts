import axios from "axios";

/**
 * Axios Instance Configuration
 * - Base URL pointing to backend API
 * - Automatic JWT token attachment
 * - Error handling for 401/403
 */

const API_BASE_URL = "http://localhost:3000/api";

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

/**
 * Request Interceptor
 * Automatically attaches JWT token to every request
 */
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

/**
 * Response Interceptor
 * Handles authentication errors
 * - 401: Unauthorized → Clear token and redirect to login
 * - 403: Forbidden → Redirect to forbidden page
 */
axiosInstance.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response) {
      if (error.response.status === 401) {
        // Unauthorized - token expired or invalid
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "/login";
      } else if (error.response.status === 403) {
        // Forbidden - insufficient permissions
        window.location.href = "/forbidden";
      }
    }
    return Promise.reject(error);
  },
);

export default axiosInstance;
