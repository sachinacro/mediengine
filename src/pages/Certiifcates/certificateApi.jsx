// src/services/certificateApi.js
import axios from "axios";

const API = axios.create({
  baseURL: "https://api.mediscript.in/api",
});

// Token automatically add करने के लिए
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token") || "";
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Create certificate
export const createCertificate = (payload) =>
  API.post("/certificate/create", payload);

// Fetch certificate details (HTML/JSON) – सही endpoint के साथ
// Fetch PDF (blob) – सही endpoint के साथ

// ================== CORRECT MAPPING (November 2025) ==================
// ये mapping बिल्कुल सही है – Mediscript के backend के अनुसार
const ENDPOINT_MAP = {
  // Form में भेजा गया type          → API endpoint
  fitness_certificate: "fit",
  illness_certificate: "illness",
  hospital_certificate: "hospital",
  maternity_certificate: "maternity",
  travel_certificate: "travel",
  insurance_certificate: "insurance",
  surgical_certificate: "surgical",
  recovery_certificate: "recover",
  pre_employment: "pre",
  fit_to_resume: "fit-to-resume",
  death_certificate: "death",
  referral_letter: "referral",
  custom_certificate: "custom",
  get_vaccin: "vaccin",                    // Vaccination
  medical_certificate: "medical",

  // पुराने नाम (अगर कोई कहीं से आ रहा हो)
  fitness: "fit",
  illness: "illness",
  vaccination: "vaccin",
  covid_fit: "recover",
};

// PDF के लिए अलग mapping (कुछ types में अलग endpoint है)
const PDF_ENDPOINT_MAP = {
  ...ENDPOINT_MAP,
  // Special cases
  fitness_certificate: "fit",      // फिटनेस का PDF → /fit/:id
  fitness: "fit",
  // बाकी सब same रहता है
};

// Helper functions
const getEndpoint = (type) => ENDPOINT_MAP[type] || type;
const getPdfEndpoint = (type) => PDF_ENDPOINT_MAP[type] || getEndpoint(type);

// GET Certificate Details (JSON/HTML)
export const fetchCertificateDetails = (type, id) => {
  const endpoint = getEndpoint(type);
  return API.get(`/certificate/${endpoint}/${id}`);
};

// GET Certificate PDF (Blob)
export const fetchCertificatePdf = (type, id) => {
  const endpoint = getPdfEndpoint(type);
  return API.get(`/certificate/${endpoint}/${id}`, { responseType: "blob" });
};

// Patient Search
export const searchPatient = (clinicId, query) =>
  API.get(`/reception/patient/search?clinicId=${clinicId}&query=${query}`);

// Bonus: Get all certificates list (अगर कभी चाहिए)
export const getCertificateHistory = (clinicId) =>
  API.get(`/certificate/list?clinicId=${clinicId}`);