// src/redux/Slices/receptionSlice.js
//Reception Slice
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axiosInstance, { setAuthHeader } from "../../utils/axiosInstance";
import { API_URL } from "../../utils/baseurl";
const API_CERTIFICATE_URL = API_URL + "/api/certificate";

/**
 * Helper: normalize token (strip Bearer / quotes / newlines)
 */
const normalizeToken = (raw) => {
  if (!raw) return "";
  let t = String(raw).trim();
  if (
    (t.startsWith('"') && t.endsWith('"')) ||
    (t.startsWith("'") && t.endsWith("'"))
  ) {
    t = t.slice(1, -1).trim();
  }
  if (t.toLowerCase().startsWith("bearer ")) t = t.slice(7).trim();
  return t.replace(/[\r\n]/g, "");
};

// use axiosInstance baseURL (set in utils/axiosInstance)
const BASE_PATH = "/api"; // if your axiosInstance.baseURL already contains /api, you can use '' instead
// However our axiosInstance likely has API_URL = 'https://api.mediscript.in/api' so we'll use relative paths below

// === REGISTER PATIENT ===
export const registerPatient = createAsyncThunk(
  "reception/registerPatient",
  async (formData, { getState, rejectWithValue }) => {
    try {
      const state = getState();

      const rawToken =
        state?.auth?.token ||
        state?.auth?.user?.token ||
        localStorage.getItem("token") ||
        "";
      const token = normalizeToken(rawToken);

      if (!token)
        return rejectWithValue("Authorization token missing. Please login.");

      setAuthHeader(token);

      const rawClinicId =
        formData?.clinicId ||
        state?.clinic?.currentClinic?.id ||
        state?.clinic?.currentClinic?._id ||
        state?.auth?.user?.clinicId ||
        state?.auth?.clinic?.id ||
        localStorage.getItem("clinicId") ||
        localStorage.getItem("selectedClinicId");

      const clinicId =
        typeof rawClinicId === "string"
          ? rawClinicId.trim()
          : rawClinicId
            ? String(rawClinicId).trim()
            : "";

      if (!clinicId || clinicId === "null" || clinicId === "undefined") {
        return rejectWithValue("Clinic ID is required to register a patient.");
      }

      // ---- category removed ----
      const payload = {
        clinicId,
        uhid: formData.uhid || "",
        firstName: formData.firstName || "",
        lastName: formData.lastName || "",
        gender: formData.gender || "",
        age:
          formData.age !== undefined &&
          formData.age !== null &&
          formData.age !== ""
            ? Number(formData.age)
            : undefined,
        phone: formData.phone || formData.mobile || formData.contact || "",
        address: formData.address || "",
        fatherName: formData.fatherName || "",
        dob: formData.dob || "",
        visitType: formData.visitType || "",
        city: formData.city || "",
        village: formData.village || "",
        state: formData.state || "",
      };

      const url = `/api/reception/patient/register?clinicId=${encodeURIComponent(
        clinicId,
      )}`;

      const response = await axiosInstance.post(url, payload);

      const patient = response.data?.patient || response.data;

      return {
        ok: true,
        patient,
      };
    } catch (error) {
      const serverMsg =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        error.message;

      return rejectWithValue(serverMsg || "Registration failed");
    }
  },
);

// === FETCH ALL PATIENTS ===
export const fetchPatients = createAsyncThunk(
  "reception/fetchPatients",
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState();
      const rawToken = state?.auth?.token || localStorage.getItem("token");
      const token = normalizeToken(rawToken);
      if (!token) return rejectWithValue("Login required");

      setAuthHeader(token);

      const clinicId =
        state?.clinic?.currentClinic?.id ||
        state?.clinic?.currentClinic?._id ||
        localStorage.getItem("selectedClinicId") ||
        localStorage.getItem("clinicId");

      if (!clinicId) return rejectWithValue("No clinic selected");

      const url = `/api/reception/patient/all?clinicId=${encodeURIComponent(
        clinicId,
      )}`;

      const response = await axiosInstance.get(url);
      return response.data?.patients || [];
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message || "Failed to fetch",
      );
    }
  },
);

// === UPLOAD REPORT ===
export const uploadReport = createAsyncThunk(
  "reception/uploadReport",
  async ({ patientId, file, files }, { getState, rejectWithValue }) => {
    try {
      const state = getState();
      const rawToken =
        state?.auth?.token ||
        state?.auth?.user?.token ||
        localStorage.getItem("token");
      const token = normalizeToken(rawToken);

      if (!token)
        return rejectWithValue("Authorization token missing. Please login.");
      if (!patientId)
        return rejectWithValue("patientId is required to upload a report.");

      setAuthHeader(token);

      const formData = new FormData();
      if (file) formData.append("report", file);
      else if (Array.isArray(files))
        files.forEach((f) => formData.append("report", f));
      else return rejectWithValue("No file(s) provided for upload.");

      const url = `/api/reception/patient/${encodeURIComponent(
        patientId,
      )}/upload-report`;
      const response = await axiosInstance.post(url, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      return response.data?.patient ?? response.data;
    } catch (error) {
      const serverMsg =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        error.message;
      return rejectWithValue(serverMsg || "Upload failed");
    }
  },
);

// === DAILY CALENDAR ===
export const fetchDailyCalendar = createAsyncThunk(
  "reception/fetchDailyCalendar",
  async (
    { date, clinicId: overrideClinicId } = {},
    { getState, rejectWithValue },
  ) => {
    try {
      const state = getState();
      const rawToken =
        state?.auth?.token ||
        state?.auth?.user?.token ||
        localStorage.getItem("token");
      const token = normalizeToken(rawToken);

      const finalClinicId =
        overrideClinicId ||
        state?.auth?.clinic?.id ||
        state?.clinic?.currentClinic?.id ||
        state?.clinic?.currentClinic?._id ||
        state?.auth?.user?.clinicId ||
        localStorage.getItem("selectedClinicId");

      if (!finalClinicId) return rejectWithValue("Clinic ID missing");

      const finalDate = date || new Date().toISOString().slice(0, 10);

      if (!token) return rejectWithValue("Missing auth token");
      if (!finalClinicId) return rejectWithValue("Missing clinicId");

      setAuthHeader(token);

      const url = `/api/reception/calendar/${encodeURIComponent(
        finalClinicId,
      )}/daily?date=${encodeURIComponent(finalDate)}`;
      const response = await axiosInstance.get(url);

      const data = response.data;
      return Array.isArray(data.appointments)
        ? data.appointments
        : Array.isArray(data)
          ? data
          : [];
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message ||
          err.message ||
          "Failed to fetch calendar",
      );
    }
  },
);

// === WEEKLY CALENDAR ===
export const fetchWeeklyCalendar = createAsyncThunk(
  "reception/fetchWeeklyCalendar",
  async (
    { date, clinicId: overrideClinicId } = {},
    { getState, rejectWithValue },
  ) => {
    try {
      const state = getState();
      const rawToken =
        state?.auth?.token ||
        state?.auth?.user?.token ||
        localStorage.getItem("token");
      const token = normalizeToken(rawToken);

      const finalClinicId =
        overrideClinicId ||
        state?.auth?.clinic?.id ||
        state?.clinic?.currentClinic?.id ||
        state?.clinic?.currentClinic?._id ||
        state?.auth?.user?.clinicId ||
        localStorage.getItem("selectedClinicId");

      const finalDate = date || new Date().toISOString().slice(0, 10);

      if (!token) return rejectWithValue("Missing auth token");
      if (!finalClinicId) return rejectWithValue("Missing clinicId");

      setAuthHeader(token);

      const url = `/api/reception/calendar/${encodeURIComponent(
        finalClinicId,
      )}/weekly?date=${encodeURIComponent(finalDate)}`;
      const response = await axiosInstance.get(url);

      const data = response.data;
      return Array.isArray(data.appointments) ? data.appointments : [];
    } catch (err) {
      return rejectWithValue(err.message || "Failed to fetch weekly calendar");
    }
  },
);

// === SEARCH BY UHID ===
// export const searchPatientByUHID = createAsyncThunk(
//   "reception/searchPatientByUHID",
//   async (
//     { uhid, clinicId: overrideClinicId },
//     { getState, rejectWithValue }
//   ) => {
//     try {
//       const state = getState();
//       const rawToken =
//         state?.auth?.token ||
//         state?.auth?.user?.token ||
//         localStorage.getItem("token");
//       const token = normalizeToken(rawToken);

//       if (!token)
//         return rejectWithValue("Authorization token missing. Please login.");

//       const finalClinicId =
//         overrideClinicId ||
//         state?.auth?.clinic?.id ||
//         state?.auth?.user?.clinicId ||
//         localStorage.getItem("clinicId") ||
//         localStorage.getItem("selectedClinicId");

//       if (!finalClinicId)
//         return rejectWithValue("Clinic ID is required to search patient.");
//       if (!uhid || uhid.trim() === "")
//         return rejectWithValue("UHID is required to search.");

//       setAuthHeader(token);

//       const url = `/api/reception/patient/search?uhid=${encodeURIComponent(
//         uhid.trim()
//       )}&clinicId=${encodeURIComponent(finalClinicId)}`;
//       const response = await axiosInstance.get(url);

//       const patient = response.data?.patients?.[0];

//       if (!patient || !patient._id) {
//         return rejectWithValue("Patient not found with this UHID.");
//       }

//       return patient;
//     } catch (error) {
//       const serverMsg =
//         error?.response?.data?.message ||
//         error?.response?.data?.error ||
//         error.message;
//       return rejectWithValue(serverMsg || "Search failed");
//     }
//   }
// );

export const searchPatientByQuery = createAsyncThunk(
  "reception/searchPatient",
  async ({ clinicId, name, uhid }, { getState, rejectWithValue }) => {
    try {
      const token =
        getState().auth?.token ||
        localStorage.getItem("accessToken") ||
        localStorage.getItem("token");

      if (!token) return rejectWithValue("Token missing");
      if (!clinicId) return rejectWithValue("Clinic ID missing");

      // decide params safely (NO regex)
      const params = {
        clinicId,
        ...(uhid ? { uhid: uhid.trim() } : {}),
        ...(!uhid && name ? { name: name.trim() } : {}),
      };

      if (!params.uhid && !params.name) return [];

      const response = await axiosInstance.get(
        "/api/reception/patient/search",
        {
          params,
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      return response.data?.patients || [];
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.error || "Failed to search patients",
      );
    }
  },
);

// === UPDATE PATIENT ===
export const updatePatient = createAsyncThunk(
  "reception/updatePatient",
  async (
    { uhid, updateData, clinicId: overrideClinicId },
    { getState, rejectWithValue },
  ) => {
    try {
      const state = getState();
      const rawToken =
        state?.auth?.token ||
        state?.auth?.user?.token ||
        localStorage.getItem("token");
      const token = normalizeToken(rawToken);

      if (!token)
        return rejectWithValue("Authorization token missing. Please login.");

      const finalClinicId =
        overrideClinicId ||
        state?.auth?.clinic?.id ||
        state?.auth?.user?.clinicId ||
        localStorage.getItem("selectedClinicId");

      if (!finalClinicId) return rejectWithValue("Clinic ID is required.");
      if (!uhid || uhid.trim() === "")
        return rejectWithValue("UHID is required.");

      setAuthHeader(token);

      const url = `/api/reception/patient/uhid/${encodeURIComponent(
        uhid.trim(),
      )}?clinicId=${encodeURIComponent(finalClinicId)}`;
      const response = await axiosInstance.put(url, updateData);

      return response.data?.patient || response.data;
    } catch (error) {
      const serverMsg =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        error.message;
      return rejectWithValue(serverMsg || "Failed to update patient");
    }
  },
);

export const generateCertificatePdf = createAsyncThunk(
  "reception/generateCertificatePdf",
  async ({ certificateId, certificateType }, { getState, rejectWithValue }) => {
    try {
      const state = getState();
      const token =
        state?.auth?.token ||
        state?.auth?.user?.token ||
        localStorage.getItem("token");

      if (!token)
        return rejectWithValue("Authorization token missing. Please login.");
      if (!certificateId || !certificateType)
        return rejectWithValue("Certificate ID and Type are required.");

      let url;

      // --- 1. Define Path Mapping ---
      // [Change Nov 17, 2025] Updated 'hospitalization' and 'covid_fit' in the map
      const pathMap = {
        fit_to_resume: "fit-to-resume",
        illness: "illness",
        leave: "leave",
        hospitalization: "hospital",
        insurance: "insurance",
        travel: "travel",
        preoperative_fitness: "pre",
        maternity: "maternity",
        surgical: "surgical",
        covid_fit: "recover",
        fitness: "fitness",
        vaccine: "vaccin",
        vaccination: "vaccin",
      };
      console.log("certificateType", certificateType);

      const normalizedType = certificateType
        .toLowerCase()
        .replace(/[-\s]/g, "_");

      const apiPathSegment = pathMap[normalizedType];

      if (apiPathSegment) {
        // A. Found in map (uses specific or defined path)
        url = `${API_CERTIFICATE_URL}/${encodeURIComponent(
          apiPathSegment,
        )}/${encodeURIComponent(certificateId)}`;
      } else {
        // B. [Change Nov 17, 2025] Fallback: Use '/printt/' with the original, unnormalized certificateType
        // Example: /api/certificate/printt/REST CERTIFICATE/{id}
        url = `${API_CERTIFICATE_URL}/${encodeURIComponent(
          certificateType,
        )}/${encodeURIComponent(certificateId)}`;
        console.log(`[Certificate Fallback] Using path: ${url}`);
      }

      // --- 3. Execute the GET Request ---
      const response = await axiosInstance.get(url, {
        headers: {
          Authorization: `Bearer ${token}`,
          // [Change Nov 17, 2025] Set Content-Type based on the curl command for fallback
          "Content-Type": "text/plain",
        },
        responseType: "blob", // Crucial for PDF/binary response
      });

      return {
        blob: response.data,
        certificateId,
        certificateType,
      };
    } catch (error) {
      // Axios error handling for responseType 'blob'
      if (error.response?.data?.type === "application/json") {
        const reader = new FileReader();
        return new Promise((resolve, reject) => {
          reader.onload = () => {
            try {
              const json = JSON.parse(reader.result);
              const serverMsg =
                json?.message || json?.error || "Error generating PDF.";
              reject(rejectWithValue(serverMsg));
            } catch (e) {
              reject(rejectWithValue("Failed to parse server error."));
            }
          };
          reader.readAsText(error.response.data);
        });
      }

      const serverMsg =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        error.message;
      return rejectWithValue(serverMsg || "Failed to generate certificate PDF");
    }
  },
);

export const fetchPatientCertificates = createAsyncThunk(
  "reception/fetchPatientCertificates",
  async (
    { filter, startDate, endDate } = {},
    { getState, rejectWithValue },
  ) => {
    try {
      const state = getState();
      const token =
        state?.auth?.token ||
        state?.auth?.user?.token ||
        localStorage.getItem("token");

      const clinicId =
        state?.clinic?.currentClinic?.id ||
        state?.clinic?.currentClinic?._id ||
        localStorage.getItem("selectedClinicId") ||
        localStorage.getItem("clinicId");

      if (!clinicId)
        return rejectWithValue("Clinic ID is required to fetch certificates.");
      if (!token) return rejectWithValue("Authorization token missing");

      // 1. Start with the base URL and required clinicId
      let url = `${API_CERTIFICATE_URL}/certificates?clinicId=${encodeURIComponent(
        clinicId,
      )}`;

      // 2. Append filter or date range parameters
      if (filter) {
        // Filter: day, week, month
        url += `&filter=${encodeURIComponent(filter)}`;
      } else if (startDate && endDate) {
        // Date Range
        url += `&startDate=${encodeURIComponent(
          startDate,
        )}&endDate=${encodeURIComponent(endDate)}`;
      }

      const response = await axiosInstance.get(url, {
        headers: { Authorization: `Bearer ${token}` },
      });

      return response.data?.certificates ?? [];
    } catch (error) {
      const serverMsg =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        error.message;
      return rejectWithValue(serverMsg || "Failed to fetch certificates");
    }
  },
);

// === FETCH SUPPORT CONTACTS (Dynamic Clinic ID) ===
export const fetchSupportContacts = createAsyncThunk(
  "reception/fetchSupportContacts",
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState();

      // Get token (same logic you use everywhere)
      const rawToken =
        state?.auth?.token ||
        state?.auth?.user?.token ||
        localStorage.getItem("token") ||
        "";
      const token = normalizeToken(rawToken);

      if (!token) {
        return rejectWithValue(
          "Authorization token missing. Please login again.",
        );
      }

      // Get clinicId (same fallback logic as your other thunks)
      const clinicId =
        state?.clinic?.currentClinic?.id ||
        state?.clinic?.currentClinic?._id ||
        state?.auth?.user?.clinicId ||
        state?.auth?.clinic?.id ||
        localStorage.getItem("clinicId");

      if (!clinicId || clinicId === "null" || clinicId === "undefined") {
        return rejectWithValue(
          "Clinic ID is required to fetch support contacts.",
        );
      }

      // Set token in axiosInstance (interceptor will pick it up)
      setAuthHeader(token);

      const url = `/api/clinic/support/${encodeURIComponent(
        clinicId,
      )}/contacts`;

      const response = await axiosInstance.get(url);

      // Adjust based on actual API response shape
      // Usually it's { contacts: [...] or data: [...]
      return response.data?.contacts || response.data || [];
    } catch (error) {
      const serverMsg =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        error?.message ||
        "Failed to fetch support contacts";

      return rejectWithValue(serverMsg);
    }
  },
);

// === FETCH QUEUE (Today's Appointments Queue) ===
export const fetchAppointmentQueue = createAsyncThunk(
  "reception/fetchAppointmentQueue",
  async (
    { clinicId: overrideClinicId } = {},
    { getState, rejectWithValue },
  ) => {
    try {
      const state = getState();

      const rawToken =
        state?.auth?.token ||
        state?.auth?.user?.token ||
        localStorage.getItem("token") ||
        "";
      const token = normalizeToken(rawToken);

      if (!token)
        return rejectWithValue("Authorization token missing. Please login.");

      const finalClinicId =
        overrideClinicId ||
        state?.clinic?.currentClinic?.id ||
        state?.clinic?.currentClinic?._id ||
        state?.auth?.user?.clinicId ||
        state?.auth?.clinic?.id ||
        localStorage.getItem("selectedClinicId") ||
        localStorage.getItem("clinicId");

      if (!finalClinicId)
        return rejectWithValue("Clinic ID is required to fetch queue.");

      setAuthHeader(token);

      const url = `/api/reception/appointments/${encodeURIComponent(
        finalClinicId,
      )}/queue`;

      const response = await axiosInstance.get(url);

      return {
        counts: response.data?.counts || {},
        queue: response.data?.queue || {
          waiting: [],
          inConsultation: [],
          completed: [],
          emergency: [],
        },
      };
    } catch (error) {
      const serverMsg =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        error.message ||
        "Failed to fetch appointment queue";
      return rejectWithValue(serverMsg);
    }
  },
);

// === FETCH TODAY DASHBOARD ===
export const fetchTodayDashboard = createAsyncThunk(
  "reception/fetchTodayDashboard",
  async (
    { clinicId: overrideClinicId } = {},
    { getState, rejectWithValue },
  ) => {
    try {
      const state = getState();

      const rawToken =
        state?.auth?.token ||
        state?.auth?.user?.token ||
        localStorage.getItem("token") ||
        "";
      const token = normalizeToken(rawToken);

      if (!token) return rejectWithValue("Authorization token missing.");

      // Get clinicId
      const clinicId =
        overrideClinicId ||
        state?.clinic?.currentClinic?.id ||
        state?.clinic?.currentClinic?._id ||
        state?.auth?.user?.clinicId ||
        localStorage.getItem("selectedClinicId") ||
        localStorage.getItem("clinicId");

      if (!clinicId)
        return rejectWithValue("Clinic ID is required to fetch dashboard.");

      // Set token on axiosInstance
      setAuthHeader(token);

      const url = `/api/dashboard/today?clinicId=${encodeURIComponent(
        clinicId,
      )}`;

      const response = await axiosInstance.get(url);

      return response.data?.data || response.data;
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        error.message;
      return rejectWithValue(msg);
    }
  },
);

// === FETCH TODAY'S APPOINTMENTS (Doctor's view) ===
export const fetchTodayAppointments = createAsyncThunk(
  "reception/fetchTodayAppointments",
  async (
    { clinicId: overrideClinicId } = {},
    { getState, rejectWithValue },
  ) => {
    try {
      const state = getState();

      // ── Token handling (same robust logic you already use everywhere) ──
      const rawToken =
        state?.auth?.token ||
        state?.auth?.user?.token ||
        localStorage.getItem("token") ||
        "";
      const token = normalizeToken(rawToken); // <-- your helper

      if (!token) {
        return rejectWithValue(
          "Authorization token missing. Please login again.",
        );
      }

      // ── ClinicId handling ──
      const clinicId =
        overrideClinicId ||
        state?.clinic?.currentClinic?.id ||
        state?.clinic?.currentClinic?._id ||
        state?.auth?.user?.clinicId ||
        state?.auth?.clinic?.id ||
        localStorage.getItem("selectedClinicId") ||
        localStorage.getItem("clinicId");

      if (!clinicId) {
        return rejectWithValue("Clinic ID is required.");
      }

      // ── Set auth header ──
      setAuthHeader(token);

      // ── Exact endpoint ──
      const url = `/api/reception/appointments/today?clinicId=${encodeURIComponent(
        clinicId,
      )}`;

      // perform request
      const response = await axiosInstance.get(url);

      // handle successful responses (200, 201 etc.)
      const respData = response?.data ?? {};

      // normalize shapes:
      const appointments =
        Array.isArray(respData.data) && respData.data.length > 0
          ? respData.data
          : Array.isArray(respData.appointments) &&
              respData.appointments.length > 0
            ? respData.appointments
            : Array.isArray(respData)
              ? respData
              : []; // fallback to empty array

      const count =
        typeof respData.count === "number"
          ? respData.count
          : appointments.length;

      return {
        success: Boolean(respData.success ?? true),
        count: count,
        appointments,
        raw: respData,
      };
    } catch (error) {
      // If server returned a response (HTTP error)
      const status = error?.response?.status;
      const data = error?.response?.data;

      // If the server says "Appointment not found" (404) or No Content (204) => treat as empty result (NOT a fatal/rejected error)
      if (status === 404 || status === 204) {
        // some backends return { error: "Appointment not found" } with 404
        return {
          success: false,
          count: 0,
          appointments: [],
          raw: data ?? { error: "No appointments" },
        };
      }

      // For other cases, produce a rejected action with readable message
      const serverMsg =
        data?.message ||
        data?.error ||
        error.message ||
        "Failed to fetch today's appointments";

      return rejectWithValue(serverMsg);
    }
  },
);

/* ================= FETCH TODAY FOLLOWUPS ================= */
export const fetchFollowups = createAsyncThunk(
  "reception/fetchFollowups",
  async (
    { filter = "daily", startDate, endDate } = {},
    { getState, rejectWithValue },
  ) => {
    try {
      const state = getState();

      const clinicId =
        state.auth?.clinic?.id || localStorage.getItem("selectedClinicId");

      if (!clinicId) {
        return rejectWithValue("Clinic ID missing");
      }

      const params = { clinicId };

      // Custom date range takes priority
      if (startDate && endDate) {
        params.startDate = startDate;
        params.endDate = endDate;
      } else {
        params.filter = filter; // daily | monthly
      }

      const res = await axiosInstance.get(
        "/api/reception/patient/followups/today",
        {
          params,
          skipAuthRedirect: true,
        },
      );

      return res.data?.followUps || [];
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message ||
          err.message ||
          "Failed to fetch followups",
      );
    }
  },
);

export const deleteAppointment = createAsyncThunk(
  "appointments/deleteAppointment",

  async ({ appointmentId }, { rejectWithValue }) => {
    const clinicId = localStorage.getItem("selectedClinicId");
    const token = localStorage.getItem("token");

    try {
      const response = await axiosInstance.delete(
        `/api/reception/appointments/${appointmentId}`,
        // Get clinicId

        {
          params: { clinicId },
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      return {
        appointmentId,
        data: response.data,
      };
    } catch (error) {
      return rejectWithValue(
        error.response?.data || "Failed to delete appointment",
      );
    }
  },
);

// === SLICE ===
const receptionSlice = createSlice({
  name: "reception",
  initialState: {
    patients: [],
    loading: false,
    error: null,

    dailyCalendar: [],
    calendarLoading: false,
    calendarError: null,

    weeklyCalendar: [],
    weeklyLoading: false,
    weeklyError: null,

    searchedPatient: null,
    searchLoading: false,
    searchError: null,

    // [Change Nov 17, 2025] Certificate List States (Clinic-wide)
    certificates: [],
    certificatesLoading: false,
    certificatesError: null,

    // [Change Nov 17, 2025] Certificate List States (Patient-specific)
    patientCertificates: [],
    patientCertificatesLoading: false,
    patientCertificatesError: null,

    // [Change Nov 17, 2025] PDF Generation States
    pdfGenerationLoading: false,
    pdfGenerationError: null,

    // Support Contacts
    supportContacts: [],
    supportContactsLoading: false,
    supportContactsError: null,

    queue: [], // ← New: today's appointment queue
    queueLoading: false, // ← Loading state
    queueError: null,

    todayDashboard: null,
    todayDashboardLoading: false,
    todayDashboardError: null,

    todayAppointments: [], // ← new
    todayAppointmentsCount: 0, // ← new
    todayAppointmentsLoading: false,
    todayAppointmentsError: null,

    todayFollowups: [],
    followupsLoading: false,
  },
  reducers: {
    clearPatientError: (state) => {
      state.error = null;
      state.searchError = null;

      // [Change Nov 17, 2025] Clear all certificate related errors
      state.certificatesError = null;
      state.patientCertificatesError = null;
      state.pdfGenerationError = null;
    },
    setPatients: (state, action) => {
      state.patients = action.payload || [];
    },
  },
  extraReducers: (builder) => {
    builder
      // fetchPatients
      .addCase(fetchPatients.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPatients.fulfilled, (state, action) => {
        state.loading = false;
        state.patients = Array.isArray(action.payload) ? action.payload : [];
      })
      .addCase(fetchPatients.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.patients = [];
      })

      // registerPatient
      .addCase(registerPatient.fulfilled, (state, action) => {
        state.loading = false;
        const patient = action.payload;
        if (patient?._id) {
          const idx = state.patients.findIndex((p) => p._id === patient._id);
          if (idx >= 0) state.patients[idx] = patient;
          else state.patients.push(patient);
        }
      })
      .addCase(registerPatient.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // [Change Nov 17, 2025] fetchPatientCertificates (Clinic-wide)
      .addCase(fetchPatientCertificates.pending, (state) => {
        state.certificatesLoading = true;
        state.certificatesError = null;
      })
      .addCase(fetchPatientCertificates.fulfilled, (state, action) => {
        state.certificatesLoading = false;
        state.certificates = Array.isArray(action.payload)
          ? action.payload
          : [];
      })
      .addCase(fetchPatientCertificates.rejected, (state, action) => {
        state.certificatesLoading = false;
        state.certificatesError = action.payload;
        state.certificates = [];
      })

      // [Change Nov 17, 2025] generateCertificatePdf
      .addCase(generateCertificatePdf.pending, (state) => {
        state.pdfGenerationLoading = true;
        state.pdfGenerationError = null;
      })
      .addCase(generateCertificatePdf.fulfilled, (state) => {
        state.pdfGenerationLoading = false;
      })
      .addCase(generateCertificatePdf.rejected, (state, action) => {
        state.pdfGenerationLoading = false;
        state.pdfGenerationError = action.payload;
      })

      // Daily Calendar
      .addCase(fetchDailyCalendar.pending, (state) => {
        state.calendarLoading = true;
        state.calendarError = null;
      })
      .addCase(fetchDailyCalendar.fulfilled, (state, action) => {
        state.calendarLoading = false;
        state.dailyCalendar = Array.isArray(action.payload)
          ? action.payload
          : [];
      })
      .addCase(fetchDailyCalendar.rejected, (state, action) => {
        state.calendarLoading = false;
        state.calendarError = action.payload;
      })

      // Weekly Calendar
      .addCase(fetchWeeklyCalendar.pending, (state) => {
        state.weeklyLoading = true;
        state.weeklyError = null;
      })
      .addCase(fetchWeeklyCalendar.fulfilled, (state, action) => {
        state.weeklyLoading = false;
        state.weeklyCalendar = Array.isArray(action.payload)
          ? action.payload
          : [];
      })
      .addCase(fetchWeeklyCalendar.rejected, (state, action) => {
        state.weeklyLoading = false;
        state.weeklyError = action.payload;
      })

      // Search Patient
      // .addCase(searchPatientByUHID.pending, (state) => {
      //   state.searchLoading = true;
      //   state.searchError = null;
      //   state.searchedPatient = null;
      // })
      // .addCase(searchPatientByUHID.fulfilled, (state, action) => {
      //   state.searchLoading = false;

      //   // Normalize payload into an array
      //   if (Array.isArray(action.payload)) {
      //     state.searchedPatient = action.payload;
      //   } else if (action.payload && typeof action.payload === "object") {
      //     state.searchedPatient = [action.payload];
      //   } else {
      //     state.searchedPatient = [];
      //   }
      // })
      // .addCase(searchPatientByUHID.rejected, (state, action) => {
      //   state.searchLoading = false;
      //   state.searchError = action.payload;
      //   state.searchedPatient = null;
      // })

      // Update Patient
      .addCase(updatePatient.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updatePatient.fulfilled, (state, action) => {
        state.loading = false;
        const updated = action.payload;
        if (updated?._id) {
          const idx = state.patients.findIndex((p) => p._id === updated._id);
          if (idx >= 0) {
            state.patients[idx] = updated;
          }
          if (state.searchedPatient?._id === updated._id) {
            state.searchedPatient = updated;
          }
        }
      })
      .addCase(updatePatient.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Fetch Support Contacts
      .addCase(fetchSupportContacts.pending, (state) => {
        state.supportContactsLoading = true;
        state.supportContactsError = null;
      })
      .addCase(fetchSupportContacts.fulfilled, (state, action) => {
        state.supportContactsLoading = false;
        state.supportContacts = Array.isArray(action.payload)
          ? action.payload
          : [];
      })
      .addCase(fetchSupportContacts.rejected, (state, action) => {
        state.supportContactsLoading = false;
        state.supportContactsError = action.payload;
        state.supportContacts = [];
      })

      // Fetch Appointment Queue

      .addCase(fetchAppointmentQueue.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(fetchAppointmentQueue.fulfilled, (state, action) => {
        state.loading = false;

        state.queueCounts = action.payload?.counts || {};

        state.queue = action.payload?.queue || {
          waiting: [],
          inConsultation: [],
          completed: [],
          emergency: [],
        };
      })

      .addCase(fetchAppointmentQueue.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to load queue";
      })

      // === TODAY DASHBOARD ===
      .addCase(fetchTodayDashboard.pending, (state) => {
        state.todayDashboardLoading = true;
        state.todayDashboardError = null;
      })
      .addCase(fetchTodayDashboard.fulfilled, (state, action) => {
        state.todayDashboardLoading = false;
        state.todayDashboard = action.payload || null;
      })
      .addCase(fetchTodayDashboard.rejected, (state, action) => {
        state.todayDashboardLoading = false;
        state.todayDashboardError = action.payload;
        state.todayDashboard = null;
      })

      .addCase(fetchTodayAppointments.pending, (state) => {
        state.todayAppointmentsLoading = true;
        state.todayAppointmentsError = null;
      })
      .addCase(fetchTodayAppointments.fulfilled, (state, action) => {
        state.todayAppointmentsLoading = false;
        state.todayAppointmentsError = null; // clear any previous error

        state.todayAppointments = action.payload.appointments || [];
        state.todayAppointmentsCount =
          action.payload.count ?? action.payload.appointments?.length ?? 0;
      })

      .addCase(fetchTodayAppointments.rejected, (state, action) => {
        state.todayAppointmentsLoading = false;
        state.todayAppointments = [];
        state.todayAppointmentsCount = 0;

        // ←←← यहाँ नया लॉजिक जोड़ा है ←←←
        const errorMessage = action.payload || action.error?.message || "";
        const isNotFoundError =
          errorMessage.toLowerCase().includes("not found") ||
          errorMessage.toLowerCase().includes("appointment not found") ||
          action.error?.response?.status === 404;

        if (isNotFoundError) {
          // 404 या "not found" को error नहीं मानते → सिर्फ empty list
          state.todayAppointmentsError = null;
        } else {
          // बाकी सभी errors को सच में error मानो
          state.todayAppointmentsError =
            errorMessage || "Failed to load appointments";
        }
      })

      /* ===== FETCH TODAY FOLLOWUPS ===== */
      .addCase(fetchFollowups.pending, (state) => {
        state.followupsLoading = true;
        state.error = null;
      })
      .addCase(fetchFollowups.fulfilled, (state, action) => {
        state.followupsLoading = false;
        state.todayFollowups = Array.isArray(action.payload)
          ? action.payload
          : [];
      })
      .addCase(fetchFollowups.rejected, (state, action) => {
        state.followupsLoading = false;
        state.error = action.payload;
      })
      // ===== SEARCH PATIENT (NAME / UHID) =====
      .addCase(searchPatientByQuery.pending, (state) => {
        state.searchLoading = true;
        state.searchError = null;
        state.searchedPatient = [];
      })

      .addCase(searchPatientByQuery.fulfilled, (state, action) => {
        state.searchLoading = false;

        // Always normalize to array
        state.searchedPatient = Array.isArray(action.payload)
          ? action.payload
          : [];
      })

      .addCase(searchPatientByQuery.rejected, (state, action) => {
        state.searchLoading = false;
        state.searchError = action.payload || "Search failed";
        state.searchedPatient = [];
      })
      .addCase(deleteAppointment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteAppointment.fulfilled, (state) => {
        // nothing to do here
      })
      .addCase(deleteAppointment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Logout
      .addCase("auth/logout/fulfilled", (state) => {
        state.patients = [];
        state.dailyCalendar = [];
        state.weeklyCalendar = [];
        state.searchedPatient = null;

        // [Change Nov 17, 2025] Clear certificate lists on logout
        state.certificates = [];
        state.patientCertificates = [];
        state.pdfGenerationError = null;

        state.queue = [];
        state.queueLoading = false;
        state.queueError = null;
      });
  },
});

export const { clearPatientError, setPatients } = receptionSlice.actions;
export default receptionSlice.reducer;
