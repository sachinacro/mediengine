// src/redux/Slices/prescriptionSettingSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../utils/axiosInstance";
import { API_URL } from "../../utils/baseurl";

/* PUT: Save / Update Prescription Settings */
// export const savePrescriptionSettings = createAsyncThunk(
//   "prescription/saveSettings",
//   async ({ clinicId, settings }, { getState, rejectWithValue }) => {
//     try {
//       const token =
//         getState().auth?.token ||
//         localStorage.getItem("accessToken") ||
//         localStorage.getItem("token");

//       if (!token) {
//         return rejectWithValue("Authentication token not found");
//       }

//       const doctorId = getState().auth?.user?.id;

//       const payload = {
//         ...settings,
//         clinicId,
//         doctorId,
//       };

//       const response = await axiosInstance.put(
//         `${API_URL}/api/prescription-setting/${clinicId}`,
//         payload,
//         {
//           headers: {
//             Authorization: `Bearer ${token}`,
//             "Content-Type": "application/json",
//           },
//           withCredentials: true,
//         }
//       );

//       return response.data.settings || response.data;
//     } catch (error) {
//       return rejectWithValue(
//         error.response?.data?.error ||
//           error.response?.data?.message ||
//           error.message ||
//           "Failed to update prescription settings"
//       );
//     }
//   }
// );

export const savePrescriptionSettings = createAsyncThunk(
  "prescription/saveSettings",
  async ({ clinicId, settings }, { getState, rejectWithValue }) => {
    try {
      const token =
        getState().auth?.token ||
        localStorage.getItem("accessToken") ||
        localStorage.getItem("token");

      if (!token) {
        return rejectWithValue("Authentication token not found");
      }

      const doctorId = getState().auth?.user?.id;

      // 🔥 Create FormData instead of JSON
      const formData = new FormData();

      // Required IDs
      formData.append("clinicId", clinicId);
      if (doctorId) formData.append("doctorId", doctorId);

      // HEADER
      if (settings.header?.clinicName)
        formData.append("clinicName", settings.header.clinicName);
      if (settings.header?.doctorName)
        formData.append("doctorName", settings.header.doctorName);
      if (settings.header?.degree)
        formData.append("degree", settings.header.degree);
      if (settings.header?.specialization)
        formData.append("specialization", settings.header.specialization);
      if (settings.header?.regNumber)
        formData.append("regNumber", settings.header.regNumber);
      if (settings.header?.address)
        formData.append("address", settings.header.address);
      if (settings.header?.village)
        formData.append("village", settings.header.village);
      if (settings.header?.contact)
        formData.append("contact", settings.header.contact);

      if (settings.header?.address)
        formData.append("city", settings.header.city);

      if (settings.header?.address)
        formData.append("state", settings.header.state);

      // FOOTER
      if (settings.footer?.disclaimer)
        formData.append("disclaimer", settings.footer.disclaimer);
      if (settings.footer?.timings)
        formData.append("timings", settings.footer.timings);
      if (settings.footer?.qrPayment)
        formData.append("qrPayment", settings.footer.qrPayment);
      if (settings.footer?.qrFeedback)
        formData.append("qrFeedback", settings.footer.qrFeedback);
      if (settings.footer?.digitalSignature)
        formData.append("digitalSignature", settings.footer.digitalSignature);

      // LAYOUT
      if (settings.layout?.fontSize)
        formData.append("fontSize", settings.layout.fontSize);
      if (settings.layout?.language)
        formData.append("language", settings.layout.language);
      if (
        settings.layout?.spacing !== undefined &&
        settings.layout?.spacing !== null
      )
        formData.append("spacing", String(settings.layout.spacing));
      if (
        settings.layout?.margin !== undefined &&
        settings.layout?.margin !== null
      )
        formData.append("margin", String(settings.layout.margin));

      // OPTIONS (booleans → strings)
      if (settings.options?.showGenericName !== undefined)
        formData.append(
          "showGenericName",
          String(settings.options.showGenericName)
        );
      if (settings.options?.showBrandName !== undefined)
        formData.append(
          "showBrandName",
          String(settings.options.showBrandName)
        );
      if (settings.options?.autoLifestyleAdvice !== undefined)
        formData.append(
          "autoLifestyleAdvice",
          String(settings.options.autoLifestyleAdvice)
        );

      // 🔁 If you ever pass files from UI (File objects), you can do:
      // if (settings.headerLogoFile) formData.append("logo", settings.headerLogoFile);
      // if (settings.qrPaymentFile) formData.append("qrPayment", settings.qrPaymentFile);
      // if (settings.qrFeedbackFile) formData.append("qrFeedback", settings.qrFeedbackFile);

      const response = await axiosInstance.put(
        `${API_URL}/api/prescription-setting/${clinicId}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            // ❗ DON'T set Content-Type manually, browser will add correct boundary
          },
          withCredentials: true,
        }
      );

      return response.data.settings || response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.error ||
          error.response?.data?.message ||
          error.message ||
          "Failed to update prescription settings"
      );
    }
  }
);

/* GET: Fetch Prescription Settings */
export const fetchPrescriptionSettings = createAsyncThunk(
  "prescription/fetchSettings",
  async (clinicId, { getState, rejectWithValue }) => {
    try {
      // 1. Clinic ID validation
      if (!clinicId || clinicId.trim() === "") {
        return rejectWithValue("Clinic ID is missing or empty!");
      }

      // 2. Token
      const token =
        getState().auth?.token ||
        localStorage.getItem("accessToken") ||
        localStorage.getItem("token");

      if (!token) {
        return rejectWithValue("Login required. Token not found.");
      }

      // 3. API Call
      const response = await axiosInstance.get(
        `${API_URL}/api/prescription-setting/${clinicId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        }
      );

      // 4. Only return the settings object — ALWAYS!
      const settings = response.data?.settings || response.data;

      if (!settings || typeof settings !== "object") {
        return rejectWithValue("Invalid response: No settings data received");
      }

      return settings; // Clean, predictable output
    } catch (error) {
      // Better error message
      const msg =
        error.response?.data?.error ||
        error.response?.data?.message ||
        error.message ||
        "Network error";

      console.error("Prescription Settings Fetch Failed:", {
        clinicId,
        error: msg,
        status: error.response?.status,
      });

      return rejectWithValue(msg);
    }
  }
);

const prescriptionSettingSlice = createSlice({
  name: "prescription",
  initialState: {
    settings: null,
    loading: false,
    error: null,
    message: null,
  },
  reducers: {
    clearPrescriptionMessage: (state) => {
      state.message = null;
      state.error = null;
    },
    setLocalSettings: (state, action) => {
      state.settings = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // PUT
      .addCase(savePrescriptionSettings.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.message = null;
      })
      .addCase(savePrescriptionSettings.fulfilled, (state, action) => {
        state.loading = false;
        state.settings = action.payload; // Now 100% correct
        // state.message = "Settings saved successfully!";
      })
      .addCase(savePrescriptionSettings.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // FETCH
      .addCase(fetchPrescriptionSettings.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPrescriptionSettings.fulfilled, (state, action) => {
        state.loading = false;
        state.settings = action.payload; // Same clean shape
      })
      .addCase(fetchPrescriptionSettings.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearPrescriptionMessage, setLocalSettings } =
  prescriptionSettingSlice.actions;
export default prescriptionSettingSlice.reducer;
