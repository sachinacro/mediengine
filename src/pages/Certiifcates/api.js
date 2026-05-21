// src/services/api.js
import axios from "axios";

const api = axios.create({
  baseURL: "https://api.mediscript.in/api",
  timeout: 15000,
});

// Automatically add token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
    config.headers.Cookie = `refreshToken=${token}`;
  }
  return config;
});

export default api;