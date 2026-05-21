import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../utils/axiosInstance";
import { API_URL } from "../../utils/baseurl";
// import { get, sum } from "lodash"; // Imported utilities from lodash, kept here
// import { act } from "react"; // Imported react utility, kept here


export const createClinicBackup = createAsyncThunk(
  "backup/createClinicBackup",
  async (clinicId, { getState, rejectWithValue }) => {
    try {
      const token =
        getState().auth?.token ||
        localStorage.getItem("accessToken") ||
        localStorage.getItem("token");

      if (!token) return rejectWithValue("No authentication token found");

      const res = await axiosInstance.post(
        `${API_URL}/api/clinic/${clinicId}/backupp`,
        { includePdf: true }, // ✅ FIXED: send correct body
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          withCredentials: true,
        }
      );

      return res.data.backup;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Backup creation failed"
      );
    }
  }
);


export const getClinicBackup = createAsyncThunk(
  "backup/getClinicBackup",
  async (clinicId, { getState, rejectWithValue }) => {
    try {
      const token =
        getState().auth?.token ||
        localStorage.getItem("accessToken") ||
        localStorage.getItem("token");

      if (!token) return rejectWithValue("No authentication token found");

      const res = await axiosInstance.get(
        `${API_URL}/api/clinic/${clinicId}/backupsp`,
        {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        }
      );

      // API returns: { ok: true, backups: [ ... ] }
      return res.data.backups;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Backup fetch failed"
      );
    }
  }
);


export const getDoctorProfile = createAsyncThunk(
  "doctor/getDoctorProfile",
  async (_, { getState, rejectWithValue }) => {
    try {
      const token =
        getState()?.auth?.token ||
        localStorage.getItem("accessToken") ||
        localStorage.getItem("token");

      if (!token) return rejectWithValue("No authentication token found");

      const res = await axiosInstance.get(`${API_URL}/api/doctor/profile`, {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true,
      });

      return res.data.doctor;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Failed to fetch doctor profile"
      );
    }
  }
);


export const updateDoctorProfile = createAsyncThunk(
  "doctor/updateDoctorProfile",
  async (profileData, { getState, rejectWithValue }) => {
    try {
      const token =
        getState()?.auth?.token ||
        localStorage.getItem("accessToken") ||
        localStorage.getItem("token");

      if (!token) return rejectWithValue("No authentication token found");

      const res = await axiosInstance.put(
        `${API_URL}/api/doctor/profile`,
        profileData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          withCredentials: true,
        }
      );

      return res.data.doctor;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Failed to update doctor profile"
      );
    }
  }
);


export const downloadClinicBackup = createAsyncThunk(
  "backup/downloadClinicBackup",
  async ({ clinicId, backupId }, { getState, rejectWithValue }) => {
    try {
      const token =
        getState()?.auth?.token ||
        localStorage.getItem("accessToken") ||
        localStorage.getItem("token");

      if (!token) return rejectWithValue("No authentication token found");
      if (!clinicId || !backupId)
        return rejectWithValue("Clinic ID or Backup ID missing");

      const res = await axiosInstance.get(
        `${API_URL}/api/clinic/${clinicId}/backup/${backupId}/download`,
        {
          headers: { Authorization: `Bearer ${token}` },
          responseType: "blob",
          withCredentials: true,
        }
      );

      // Handle the file download in the browser
      const blob = new Blob([res.data], { type: res.headers["content-type"] });
      const url = window.URL.createObjectURL(blob);
      const filename = res.headers["content-disposition"]
        ? res.headers["content-disposition"]
            .split("filename=")[1]
            .replace(/"/g, "")
        : `backup_${backupId}.zip`;

      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);

      return { success: true, filename };
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Failed to download backup"
      );
    }
  }
);


export const downloadBackupFile = createAsyncThunk(
  "backup/downloadBackupFile",
  async ({ clinicId, fileName }, { getState, rejectWithValue }) => {
    try {
      const token =
        getState().auth?.token ||
        localStorage.getItem("accessToken") ||
        localStorage.getItem("token");

      if (!token) return rejectWithValue("No authentication token found");

      // Prevent undefined filename call
      if (!fileName || fileName === "undefined")
        return rejectWithValue("Backup filename missing. Cannot download.");

      const res = await axiosInstance.get(
        `${API_URL}/api/clinic/${clinicId}/backup/${fileName}/downloadp`,
        {
          headers: { Authorization: `Bearer ${token}` },
          responseType: "blob",
          withCredentials: true,
        }
      );

      return {
        fileBlob: res.data,
        fileName,
      };
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Backup download failed"
      );
    }
  }
);


// export const fetchClinicFeedback = createAsyncThunk(
//   "backup/fetchClinicFeedback",
//   async (clinicId, { getState, rejectWithValue }) => {
//     try {
//       const token =
//         getState().auth?.token ||
//         localStorage.getItem("accessToken") ||
//         localStorage.getItem("token");

//       if (!token) return rejectWithValue("No authentication token found");
//       if (!clinicId) return rejectWithValue("Clinic ID is missing");

//       const url = `${API_URL}/api/feedback/${clinicId}/feedback/all`;

//       const response = await axiosInstance.get(url, {
//         headers: { Authorization: `Bearer ${token}` },
//       });

//       return response.data.feedback || [];
//     } catch (error) {
//       return rejectWithValue(
//         error.response?.data?.message || "Failed to fetch clinic feedback"
//       );
//     }
//   }
// );

export const fetchClinicFeedback = createAsyncThunk(
  "backup/fetchClinicFeedback",
  async (clinicId, { getState, rejectWithValue }) => {
    try {
      const token =
        getState().auth?.token ||
        localStorage.getItem("accessToken") ||
        localStorage.getItem("token");

      if (!token) return rejectWithValue("No authentication token found");
      if (!clinicId) return rejectWithValue("Clinic ID is missing");

      const url = `${API_URL}/api/feedback/${clinicId}/feedback/all`;

      const response = await axiosInstance.get(url, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // ✅ This matches your curl response: { message, feedback: [...] }
      return response.data.feedback || [];
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch clinic feedback"
      );
    }
  }
);


export const fetchFeedbackStats = createAsyncThunk(
  "backup/fetchFeedbackStats",
  async (clinicId, { getState, rejectWithValue }) => {
    try {
      const token =
        getState().auth?.token ||
        localStorage.getItem("accessToken") ||
        localStorage.getItem("token");

      if (!token) return rejectWithValue("No authentication token found");
      if (!clinicId) return rejectWithValue("Clinic ID is missing");

      const url = `${API_URL}/api/feedback/${clinicId}/feedback/stats`;

      const response = await axiosInstance.get(url, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // response.data = { message: "Stats fetched", stats: { ... } }
      return response.data.stats; // { _id, avgRating, totalFeedback }
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch feedback statistics"
      );
    }
  }
);


export const fetchOrCreateFeedbackQR = createAsyncThunk(
  "backup/fetchOrCreateFeedbackQR",
  async (clinicId, { getState, rejectWithValue }) => {
    try {
      const token =
        getState().auth?.token ||
        localStorage.getItem("accessToken") ||
        localStorage.getItem("token");

      if (!token) return rejectWithValue("No authentication token found");
      if (!clinicId) return rejectWithValue("Clinic ID is missing");

      // 🔥 FIX: Prevent caching → always fresh call
      const url = `${API_URL}/api/feedback/${clinicId}/my-feedback-qr?ts=${Date.now()}`;

      const response = await axiosInstance.get(url, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const qr = response.data?.feedbackQR;

      if (!qr) {
        return rejectWithValue("No QR generated by server");
      }

      // Extra safety: prevent undefined/null issues
      return qr;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to fetch or generate QR"
      );
    }
  }
);

// ======================================================================
// ========== SUBMIT FEEDBACK ===========================================
// ======================================================================
// export const submitFeedback = createAsyncThunk(
//   "backup/submitFeedback",
//   async (
//     { clinicId, rating, comment, patientName },
//     { getState, rejectWithValue }
//   ) => {
//     try {
//       const token =
//         getState().auth?.token ||
//         localStorage.getItem("accessToken") ||
//         localStorage.getItem("token");

//       if (!token) return rejectWithValue("No authentication token found");
//       if (!clinicId) return rejectWithValue("Clinic ID is missing");

//       const payload = {
//         rating: Number(rating),
//         comment: comment.trim(),
//         patientName: patientName.trim(),
//       };

//       const url = `${API_URL}/api/feedback/${clinicId}/feedback`;

//       const response = await axiosInstance.post(url, payload, {
//         headers: {
//           Authorization: `Bearer ${token}`,
//           "Content-Type": "application/json",
//         },
//       });
//       return response.data;
//     } catch (error) {
//       return rejectWithValue(
//         error.response?.data?.message || "Failed to submit feedback"
//       );
//     }
//   }
// );

export const submitFeedback = createAsyncThunk(
  "backup/submitFeedback",
  async (
    { clinicId, rating, comment, patientName },
    { getState, rejectWithValue }
  ) => {
    try {
      let finalClinicId = clinicId;

      // From Redux if not passed
      if (!finalClinicId) {
        finalClinicId = getState()?.backup?.clinicId;
      }

      // From localStorage as last fallback
      if (!finalClinicId) {
        finalClinicId = localStorage.getItem("selectedClinicId");
      }

      if (!finalClinicId) {
        return rejectWithValue("Clinic ID is missing");
      }

      const payload = {
        rating: Number(rating),
        comment: comment.trim(),
        patientName: patientName.trim(),
      };

      const url = `${API_URL}/api/feedback/${finalClinicId}/feedback`;

      const response = await axiosInstance.post(url, payload);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to submit feedback"
      );
    }
  }
);

// ======================================================================
// ========== FETCH FEEDBACK STATISTICS ================================
// ======================================================================

// ======================================================================
// ========== SLICE =====================================================
// ======================================================================
const backupSlice = createSlice({
  name: "backup",
  initialState: {
    backupData: null,
    doctorProfile: null,
    backupList: [],
    downloadedFile: null,

    loading: false,
    error: null,
    message: null,
    downloading: false,
    downloadError: null,

    // Feedback-related state
    feedbackList: [],
    feedbackStats: null,
    feedbackLoading: false,
    feedbackError: null,

    submitFeedbackStatus: null,
    submitFeedbackError: null,
    submitFeedbackLoading: false,

    // QR Code state
    feedbackQRUrl: null,
    qrLoading: false,
    qrError: null,
  },

  reducers: {
    clearDoctorMessage: (state) => {
      state.error = null;
      state.message = null;
    },
  },

  extraReducers: (builder) => {
    builder
      // ========== CREATE BACKUP ==========
      .addCase(createClinicBackup.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createClinicBackup.fulfilled, (state, action) => {
        state.loading = false;
        state.backupData = action.payload;
        state.message = "Backup created successfully";
        if (action.payload) {
          state.backupList = [action.payload, ...state.backupList];
        }
      })
      .addCase(createClinicBackup.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // ========== GET BACKUP LIST ==========
      .addCase(getClinicBackup.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getClinicBackup.fulfilled, (state, action) => {
        state.loading = false;
        state.backupList = action.payload || [];
      })
      .addCase(getClinicBackup.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // ========== GET DOCTOR PROFILE ==========
      .addCase(getDoctorProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getDoctorProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.doctorProfile = action.payload;
      })
      .addCase(getDoctorProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // ========== UPDATE DOCTOR PROFILE ==========
      .addCase(updateDoctorProfile.pending, (state) => {
        state.loading = true;
      })
      .addCase(updateDoctorProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.doctorProfile = action.payload;
        state.message = "Profile updated successfully";
      })
      .addCase(updateDoctorProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // ========== DOWNLOAD BACKUP (OLD) ==========
      .addCase(downloadClinicBackup.pending, (state) => {
        state.downloading = true;
        state.downloadError = null;
      })
      .addCase(downloadClinicBackup.fulfilled, (state, action) => {
        state.downloading = false;
        state.message = `Download successful: ${action.payload.filename}`;
      })
      .addCase(downloadClinicBackup.rejected, (state, action) => {
        state.downloading = false;
        state.downloadError = action.payload;
      })

      // ========== DOWNLOAD BACKUP FILE (NEW) ==========
      .addCase(downloadBackupFile.pending, (state) => {
        state.loading = true;
      })
      .addCase(downloadBackupFile.fulfilled, (state, action) => {
        state.loading = false;
        state.downloadedFile = action.payload;
        state.message = "Backup downloaded successfully";
      })
      .addCase(downloadBackupFile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // ========== FETCH FEEDBACK LIST ==========
      .addCase(fetchClinicFeedback.pending, (state) => {
        state.feedbackLoading = true;
        state.feedbackError = null;
      })
      .addCase(fetchClinicFeedback.fulfilled, (state, action) => {
        state.feedbackLoading = false;
        state.feedbackList = action.payload || [];
      })
      .addCase(fetchClinicFeedback.rejected, (state, action) => {
        state.feedbackLoading = false;
        state.feedbackError = action.payload;
      })

      // ========== FETCH FEEDBACK STATS ==========
      .addCase(fetchFeedbackStats.pending, (state) => {
        state.feedbackLoading = true;
        state.feedbackError = null;
      })
      .addCase(fetchFeedbackStats.fulfilled, (state, action) => {
        state.feedbackLoading = false;
        state.feedbackStats = action.payload;
      })
      .addCase(fetchFeedbackStats.rejected, (state, action) => {
        state.feedbackLoading = false;
        state.feedbackError = action.payload;
      })

      // ========== SUBMIT FEEDBACK ==========
      .addCase(submitFeedback.pending, (state) => {
        state.submitFeedbackLoading = true;
        state.submitFeedbackError = null;
        state.submitFeedbackStatus = null;
      })
      .addCase(submitFeedback.fulfilled, (state, action) => {
        state.submitFeedbackLoading = false;
        state.submitFeedbackError = false;
        state.submitFeedbackStatus =
          action.payload || "Feedback submitted successfully";
      })
      .addCase(submitFeedback.rejected, (state, action) => {
        state.submitFeedbackLoading = false;
        state.submitFeedbackError = action.payload;
        state.submitFeedbackStatus = null;
      })

      // ========== FETCH/GENERATE QR CODE ==========
      .addCase(fetchOrCreateFeedbackQR.pending, (state) => {
        state.qrLoading = true;
        state.qrError = null;
      })
      .addCase(fetchOrCreateFeedbackQR.fulfilled, (state, action) => {
        state.qrLoading = false;
        state.feedbackQRUrl = action.payload;
      })
      .addCase(fetchOrCreateFeedbackQR.rejected, (state, action) => {
        state.qrLoading = false;
        state.qrError = action.payload;
        state.feedbackQRUrl = null;
      });
  },
});

export const { clearDoctorMessage } = backupSlice.actions;
export default backupSlice.reducer;
