// // src/store/slices/notificationSlice.js

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../utils/axiosInstance";
import { API_URL } from "../../utils/baseurl";

// ======================================================================
// ========== FETCH NOTIFICATIONS =======================================
// ======================================================================
export const fetchNotifications = createAsyncThunk(
  "notifications/fetchNotifications",
  async ({ clinicId }, { getState, rejectWithValue }) => {
    try {
      const token =
        getState().auth?.token ||
        localStorage.getItem("accessToken") ||
        localStorage.getItem("token");

      if (!token) return rejectWithValue("Token missing");
      if (!clinicId) return rejectWithValue("Clinic ID missing");

      const response = await axiosInstance.get(
        `${API_URL}/api/admin/notifications?clinicId=${clinicId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      return {
        notifications: response.data.notifications || [],
        unreadCount: response.data.unreadCount || 0,
      };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch notifications"
      );
    }
  }
);

// ======================================================================
// ========== MARK NOTIFICATION READ (GET METHOD) ========================
// ======================================================================
export const markNotificationRead = createAsyncThunk(
  "notifications/markRead",
  async ({ notificationId }, { getState, rejectWithValue }) => {
    try {
      const token =
        getState().auth?.token ||
        localStorage.getItem("accessToken") ||
        localStorage.getItem("token");

      if (!token) return rejectWithValue("Token missing");
      if (!notificationId) return rejectWithValue("Notification ID missing");

      // NEW → PUT API
      await axiosInstance.put(
        `${API_URL}/api/admin/notifications/${notificationId}/read`,
        {}, // body empty
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      return notificationId; // reducer will update state
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to mark notification as read"
      );
    }
  }
);

// ======================================================================
// ========== FETCH ALL READ NOTIFICATIONS (NEW API) =====================
// ======================================================================
export const fetchReadNotifications = createAsyncThunk(
  "notifications/fetchReadNotifications",
  async (_, { getState, rejectWithValue }) => {
    try {
      const token =
        getState().auth?.token ||
        localStorage.getItem("accessToken") ||
        localStorage.getItem("token");

      if (!token) return rejectWithValue("Token missing");

      const response = await axiosInstance.get(
        `${API_URL}/api/admin/notifications/read`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch read notifications"
      );
    }
  }
);

// ======================================================================
// ========== DELETE NOTIFICATION API ===================================
// ======================================================================
export const deleteNotification = createAsyncThunk(
  "notifications/deleteNotification",
  async ({ notificationId }, { getState, rejectWithValue }) => {
    try {
      const state = getState();

      const token =
        state.auth?.token ||
        localStorage.getItem("accessToken") ||
        localStorage.getItem("token");

      const receiverId = state.clinic?.currentClinic?._id;

      if (!token) return rejectWithValue("Token missing");
      if (!notificationId) return rejectWithValue("Notification ID missing");
      if (!receiverId) return rejectWithValue("Receiver ID missing");

      await axiosInstance.delete(
        `${API_URL}/api/admin/notifications/${notificationId}/receiver`,
        {
          headers: { Authorization: `Bearer ${token}` },
          data: { receiverId }, // IMPORTANT!!
        }
      );

      return notificationId;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to delete notification"
      );
    }
  }
);

// ======================================================================
// ========== SEARCH PATIENTS API =======================================
// ======================================================================
export const searchPatients = createAsyncThunk(
  "patients/searchPatients",
  async ({ clinicId, name = "", uhid = "" }, { getState, rejectWithValue }) => {
    try {
      const token =
        getState().auth?.token ||
        localStorage.getItem("accessToken") ||
        localStorage.getItem("token");

      if (!token) return rejectWithValue("Token missing");
      if (!clinicId) return rejectWithValue("Clinic ID missing");

      const query = new URLSearchParams();
      if (name) query.append("name", name);
      if (uhid) query.append("uhid", uhid);
      query.append("clinicId", clinicId);

      const response = await axiosInstance.get(
        `${API_URL}/api/reception/patient/search?${query.toString()}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      return response.data?.patients ?? response.data ?? [];
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to search patients"
      );
    }
  }
);

// ======================================================================
// ========== SLICE ======================================================
// ======================================================================
const notificationSlice = createSlice({
  name: "notifications",
  initialState: {
    notifications: [],
    loading: false,
    error: null,

    unreadCount: 0, // ✅ ADD
    readCount: 0, // ✅ ADD

    readNotifications: [],
    readLoading: false,
    readError: null,

    searchResults: [],
    searchLoading: false,
      searchError: "",
  },
  extraReducers: (builder) => {
    builder
      // FETCH NOTIFICATIONS
      .addCase(fetchNotifications.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.loading = false;
        state.notifications = action.payload.notifications;
        state.unreadCount = action.payload.unreadCount;
      })

      .addCase(fetchNotifications.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // MARK READ
      .addCase(markNotificationRead.fulfilled, (state, action) => {
        const id = action.payload;
        state.notifications = state.notifications.map((n) =>
          n._id === id ? { ...n, isRead: true } : n
        );
      })

      // FETCH READ NOTIFICATIONS
      .addCase(fetchReadNotifications.pending, (state) => {
        state.readLoading = true;
        state.readError = null;
      });
    // .addCase(fetchReadNotifications.fulfilled, (state, action) => {
    //   state.readLoading = false;
    //   state.readNotifications = action.payload;
    //   state.readError = null;
    // })
    // notificationSlice.js
    builder
      .addCase(fetchReadNotifications.fulfilled, (state, action) => {
        console.log("FETCH READ PAYLOAD 👉", action.payload); // 🔴 ADD THIS
        state.readLoading = false; // ✅ MISSING
        state.readNotifications = action.payload.notifications;
        state.readCount = action.payload.readCount ?? 0; // ✅ SAFE
        state.readError = null;
      })

      .addCase(fetchReadNotifications.rejected, (state, action) => {
        state.readLoading = false;
        state.readError = action.payload;
      })

      // DELETE NOTIFICATION
      .addCase(deleteNotification.fulfilled, (state, action) => {
        state.notifications = state.notifications.filter(
          (n) => n._id !== action.payload
        );
      })

      // SEARCH PATIENTS
      .addCase(searchPatients.pending, (state) => {
      state.searchResults = [];
      state.searchError = "";
    })
    .addCase(searchPatients.fulfilled, (state, action) => {
      state.searchResults = action.payload || [];
      state.searchError = "";
    })
    .addCase(searchPatients.rejected, (state, action) => {
      state.searchResults = [];
      state.searchError =
        action.payload?.error || "Patient not found";
    });
  },
});

export default notificationSlice.reducer;
