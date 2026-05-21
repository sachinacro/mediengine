// src/services/patientApi.js
import axios from "axios";

const api = axios.create({ baseURL: "http://localhost:4000/api" });

api.interceptors.request.use((c) => {
  const token = localStorage.getItem("token") || "";
  if (token) c.headers.Authorization = `Bearer ${token}`;
  return c;
});

export const searchPatient = (clinicId, uhid) =>
  api.get(`/reception/patient/search?clinicId=${clinicId}&uhid=${uhid}`);