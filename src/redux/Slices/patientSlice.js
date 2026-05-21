import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../utils/axiosInstance";

/* ================= FETCH ALL PATIENTS ================= */
export const fetchAllPatients = createAsyncThunk(
  "patients/fetchAll",
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState();

      const clinicId =
        state.auth?.clinic?.id || localStorage.getItem("selectedClinicId");

      if (!clinicId) {
        return rejectWithValue("Clinic ID missing");
      }

      const res = await axiosInstance.get(
        "/api/reception/patient/all-in-consultation",
        {
          params: { clinicId },
          skipAuthRedirect: true,
        },
      );

      return Array.isArray(res.data?.data) ? res.data.data : [];
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message ||
          err.message ||
          "Failed to fetch patients",
      );
    }
  },
);

/* ================= FETCH LAST VISIT HISTORY ================= */
export const fetchPatientLastVisitHistory = createAsyncThunk(
  "patients/fetchLastVisitHistory",
  async ({ patientId }, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.get(
        "/api/doctor/prescriptions/patient/history",
        {
          params: {
            patientId,
            visitType: "last-visit",
          },
        },
      );

      return res.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || "Failed to fetch patient history",
      );
    }
  },
);

/* ================= MARK PENDING REPORTS ================= */
export const markPendingReports = createAsyncThunk(
  "patients/markPendingReports",
  async ({ receptionId }, { getState, rejectWithValue }) => {
    try {
      const state = getState();

      const clinicId =
        state.auth?.clinic?.id || localStorage.getItem("selectedClinicId");

      if (!clinicId) {
        return rejectWithValue("Clinic ID missing");
      }

      const res = await axiosInstance.patch(
        `/api/reception/${receptionId}/mark-pending-reports`,
        {}, // empty body, same as --data ''
        {
          params: { clinicId },
          skipAuthRedirect: true,
        },
      );

      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message ||
          err.message ||
          "Failed to mark pending reports",
      );
    }
  },
);

export const fetchClinicCertificates = createAsyncThunk(
  "patients/fetchClinicCertificates",
  async ({ startDate, endDate } = {}, { getState, rejectWithValue }) => {
    try {
      const state = getState();

      const clinicId =
        state.auth?.clinic?.id || localStorage.getItem("selectedClinicId");

      if (!clinicId) {
        return rejectWithValue("Clinic ID missing");
      }

      const res = await axiosInstance.get("/api/certificate/certificates", {
        params: {
          clinicId,
          ...(startDate && endDate && { startDate, endDate }),
        },
        skipAuthRedirect: true,
      });

      return Array.isArray(res.data?.certificates) ? res.data.certificates : [];
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message ||
          err.message ||
          "Failed to fetch certificates",
      );
    }
  },
);

export const deleteCertificate = createAsyncThunk(
  "patients/deleteCertificate",
  async (certificateId, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");

      const res = await axiosInstance.delete(
        `/api/certificate/certificate/${certificateId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          skipAuthRedirect: true,
        },
      );

      return certificateId;
    } catch (err) {
      console.error("DELETE ERROR 👉", err.response || err);

      return rejectWithValue(
        err.response?.data?.message ||
          err.message ||
          "Failed to delete certificate",
      );
    }
  },
);

const patientSlice = createSlice({
  name: "patients",
  initialState: {
    list: [],
    lastVisitHistory: [],
    certificates: [],
    loading: false,
    historyLoading: false,
    certificatesLoading: false, // ✅ ADD
    error: null,
  },
  reducers: {
    clearPatients: (state) => {
      state.list = [];
      state.error = null;
    },
    clearLastVisitHistory: (state) => {
      state.lastVisitHistory = [];
    },
  },
  extraReducers: (builder) => {
    builder
      /* ===== FETCH ALL PATIENTS ===== */
      .addCase(fetchAllPatients.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchAllPatients.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
      .addCase(fetchAllPatients.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      /* ===== FETCH LAST VISIT ===== */
      .addCase(fetchPatientLastVisitHistory.pending, (state) => {
        state.historyLoading = true;
        state.error = null;
      })
      .addCase(fetchPatientLastVisitHistory.fulfilled, (state, action) => {
        state.historyLoading = false;
        const payload = action.payload;

        if (Array.isArray(payload)) {
          state.lastVisitHistory = payload;
        } else if (Array.isArray(payload?.data)) {
          state.lastVisitHistory = payload.data;
        } else if (Array.isArray(payload?.data?.visits)) {
          state.lastVisitHistory = payload.data.visits;
        } else {
          state.lastVisitHistory = [];
        }
      })
      .addCase(fetchPatientLastVisitHistory.rejected, (state, action) => {
        state.historyLoading = false;
        state.error = action.payload;
      })
      .addCase(markPendingReports.pending, (state) => {
        state.loading = true;
      })
      .addCase(markPendingReports.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(markPendingReports.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      /* ===== FETCH CLINIC CERTIFICATES ===== */
      .addCase(fetchClinicCertificates.pending, (state) => {
        state.certificatesLoading = true;
        state.error = null;
      })
      .addCase(fetchClinicCertificates.fulfilled, (state, action) => {
        state.certificates = action.payload || [];
        state.certificatesLoading = false;
      })

      .addCase(fetchClinicCertificates.rejected, (state, action) => {
        state.certificatesLoading = false;
        state.error = action.payload;
      })
      // DELETE CERTIFICATE
      .addCase(deleteCertificate.pending, (state) => {
        state.certificatesLoading = true;
      })
      .addCase(deleteCertificate.fulfilled, (state, action) => {
        state.certificatesLoading = false;
        state.certificates = state.certificates.filter(
          (cert) => cert._id !== action.payload,
        );
      })
      .addCase(deleteCertificate.rejected, (state, action) => {
        state.certificatesLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearPatients, clearLastVisitHistory } = patientSlice.actions;

export default patientSlice.reducer;
