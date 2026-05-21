
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../utils/axiosInstance";
import { API_URL } from "../../utils/baseurl";

// ------------------ Basic Analytics ------------------
export const fetchAnalyticsData = createAsyncThunk(
  "analytics/fetchAnalyticsData",
  async ({ clinicId, timeFrame }, { getState, rejectWithValue }) => {
    try {
      const {
        auth: { accessToken },
      } = getState();

      const type = timeFrame; // already lowercase


      const endpoint = `${API_URL}/api/clinic/analytics/${type}?clinicId=${clinicId}`;

      const response = await axiosInstance.get(endpoint, {
        headers: { Authorization: `Bearer ${accessToken}` },
        withCredentials: true,
      });

      return { timeFrame, data: response.data };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to load analytics"
      );
    }
  }
);

// ------------------ ✅ Clinic Analytics ------------------
export const fetchClinicAnalytics = createAsyncThunk(
  "analytics/fetchClinicAnalytics",
  async (
    { clinicId, mode = "monthly", limit = 7 },
    { getState, rejectWithValue }
  ) => {
    try {
      const token =
        getState().auth?.accessToken ||
        localStorage.getItem("accessToken") ||
        localStorage.getItem("token");

      if (!token) return rejectWithValue("No authentication token found");

      const res = await axiosInstance.get(
        `${API_URL}/api/clinic/analytics/clinic?clinicId=${clinicId}&mode=${mode}&limit=${limit}`,
        {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        }
      );

      return res.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to load clinic analytics"
      );
    }
  }
);

// ------------------ ✅ Prescription Analytics ------------------
export const fetchPrescriptionAnalytics = createAsyncThunk(
  "analytics/fetchPrescriptionAnalytics",
  async (
    { clinicId, mode = "monthly", limit = 7 },
    { getState, rejectWithValue }
  ) => {
    try {
      const token =
        getState().auth?.accessToken ||
        localStorage.getItem("accessToken") ||
        localStorage.getItem("token");

      if (!token) return rejectWithValue("No authentication token found");

      const res = await axiosInstance.get(
        `${API_URL}/api/clinic/analytics/prescription?clinicId=${clinicId}&mode=${mode}&limit=${limit}`,
        {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        }
      );

      return res.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
        "Failed to load prescription analytics"
      );
    }
  }
);

// ------------------ ✅ Finance Analytics ------------------
export const fetchFinanceAnalytics = createAsyncThunk(
  "analytics/fetchFinanceAnalytics",
  async (
    { clinicId, mode = "monthly", limit = 7 },
    { getState, rejectWithValue }
  ) => {
    try {
      const token =
        getState().auth?.accessToken ||
        localStorage.getItem("accessToken") ||
        localStorage.getItem("token");

      if (!token) return rejectWithValue("No authentication token found");

      const res = await axiosInstance.get(
        `${API_URL}/api/clinic/analytics/finance?clinicId=${clinicId}&mode=${mode}&limit=${limit}`,
        {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        }
      );

      return res.data.analytics;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to load finance analytics"
      );
    }
  }
);

// ------------------ ✅ Certificate Analytics ------------------
export const fetchCertificateAnalytics = createAsyncThunk(
  "analytics/fetchCertificateAnalytics",
  async (
    { clinicId, mode = "monthly", limit = 7 },
    { getState, rejectWithValue }
  ) => {
    try {
      const token =
        getState().auth?.accessToken ||
        localStorage.getItem("accessToken") ||
        localStorage.getItem("token");

      if (!token) return rejectWithValue("No authentication token found");

      const res = await axiosInstance.get(
        `${API_URL}/api/clinic/analytics/certificate?clinicId=${clinicId}&mode=${mode}&limit=${limit}`,
        {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        }
      );

      return res.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
        "Failed to load certificate analytics"
      );
    }
  }
);

// ------------------ ✅ Feedback Analytics ------------------
export const fetchFeedbackAnalytics = createAsyncThunk(
  "analytics/fetchFeedbackAnalytics",
  async (
    { clinicId, mode = "daily", limit = 7 },
    { getState, rejectWithValue }
  ) => {
    try {
      const token =
        getState().auth?.accessToken ||
        localStorage.getItem("accessToken") ||
        localStorage.getItem("token");

      if (!token) return rejectWithValue("No authentication token found");

      const res = await axiosInstance.get(
        `${API_URL}/api/clinic/analytics/feedback?clinicId=${clinicId}&mode=${mode}&limit=${limit}`,
        {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        }
      );

      return res.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to load feedback analytics"
      );
    }
  }
);

// ------------------ ✅ Growth Analytics (NEW) ------------------
export const fetchGrowthAnalytics = createAsyncThunk(
  "analytics/fetchGrowthAnalytics",
  async ({ clinicId, mode = "quarterly" }, { getState, rejectWithValue }) => {
    try {
      const token =
        getState().auth?.accessToken ||
        localStorage.getItem("accessToken") ||
        localStorage.getItem("token");

      if (!token) return rejectWithValue("No authentication token found");

      const res = await axiosInstance.get(
        `${API_URL}/api/clinic/analytics/growth?clinicId=${clinicId}&mode=${mode}`,
        {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        }
      );

      // Response structure: { success, analytics: {...} }
      return res.data.analytics;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to load growth analytics"
      );
    }
  }
);

// ------------------ Combined Analytics Slice ------------------
const analyticsSlice = createSlice({
  name: "analytics",
  initialState: {
    timeFrame: "daily",
    metrics: {
      daily: {},
      weekly: {},
      monthly: {},
    },
    advancedMetrics: {
      daily: {},
      weekly: {},
      monthly: {},
    },

    clinicAnalytics: null,
    prescriptionAnalytics: null,
    financeAnalytics: null,
    certificateAnalytics: null,
    feedbackAnalytics: null,
    growthAnalytics: null, // ✅ NEW FIELD
    loading: {
      clinic: false,
      prescription: false,
      finance: false,
      feedback: false,
      growth: false,
    },

    error: null,
  },
  reducers: {
    setTimeFrame: (state, action) => {
      state.timeFrame = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // ---- Basic Analytics ----
      .addCase(fetchAnalyticsData.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchAnalyticsData.fulfilled, (state, action) => {
        state.loading = false;
        const { timeFrame, data } = action.payload;
        state.metrics[timeFrame] = data;
      })
      .addCase(fetchAnalyticsData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // ---- Clinic Analytics ----
      .addCase(fetchClinicAnalytics.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchClinicAnalytics.fulfilled, (state, action) => {
        state.loading = false;
        state.clinicAnalytics = action.payload;
      })
      .addCase(fetchClinicAnalytics.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // ---- Prescription Analytics ----
      .addCase(fetchPrescriptionAnalytics.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchPrescriptionAnalytics.fulfilled, (state, action) => {
        state.loading = false;
        state.prescriptionAnalytics = action.payload;
      })
      .addCase(fetchPrescriptionAnalytics.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // ---- Finance Analytics ----
      .addCase(fetchFinanceAnalytics.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchFinanceAnalytics.fulfilled, (state, action) => {
        state.loading = false;
        state.financeAnalytics = action.payload;
      })
      .addCase(fetchFinanceAnalytics.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // ---- Certificate Analytics ----
      .addCase(fetchCertificateAnalytics.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCertificateAnalytics.fulfilled, (state, action) => {
        state.loading = false;
        state.certificateAnalytics = action.payload;
      })
      .addCase(fetchCertificateAnalytics.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // ---- Feedback Analytics ----
      .addCase(fetchFeedbackAnalytics.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchFeedbackAnalytics.fulfilled, (state, action) => {
        state.loading = false;
        state.feedbackAnalytics = action.payload;
      })
      .addCase(fetchFeedbackAnalytics.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // ---- ✅ Growth Analytics ----
      .addCase(fetchGrowthAnalytics.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchGrowthAnalytics.fulfilled, (state, action) => {
        state.loading = false;
        state.growthAnalytics = action.payload;
      })
      .addCase(fetchGrowthAnalytics.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { setTimeFrame } = analyticsSlice.actions;
export default analyticsSlice.reducer;

