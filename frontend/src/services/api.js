
import axios from "axios";

// ========================================
// API BASE URL
// ========================================

// Production: use Vercel same-origin proxy.
// Development: use local backend or VITE_API_URL.

const API_BASE_URL = import.meta.env.PROD
  ? "/api"
  : import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// ========================================
// AXIOS INSTANCE
// ========================================

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json"
  }
});

// ========================================
// REQUEST INTERCEPTOR
// ========================================

api.interceptors.request.use(
  (config) => {
    return config;
  },
  (error) => {
    console.error("API Request Error:", error.message);
    return Promise.reject(error);
  }
);

// ========================================
// RESPONSE INTERCEPTOR
// ========================================

api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response) {
      console.error("API Error:", {
        status: error.response.status,
        message: error.response.data?.message,
        data: error.response.data
      });
    } else if (error.request) {
      console.error(
        "No response from server:",
        error.message
      );
    } else {
      console.error(
        "Request setup error:",
        error.message
      );
    }

    return Promise.reject(error);
  }
);

// ========================================
// EXPORT API
// ========================================

export default api;
