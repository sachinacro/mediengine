// clinicSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance, { setAuthHeader } from "../../utils/axiosInstance";
import { API_URL } from "../../utils/baseurl";

// ---------- NEW: fetchClinics thunk ----------

export const fetchClinics = createAsyncThunk(
  "clinic/fetchClinics",
  async (_, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.token || localStorage.getItem("token");

      if (!token) {
        return rejectWithValue("No authentication token found");
      }

      const response = await axiosInstance.get(`${API_URL}/api/clinic`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        withCredentials: true,
      });

      console.log("✅ Fetch Clinics Response:", response.data);
      return response.data;
    } catch (err) {
      console.error("❌ Fetch Clinics Error:", err);
      return rejectWithValue(
        err.response?.data?.error || err.message || "Failed to fetch clinics"
      );
    }
  }
);

export const fetchClinicById = createAsyncThunk(
  "clinic/fetchClinicById",
  async (clinicId, { getState, rejectWithValue }) => {
    try {
      const {
        auth: { accessToken },
      } = getState();
      const response = await axiosInstance.get(
        `${API_URL}/api/clinic/${clinicId}`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
          withCredentials: true,
        }
      );
      console.log("Fetch clinic response:", response.data);
      console.log("consultingHours:", response.data.clinic?.consultingHours);
      return response.data;
    } catch (error) {
      console.error("Fetch clinic error:", error);
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch clinic data"
      );
    }
  }
);

export const updateClinic = createAsyncThunk(
  "clinic/updateClinic",
  async ({ clinicId, clinicData }, { rejectWithValue }) => {
    // Accept either FormData or plain object
    const formData = new FormData();

    if (clinicData instanceof FormData) {
      clinicData.forEach((value, key) => {
        formData.append(key, value);
      });
    } else {
      Object.entries(clinicData || {}).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          formData.append(key, value);
        }
      });
    }

    // Helpful debug logging (keeps privacy — not printing token value)
    if (formData instanceof FormData) {
      const dataLog = {};
      for (const [key, value] of formData.entries()) {
        dataLog[key] =
          value instanceof File
            ? `[File: ${value.name}, Type: ${value.type}, Size: ${Math.round(
                value.size / 1024
              )} KB]`
            : value;
      }
      console.log("--- Redux Thunk: updateClinic Payload ---");
      console.log("Clinic ID:", clinicId);
      console.table(dataLog);
      console.log("--- End of Redux Thunk Payload Log ---");
    }

    try {
      // Ensure axiosInstance has a normalized token set.
      // We prefer 'token' then fallback to 'accessToken' to be robust.
      const rawToken =
        localStorage.getItem("token") || localStorage.getItem("accessToken");
      if (rawToken) {
        // setAuthHeader will normalize for you (imported from axiosInstance)
        setAuthHeader(rawToken);
      } else {
        // No token found — we let request go and server will respond 401
        console.warn(
          "updateClinic: no token found in localStorage ('token' or 'accessToken')."
        );
      }

      const response = await axiosInstance.put(
        `${API_URL}/api/clinic/${clinicId}`,
        formData,
        {
          skipAuthRedirect: true,
        }
      );

      console.log("Update Clinic Response:", response.data);
      return response.data;
    } catch (error) {
      console.error("updateClinic error:", error);
      // prefer server message when available
      const message =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message;
      return rejectWithValue(message);
    }
  }
);

// fix addClinic
export const addClinic = createAsyncThunk(
  "clinic/addClinic",
  async (clinicData, { getState, rejectWithValue }) => {
    try {
      const auth = getState().auth || {};
      // read all possible token names
      const token =
        auth.accessToken ||
        auth.token || // defensive: if other code uses `token`
        localStorage.getItem("token");

      const user = auth.user || null;
      const userId = user?.id || user?._id || null;

      if (!token || !userId) {
        return rejectWithValue("User not authenticated");
      }

      // optionally ensure axios has header
      // axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${token}`;

      const res = await axiosInstance.post(
        `${API_URL}/api/clinic`,
        clinicData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          withCredentials: true,
        }
      );

      console.log("✅ Add Clinic Response:", res.data);
      return res.data;
    } catch (err) {
      console.error("❌ Add Clinic Error:", err);
      return rejectWithValue(err.response?.data?.error || "Add clinic failed");
    }
  }
);

//Delete Clinic

export const deleteClinic = createAsyncThunk(
  "clinics/deleteClinic",
  async (clinicId, thunkAPI) => {
    try {
      const state = thunkAPI.getState();
      // check the keys your app uses (you use accessToken in the component)
      const token = state?.auth?.accessToken;
      // fallback to localStorage if your app stores it there
      localStorage.getItem("token"); // adjust path to your auth slice

      if (!token) {
        return thunkAPI.rejectWithValue({ message: "No auth token" });
      }

      const res = await fetch(
        `https://api.mediscript.in/api/clinic/${clinicId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      const text = await res.text();
      // Try to parse JSON if present
      let data;
      try {
        data = text ? JSON.parse(text) : {};
      } catch (e) {
        data = { message: text };
      }

      if (!res.ok) {
        // include server response if available
        return thunkAPI.rejectWithValue({
          status: res.status,
          message: data?.message || data || "Delete failed",
        });
      }

      // successful deletion: return clinicId so reducer knows which one to remove
      return { clinicId, meta: data };
    } catch (err) {
      return thunkAPI.rejectWithValue({
        message: err.message || "Network error",
      });
    }
  }
);

// ---------- NEW: updateDoctorProfile thunk ----------
export const updateDoctorProfile = createAsyncThunk(
  "clinic/updateDoctorProfile",
  // payload should be a FormData instance
  async (formData, { getState, rejectWithValue }) => {
    try {
      // try to get token from state then localStorage
      const token =
        getState().auth?.token ||
        localStorage.getItem("accessToken") ||
        localStorage.getItem("token");

      if (!token) {
        return rejectWithValue("No authentication token found");
      }

      const response = await axiosInstance.put(
        `${API_URL}/api/doctor/profile`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            // let axios set the correct multipart boundary
            "Content-Type": "multipart/form-data",
          },
          withCredentials: true,
        }
      );

      console.log("✅ updateDoctorProfile Response:", response.data);
      return response.data;
    } catch (err) {
      console.error("❌ updateDoctorProfile Error:", err);
      return rejectWithValue(
        err.response?.data?.error ||
          err.message ||
          "Failed to update doctor profile"
      );
    }
  }
);

export const clearMessage = createAsyncThunk(
  "clinic/clearMessage",
  async () => {
    return null;
  }
);

const clinicSlice = createSlice({
  name: "clinic",
  initialState: {
    clinics: [],
    loading: false,
    error: null,
    message: null,
    currentClinic: null,
  },
  reducers: {
    clearMessage: (state) => {
      state.message = null;
      state.error = null;
    },
    setCurrentClinic: (state, action) => {
      state.currentClinic = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchClinics.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchClinics.fulfilled, (state, action) => {
        state.loading = false;
        const clinicsData = Array.isArray(action.payload)
          ? action.payload
          : action.payload.clinics || [];

        // ✅ Keep the full object structure from backend
        state.clinics = clinicsData.map((clinic) => ({
          ...clinic,
          id: clinic._id || clinic.id,
        }));
      })

      .addCase(fetchClinics.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to fetch clinics";
      })
      .addCase(fetchClinicById.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.currentClinic = null;
      })
      .addCase(fetchClinicById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentClinic = action.payload.clinic || action.payload;
      })
      .addCase(fetchClinicById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to fetch clinic data";
        state.currentClinic = null;
      })
      .addCase(updateClinic.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateClinic.fulfilled, (state, action) => {
        state.loading = false;
        state.currentClinic = action.payload.clinic || action.payload;
        state.message = "Clinic updated successfully";
      })
      .addCase(updateClinic.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to update clinic";
      })
      .addCase(addClinic.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.message = null;
      })
      .addCase(addClinic.fulfilled, (state, action) => {
        state.loading = false;
        const clinic = action.payload.clinic || action.payload;

        // ✅ Keep full backend object (qrCodes, logoUrl, etc.)
        state.clinics.push({
          ...clinic,
          id: clinic._id || clinic.id,
        });

        state.message = "Clinic added successfully!";
      })

      .addCase(addClinic.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to add clinic";
      })
      .addCase(clearMessage.fulfilled, (state) => {
        state.message = null;
        state.error = null;
      })

      // --------------------------------------------------------
      // 🔥 ADDED DELETE CLINIC REDUCERS
      // --------------------------------------------------------
      .addCase(deleteClinic.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteClinic.fulfilled, (state, action) => {
        state.loading = false;
        const id = action.payload.clinicId;

        state.clinics = state.clinics.filter(
          (clinic) => clinic._id !== id && clinic.id !== id
        );

        state.message = "Clinic deleted successfully";
      })
      .addCase(deleteClinic.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to delete clinic";
      });
  },
});
export const { setCurrentClinic } = clinicSlice.actions;
export default clinicSlice.reducer;
