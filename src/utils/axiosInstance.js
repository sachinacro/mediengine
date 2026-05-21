// src/utils/axiosInstance.js
import axios from "axios";
import { API_URL } from "./baseurl";

/**
 * Helpers
 */
const normalizeToken = (raw) => {
  if (!raw) return "";
  let t = String(raw).trim();
  if ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'"))) {
    t = t.slice(1, -1).trim();
  }
  if (t.toLowerCase().startsWith("bearer ")) t = t.slice(7).trim();
  t = t.replace(/[\r\n]/g, "");
  return t;
};

const buildAuthHeaderValue = (token) => {
  if (!token) return "";
  return token.toLowerCase().startsWith("bearer ") ? token : `Bearer ${token}`;
};

/**
 * Create axios instance
 */
const axiosInstance = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" },
  withCredentials: true,
  timeout: 15000,
});

/**
 * REQUEST INTERCEPTOR
 */
axiosInstance.interceptors.request.use(
  (config) => {
    try {
      const existingAuth = config.headers && (config.headers.Authorization || config.headers.authorization);
      if (!existingAuth) {
        const rawToken = localStorage.getItem("token");
        const token = normalizeToken(rawToken);

        if (token) {
          config.headers = config.headers || {};
          config.headers.Authorization = buildAuthHeaderValue(token);
        }
      } else {
        if (typeof existingAuth === "string" && existingAuth.trim()) {
          const normalized = normalizeToken(existingAuth);
          config.headers.Authorization = buildAuthHeaderValue(normalized || existingAuth);
        }
      }

      if (config.data instanceof FormData) {
        config.headers["Content-Type"] = "multipart/form-data";
      }

      const tokenAttached = !!(config.headers && (config.headers.Authorization || config.headers.authorization));
      console.log("Request →", (config.method || "GET").toUpperCase(), config.url, "| tokenAttached:", tokenAttached);

      return config;
    } catch (err) {
      console.error("Request interceptor error:", err);
      return config;
    }
  },
  (error) => {
    console.error("Request interceptor rejected:", error);
    return Promise.reject(error);
  }
);

/**
 * RESPONSE INTERCEPTOR
 *
 * Key changes:
 * - honors config.skipAuthRedirect (if true, do not auto-redirect on 401)
 * - sets error.isAuthError = true for auth problems so callers can detect them
 */
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const reqConfig = error.config || {};

    if (status === 401) {
      // If the caller explicitly opted out of auto-redirect, just reject and let caller handle.
      if (reqConfig.skipAuthRedirect) {
        error.isAuthError = true;
        console.warn("401 received for", reqConfig.url, "- skipAuthRedirect set; rejecting to caller.");
      } else {
        // Default behavior: clear session and redirect to /signin
        console.warn("401 Unauthorized → clearing local session and redirecting to /signin");
        localStorage.removeItem("token");
        localStorage.removeItem("clinicId");
        localStorage.removeItem("clinicName");
        localStorage.removeItem("calendarId");

        // Redirect (immediate). If you prefer a modal flow, set skipAuthRedirect:true and handle in caller.
        window.location.href = "/signin";

        // Also flag the error for callers (in case they still want to inspect)
        error.isAuthError = true;
      }
    }

    if (error.response) {
      console.error(
        `HTTP ${error.response.status} on ${error.config?.url}`,
        error.response.data?.message || error.response.data || ""
      );
    } else {
      console.error("Network / unknown error:", error.message || error);
    }

    return Promise.reject(error);
  }
);

/**
 * Helpers to set/clear auth header programmatically
 */
export const setAuthHeader = (tokenOrBearer) => {
  const token = normalizeToken(tokenOrBearer);
  if (token) {
    axiosInstance.defaults.headers.common.Authorization = buildAuthHeaderValue(token);
  } else {
    delete axiosInstance.defaults.headers.common.Authorization;
  }
};

export const clearAuthHeader = () => {
  delete axiosInstance.defaults.headers.common.Authorization;
};

/**
 * Auto-set token from localStorage on module load (normalize first)
 */
const savedTokenRaw = localStorage.getItem("token");
const savedToken = normalizeToken(savedTokenRaw);
if (savedToken) {
  setAuthHeader(savedToken);
  console.log("Token loaded from localStorage (normalized).");
}

export default axiosInstance;
