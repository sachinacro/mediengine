import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../utils/axiosInstance";
import { API_URL } from "../../utils/baseurl";

/* ==================== Helpers ==================== */
const getAuthToken = (getState) =>
  getState?.().auth?.token ||
  localStorage.getItem("accessToken") ||
  localStorage.getItem("token") ||
  null;

const buildAuthHeaders = (token, extra = {}) => {
  const headers = { ...extra };
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
};

const normalizeServicesForSave = (services) => {
  if (!Array.isArray(services)) return [];
  return services.map((s) => ({
    ...(s._id && { _id: s._id }),
    name: s.name || "",
    category: s.category || "Procedure",
    defaultAmount:
      s.defaultAmount !== undefined
        ? Number(s.defaultAmount)
        : s.amount !== undefined
          ? Number(s.amount)
          : 0,
  }));
};

const normalizeServiceFromResponse = (s) => ({
  ...s,
  defaultAmount:
    s?.defaultAmount !== undefined
      ? Number(s.defaultAmount)
      : s?.amount !== undefined
        ? Number(s.amount)
        : 0,
});

const normalizeBillingResponse = (data) => {
  // API might return the object directly, or { ok: true, data: {...} }, or { data: {...} }
  const payload = data?.data ? data.data : data || {};

  // Normalize consultation fees
  let consultationFees = { consultationFee: null, followUpFee: null };
  if (
    typeof payload?.consultationFees === "object" &&
    payload.consultationFees
  ) {
    consultationFees.consultationFee =
      payload.consultationFees.consultationFee !== undefined
        ? Number(payload.consultationFees.consultationFee)
        : null;
    consultationFees.followUpFee =
      payload.consultationFees.followUpFee !== undefined
        ? Number(payload.consultationFees.followUpFee)
        : null;
  } else if (payload?.defaultConsultationFee !== undefined) {
    // some responses may use defaultConsultationFee as a number
    consultationFees.consultationFee = Number(payload.defaultConsultationFee);
  }
  const services = Array.isArray(payload?.services)
    ? payload.services.map(normalizeServiceFromResponse)
    : [];

  const tax = payload?.tax
    ? {
        enabled: !!payload.tax.enabled,
        gstPercent:
          payload.tax.gstPercent !== undefined &&
          payload.tax.gstPercent !== null
            ? Number(payload.tax.gstPercent)
            : null,
      }
    : { enabled: false, gstPercent: null };

  const paymentMethods = payload?.paymentMethods
    ? {
        cash: !!payload.paymentMethods.cash,
        upi: !!payload.paymentMethods.upi,
        card: !!payload.paymentMethods.card,
        insurance: !!payload.paymentMethods.insurance,
      }
    : { cash: false, upi: false, card: false, insurance: false };

  const discountPercent =
    payload?.discountPercent !== undefined && payload?.discountPercent !== null
      ? Number(payload.discountPercent)
      : null;

  return {
    ...payload,
    tax,
    paymentMethods,
    services,
    discountPercent,
    consultationFees,
  };
};

/* ==================== Thunks ==================== */

export const saveBillingSettings = createAsyncThunk(
  "billing/saveBillingSettings",
  async ({ clinicId, billingData }, { getState, rejectWithValue }) => {
    try {
      const token = getAuthToken(getState);

      if (!token) return rejectWithValue("No authentication token found");
      if (!clinicId) return rejectWithValue("Clinic ID is missing");

      // Defensive copy
      const payload = { ...(billingData || {}) };

      // If services arrived as a JSON string from some form, try parse it
      if (payload?.services && typeof payload.services === "string") {
        try {
          payload.services = JSON.parse(payload.services);
        } catch (e) {
          payload.services = [];
        }
      }

      // Ensure services is an array and normalized
      if (!Array.isArray(payload.services)) payload.services = [];
      payload.services = normalizeServicesForSave(payload.services);

      // Convert numeric fields explicitly
      if (
        payload.discountPercent !== undefined &&
        payload.discountPercent !== null
      )
        payload.discountPercent = Number(payload.discountPercent);

      if (
        payload.tax &&
        payload.tax.gstPercent !== undefined &&
        payload.tax.gstPercent !== null
      )
        payload.tax.gstPercent = Number(payload.tax.gstPercent);

      console.log("GST IN PAYLOAD 👉", payload.tax.gstPercent);

      const response = await axiosInstance.put(
        `${API_URL}/api/billing-settings/${clinicId}`,
        payload,
        {
          headers: buildAuthHeaders(token, {
            "Content-Type": "application/json",
          }),
          withCredentials: true,
        },
      );

      return normalizeBillingResponse(response.data);
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message ||
          error?.response?.data?.error ||
          (error.response && JSON.stringify(error.response.data)) ||
          error.message ||
          "Failed to update billing settings",
      );
    }
  },
);

export const getBillingSettings = createAsyncThunk(
  "billing/getBillingSettings",
  async (clinicId, { getState, rejectWithValue }) => {
    try {
      const token = getAuthToken(getState);

      if (!token) return rejectWithValue("No authentication token found");
      if (!clinicId) return rejectWithValue("Clinic ID is missing");

      const response = await axiosInstance.get(
        `${API_URL}/api/billing-settings/${clinicId}`,
        {
          headers: buildAuthHeaders(token),
          withCredentials: true,
        },
      );

      return normalizeBillingResponse(response.data);
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message ||
          error?.response?.data?.error ||
          error.message ||
          "Failed to fetch billing settings",
      );
    }
  },
);

export const getActivePatients = createAsyncThunk(
  "billing/getActivePatients",
  async (
    { clinicId, type = "daily", date, startDate, endDate },
    { getState, rejectWithValue },
  ) => {
    try {
      const token = getAuthToken(getState);

      if (!token) return rejectWithValue("No authentication token found");
      if (!clinicId) return rejectWithValue("Clinic ID is missing");

      const params = { clinicId };

      // DAILY / WEEKLY / RANGE logic
      if (type) params.type = type;
      if (date) params.date = date;
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const response = await axiosInstance.get(
        `${API_URL}/api/dashboard/active-patients`,
        {
          params,
          headers: buildAuthHeaders(token),
          withCredentials: true,
        },
      );

      const rawData = response.data;

      // Normalize response safely
      let patients = [];
      if (Array.isArray(rawData)) {
        patients = rawData;
      } else if (Array.isArray(rawData?.data)) {
        patients = rawData.data;
      } else if (Array.isArray(rawData?.patients)) {
        patients = rawData.patients;
      }

      return {
        type,
        date,
        startDate,
        endDate,
        patients,
      };
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message ||
          error?.response?.data?.error ||
          error.message ||
          "Failed to fetch active patients",
      );
    }
  },
);

export const generateBill = createAsyncThunk(
  "billing/generateBill",
  async (
    {
      clinicId,
      appointmentId,
      services = [],
      discount = 0,
      paymentMethod = "cash",
      status = "paid",
      idempotencyKey = null, // optional
    },
    { getState, rejectWithValue },
  ) => {
    try {
      const token = getAuthToken(getState);

      if (!token) return rejectWithValue("No authentication token found");
      if (!clinicId) return rejectWithValue("Clinic ID missing");
      if (!appointmentId) return rejectWithValue("Appointment ID missing");

      const payload = {
        appointmentId,
        services: (Array.isArray(services) ? services : []).map((s) => ({
          ...(s._id && { _id: s._id }),
          name: s.name,
          ...(s.category && { category: s.category }),
          ...(s.defaultAmount !== undefined && {
            defaultAmount: Number(s.defaultAmount),
          }),
          quantity: s.quantity ?? 1,
          ...(s.customAmount !== undefined && {
            customAmount: Number(s.customAmount),
          }),
        })),
        discount: Number(discount) || 0,
        paymentMethod: (paymentMethod || "cash").toLowerCase(),
        status: (status || "paid").toLowerCase(),
      };

      const extraHeaders = { "Content-Type": "application/json" };
      if (idempotencyKey) extraHeaders["Idempotency-Key"] = idempotencyKey;

      const response = await axiosInstance.post(
        `${API_URL}/api/reception/billing/generate`,
        payload,
        {
          params: { clinicId },
          headers: buildAuthHeaders(token, extraHeaders),
          withCredentials: true,
        },
      );

      return response.data;
    } catch (err) {
      return rejectWithValue(
        err?.response?.data?.message ||
          err?.response?.data?.error ||
          err.message ||
          "Failed to generate bill",
      );
    }
  },
);

export const downloadBillPdf = createAsyncThunk(
  "billing/downloadBillPdf",
  async ({ billId, clinicId }, { getState, rejectWithValue }) => {
    try {
      const token = getAuthToken(getState);
      if (!token) return rejectWithValue("No authentication token found");

      const response = await axiosInstance.get(
        `${API_URL}/api/reception/billing/pdf/${billId}`,
        {
          params: { clinicId },
          headers: buildAuthHeaders(token, { Accept: "application/pdf" }),
          responseType: "blob",
          withCredentials: true,
        },
      );

      const blob = new Blob([response.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);

      // Prefer opening in the same tab where possible; fallback to trigger download
      try {
        window.open(url, "_blank");
      } catch (e) {
        const a = document.createElement("a");
        a.href = url;
        a.download = `bill-${billId}.pdf`;
        document.body.appendChild(a);
        a.click();
        a.remove();
      }

      setTimeout(() => window.URL.revokeObjectURL(url), 10000);

      return { success: true };
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message ||
          error.message ||
          "Failed to open bill PDF",
      );
    }
  },
);

export const getLedger = createAsyncThunk(
  "billing/getLedger",
  async (
    { uhid, clinicId: overrideClinicId },
    { getState, rejectWithValue },
  ) => {
    try {
      const token = getAuthToken(getState);

      if (!token)
        return rejectWithValue(
          "Authorization token missing. Please login again.",
        );

      const clinicId =
        overrideClinicId ||
        getState().clinic?.currentClinic?.id ||
        getState().clinic?.currentClinic?._id ||
        getState().auth?.user?.clinicId ||
        localStorage.getItem("selectedClinicId") ||
        localStorage.getItem("clinicId");

      if (!clinicId)
        return rejectWithValue(
          "Clinic ID is required to fetch billing ledger.",
        );

      if (!uhid || (typeof uhid === "string" && uhid.trim() === ""))
        return rejectWithValue("UHID is required to search billing ledger.");

      const response = await axiosInstance.get(
        `${API_URL}/api/reception/billing/ledger`,
        {
          params: {
            uhid: typeof uhid === "string" ? uhid.trim() : uhid,
            clinicId,
          },
          headers: buildAuthHeaders(token),
          withCredentials: true,
        },
      );

      return response.data;
    } catch (err) {
      return rejectWithValue(
        err?.response?.data?.message ||
          err?.response?.data?.error ||
          err.message ||
          "Failed to fetch billing ledger",
      );
    }
  },
);

/* ==================== Slice ==================== */
const billingSlice = createSlice({
  name: "billing",
  initialState: {
    billingSettings: null,
    activePatients: [],
    loading: false,
    error: null,
    message: null,
    activePatientsLoading: false,
    activePatientsError: null,
    pdfLoading: false,
    pdfError: null,

    ledger: null,
    ledgerLoading: false,
    ledgerError: null,
  },
  reducers: {
    clearBillingMessage: (state) => {
      state.error = null;
      state.message = null;
      state.activePatientsError = null;
      state.pdfError = null;
    },
    updateActivePatient: (state, action) => {
      const { appointmentId, bill } = action.payload || {};
      if (!appointmentId) return;

      const idx = state.activePatients.findIndex(
        (p) => p.appointmentId === appointmentId || p._id === appointmentId,
      );

      if (idx >= 0) {
        state.activePatients[idx] = {
          ...state.activePatients[idx],
          billNumber: bill?.billNumber || "-",
          totalAmount: bill?.totalAmount || 0,
          discount: bill?.discount || 0,
          paymentMethod: bill?.paymentMethod || "-",
          status: bill?.status || "paid",
          services: bill?.services || [],
          billId: bill?.billId || bill?._id,
        };
      }
    },
    clearLedger(state) {
      state.ledger = null;
      state.ledgerLoading = false;
      state.ledgerError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Save & Get Settings
      .addCase(saveBillingSettings.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.message = null;
      })
      .addCase(saveBillingSettings.fulfilled, (state, action) => {
        state.loading = false;
        state.billingSettings = action.payload;
        state.message = "Settings saved!";
      })
      .addCase(saveBillingSettings.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(getBillingSettings.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getBillingSettings.fulfilled, (state, action) => {
        state.loading = false;
        state.billingSettings = action.payload;
      })
      .addCase(getBillingSettings.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Active Patients
      .addCase(getActivePatients.pending, (state) => {
        state.activePatientsLoading = true;
        state.activePatientsError = null;
      })
      .addCase(getActivePatients.fulfilled, (state, action) => {
        state.activePatientsLoading = false;
        state.activePatients = action.payload?.patients || [];
      })
      .addCase(getActivePatients.rejected, (state, action) => {
        state.activePatientsLoading = false;
        state.activePatientsError = action.payload;
      })

      // Generate Bill
      .addCase(generateBill.pending, (state) => {
        state.loading = true;
      })
      .addCase(generateBill.fulfilled, (state, action) => {
        state.loading = false;
        state.message = "Bill generated!";
      })
      .addCase(generateBill.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Download PDF
      .addCase(downloadBillPdf.pending, (state) => {
        state.pdfLoading = true;
        state.pdfError = null;
      })
      .addCase(downloadBillPdf.fulfilled, (state) => {
        state.pdfLoading = false;
      })
      .addCase(downloadBillPdf.rejected, (state, action) => {
        state.pdfLoading = false;
        state.pdfError = action.payload;
      })
      // Ledger cases
      .addCase(getLedger.pending, (state) => {
        state.ledgerLoading = true;
        state.ledgerError = null;
      })
      .addCase(getLedger.fulfilled, (state, action) => {
        state.ledgerLoading = false;
        state.ledger = action.payload ?? null;
      })
      .addCase(getLedger.rejected, (state, action) => {
        state.ledgerLoading = false;
        state.ledgerError =
          action.payload || action.error?.message || "Failed to load ledger";
      });
  },
});

export const { clearBillingMessage, updateActivePatient, clearLedger } =
  billingSlice.actions;
export default billingSlice.reducer;
