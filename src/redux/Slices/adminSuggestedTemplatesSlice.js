import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../utils/axiosInstance";

/* ─────────────────────────────────────────────
   HELPER: Map Admin API → UI Template Shape
───────────────────────────────────────────── */
const mapAdminTemplates = (apiData = []) =>
  apiData.map((item) => {
    const template = item.templates?.[0] || {};
    const history = template.clinicalHistory || {};
    const plan = template.treatmentPlan || {};
    console.log("item", item)

    return {
      _id: item._id,
      templateName: item.templateName || "Untitled Template",
      disease: item.disease || "",
      system: item.system || "",
      category: item.system || "General",
      usage: "Admin",
      tags: item.tags,

      diagnosis: history.diagnosis || {},
      chiefComplaint: history.chiefComplaint || "",
      investigations: history.investigations || "",

      advice: plan.lifestyleAdvice?.text || "",
      adviceImages: plan.lifestyleAdvice?.images || [],
      advicePdfs: plan.lifestyleAdvice?.pdfs || [],
      lifestyleText: plan.lifestyleAdvice?.text || "",

      prescription:
        plan.medicines?.map((p, index) => ({
          serial: p.serial || index + 1,
           brandName: p.defaultBrandName || "",
            medicineName: p.medicineName || "",
            route: p.route || "",
            dosage: p.dosage || "",
            duration: p.duration || "",
            frequency:p.frequency || "",
            instructions: p.instructions || "",
            form: p.form || "",
            timings:p.timings || ""
        })) || [],


      procedures: plan.procedures || "",
      referrals: plan.referrals || "",
      isPersonal: false,
    };
  });

/* ─────────────────────────────────────────────
   FETCH
───────────────────────────────────────────── */
export const fetchSuggestedAdminTemplates = createAsyncThunk(
  "adminSuggestedTemplates/fetch",
  async (status, { getState, rejectWithValue }) => {
    try {
      const { auth: { accessToken } } = getState();
      if (!accessToken) return rejectWithValue("Auth token missing");

      const res = await axiosInstance.get(`/api/doctor/prescriptions/suggestedTemplates?status=${status}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      if (!res.data?.success) throw new Error("Fetch failed");
      return mapAdminTemplates(res.data.data);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

/* ─────────────────────────────────────────────
   UPDATE
───────────────────────────────────────────── */
export const updateDoctorSuggestedTemplate = createAsyncThunk(
  "adminSuggestedTemplates/update",
  async ({ templateId, clinicId, payload }, { getState, rejectWithValue }) => {
    try {
      const { auth: { accessToken } } = getState();
      if (!accessToken) return rejectWithValue("Auth token missing");

      const res = await axiosInstance.put(
        `/api/doctor/prescriptions/suggestedTemplates/${templateId}?clinicId=${clinicId}`,
        payload,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );

      if (!res.data?.success) throw new Error("Update failed");
      return mapAdminTemplates([res.data.data])[0];
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

/* ─────────────────────────────────────────────
   CREATE
───────────────────────────────────────────── */
export const createDoctorSuggestedTemplate = createAsyncThunk(
  "adminSuggestedTemplates/create",
  async ({ clinicId, payload }, { getState, rejectWithValue }) => {
    try {
      const { auth: { accessToken } } = getState();
      if (!accessToken) return rejectWithValue("Auth token missing");

      const res = await axiosInstance.post(
        `/api/doctor/prescriptions/request?clinicId=${clinicId}`,
        payload,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );

      if (!res.data?.success) throw new Error("Create failed");
      return mapAdminTemplates([res.data.data])[0];
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

/* ─────────────────────────────────────────────
   DELETE
───────────────────────────────────────────── */
export const deleteDoctorSuggestedTemplate = createAsyncThunk(
  "adminSuggestedTemplates/delete",
  async ({ templateId, clinicId }, { getState, rejectWithValue }) => {
    try {
      const { auth: { accessToken } } = getState();
      if (!accessToken) return rejectWithValue("Auth token missing");

      const res = await axiosInstance.delete(
        `/api/doctor/prescriptions/suggestedTemplates/${templateId}?clinicId=${clinicId}`,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );

      if (!res.data?.success) throw new Error("Delete failed");
      return templateId;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

/* ─────────────────────────────────────────────
   SLICE
───────────────────────────────────────────── */
const adminSuggestedTemplatesSlice = createSlice({
  name: "adminSuggestedTemplates",
  initialState: {
    templates: [],
    loading: false,
    error: null,
  },
  reducers: {
    clearSuggestedAdminTemplates: (state) => {
      state.templates = [];
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // FETCH
      .addCase(fetchSuggestedAdminTemplates.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchSuggestedAdminTemplates.fulfilled, (state, action) => {
        state.loading = false;
        state.templates = action.payload;
      })
      .addCase(fetchSuggestedAdminTemplates.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // UPDATE
      .addCase(updateDoctorSuggestedTemplate.fulfilled, (state, action) => {
        state.loading = false;
        state.templates = state.templates.map((t) =>
          t._id === action.payload._id ? action.payload : t
        );
      })

      // CREATE
      .addCase(createDoctorSuggestedTemplate.fulfilled, (state, action) => {
        state.templates.unshift(action.payload);
      })

      // DELETE
      .addCase(deleteDoctorSuggestedTemplate.fulfilled, (state, action) => {
        state.templates = state.templates.filter(
          (t) => t._id !== action.payload
        );
      });
  },
});

export const { clearSuggestedAdminTemplates } =
  adminSuggestedTemplatesSlice.actions;

export default adminSuggestedTemplatesSlice.reducer;