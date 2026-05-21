import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../utils/axiosInstance";
import { API_URL } from "../../utils/baseurl";

// =============================
// 1️⃣ ADD STAFF API
// =============================
export const addStaffApi = createAsyncThunk(
  "staff/addStaff",
  async (staffPayload, { getState, rejectWithValue }) => {
    try {
      const token =
        getState()?.auth?.token ||
        localStorage.getItem("accessToken") ||
        localStorage.getItem("token");

      if (!token) {
        return rejectWithValue("No authentication token found");
      }

      const response = await axiosInstance.post(
        `${API_URL}/api/staff`,
        staffPayload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          withCredentials: true,
        }
      );

      return response.data;
    } catch (err) {
      console.error("❌ addStaffApi error:", err);

      // ✅ ALWAYS return STRING
      return rejectWithValue(
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        err?.message ||
        "Failed to add staff"
      );
    }
  }
);


// =============================
// 2️⃣ GET SPECIFIC CLINIC STAFF API
// =============================
export const getSpecificClinicStaffApi = createAsyncThunk(
  "staff/getSpecificClinicStaffApi",
  async (_, { getState, rejectWithValue }) => {
    try {
      const token =
        getState()?.auth?.token ||
        localStorage.getItem("accessToken") ||
        localStorage.getItem("token");

      if (!token) return rejectWithValue("No authentication token found");

      const clinicId = localStorage.getItem("selectedClinicId");

      if (!clinicId) return rejectWithValue("No clinic ID found");

      const response = await axiosInstance.get(
        `${API_URL}/api/staff/${clinicId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        }
      );

      console.log("✅ Specific Clinic Staff:", response.data);
      return response.data;
    } catch (err) {
      console.error("❌ getSpecificClinicStaffApi error:", err);
      return rejectWithValue(
        err.response?.data || err.message || "Failed to fetch staff"
      );
    }
  }
);

// =============================
// 3️⃣ RESET STAFF PASSWORD API
// =============================

export const resetStaffPasswordApi = createAsyncThunk(
  "staff/resetStaffPasswordApi",
  async ({ staffId, clinicId }, { getState, rejectWithValue }) => {
    try {
      const token =
        getState()?.auth?.token ||
        localStorage.getItem("accessToken") ||
        localStorage.getItem("token");

      if (!token) return rejectWithValue("No authentication token found");
      if (!staffId) return rejectWithValue("Staff ID is required");
      if (!clinicId) return rejectWithValue("Clinic ID is required");

      const response = await axiosInstance.put(
        `${API_URL}/api/staff/reset/${staffId}?clinicId=${clinicId}`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        }
      );

      console.log("✅ Password Reset Response:", response.data);
      return response.data;
    } catch (err) {
      console.error("❌ resetStaffPasswordApi error:", err);
      return rejectWithValue(
        err.response?.data || err.message || "Failed to reset password"
      );
    }
  }
);


// =============================
// 4. UPDATE STAFF DETAILS API (FULLY UPDATED - Supports All Fields)
// =============================
export const updateStaffDetailsApi = createAsyncThunk(
  "staff/updateStaffDetailsApi",
  async (payload, { getState, rejectWithValue }) => {
    try {
      const token =
        getState()?.auth?.token ||
        localStorage.getItem("accessToken") ||
        localStorage.getItem("token");

      if (!token) return rejectWithValue("No authentication token found");

      const { staffId, clinicId, name, phone, role, permissions } = payload;

      if (!staffId) return rejectWithValue("Staff ID is required");
      if (!clinicId) return rejectWithValue("Clinic ID is required");

      // Build dynamic payload — sirf jo bheja gaya hai wohi jayega
      const body = {};

      if (name !== undefined && name !== null) body.name = name.trim();
      if (phone !== undefined && phone !== null) body.phone = phone.trim();
      if (role !== undefined && role !== null)
        body.role = role.toLowerCase().trim();

      if (permissions !== undefined) {
        body.permissions = {
          ...(body.permissions || {}),
          ...(permissions.canViewPatients !== undefined && {
            canViewPatients: !!permissions.canViewPatients,
          }),
          ...(permissions.canEditBills !== undefined && {
            canEditBills: !!permissions.canEditBills,
          }),
          ...(permissions.canIssueCertificates !== undefined && {
            canIssueCertificates: !!permissions.canIssueCertificates,
          }),
          ...(permissions.canPrintPrescription !== undefined && {
            canPrintPrescription: !!permissions.canPrintPrescription,
          }),
        };
      }

      // Agar body khali hai toh error (prevent unnecessary call)
      if (Object.keys(body).length === 0) {
        return rejectWithValue("No changes to update");
      }

      const response = await axiosInstance.put(
        `${API_URL}/api/staff/update/${staffId}?clinicId=${clinicId}`,
        body,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          withCredentials: true,
        }
      );

      console.log("Staff updated successfully:", response.data);
      return response.data; // { ok: true, staff: { ...updatedStaff } }
    } catch (err) {
      console.error("updateStaffDetailsApi error:", err);
      return rejectWithValue(
        err.response?.data?.message ||
          err.response?.data ||
          err.message ||
          "Failed to update staff"
      );
    }
  }
);

// =============================
// 5️⃣ DELETE STAFF API (NEW)
// =============================
export const deleteStaffApi = createAsyncThunk(
  "staff/deleteStaffApi",
  async ({ staffId, clinicId }, { getState, rejectWithValue }) => {
    try {
      const token =
        getState()?.auth?.token ||
        localStorage.getItem("accessToken") ||
        localStorage.getItem("token");

      if (!token) return rejectWithValue("No authentication token found");
      if (!staffId) return rejectWithValue("Staff ID is required");
      if (!clinicId) return rejectWithValue("Clinic ID is required");

      const response = await axiosInstance.delete(
        `${API_URL}/api/staff/delete/${staffId}?clinicId=${clinicId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        }
      );

      // Expect server responds with something like { ok: true, deletedId: '...' } or { ok: true }
      return response.data;
    } catch (err) {
      console.error("❌ deleteStaffApi error:", err);
      return rejectWithValue(
        err.response?.data?.message ||
          err.response?.data ||
          err.message ||
          "Failed to delete staff"
      );
    }
  }
);



export const suspendStaffApi = createAsyncThunk(
  "staff/suspendStaffApi",
  async (payload, { getState, rejectWithValue }) => {
    try {
      const token =
        getState()?.auth?.token ||
        localStorage.getItem("accessToken") ||
        localStorage.getItem("token");

      if (!token) return rejectWithValue("No authentication token found");

      const { staffId, clinicId } = payload;

      if (!staffId) return rejectWithValue("Staff ID is required");
      if (!clinicId) return rejectWithValue("Clinic ID is required");

      const response = await axiosInstance.put(
        `${API_URL}/api/staff/${staffId}/suspend?clinicId=${clinicId}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          withCredentials: true,
        }
      );

      return response.data; // { success: true, message: "Staff suspended successfully" }
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message ||
          err.response?.data ||
          err.message ||
          "Failed to suspend staff"
      );
    }
  }
);



export const reactivateStaffApi = createAsyncThunk(
  "staff/reactivateStaffApi",
  async (payload, { getState, rejectWithValue }) => {
    try {
      const token =
        getState()?.auth?.token ||
        localStorage.getItem("accessToken") ||
        localStorage.getItem("token");

      if (!token) return rejectWithValue("No authentication token found");

      const { staffId, clinicId } = payload;

      if (!staffId) return rejectWithValue("Staff ID is required");
      if (!clinicId) return rejectWithValue("Clinic ID is required");

      const response = await axiosInstance.put(
        `${API_URL}/api/staff/${staffId}/reactivate?clinicId=${clinicId}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          withCredentials: true,
        }
      );

      return response.data; // { success: true, message: "Staff reactivated successfully" }
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message ||
          err.response?.data ||
          err.message ||
          "Failed to reactivate staff"
      );
    }
  }
);


// =============================
// 5️⃣ STAFF SLICE
// =============================
const staffSlice = createSlice({
  name: "staff",
  initialState: {
    staffList: [],
    loading: false,
    error: null,
    message: null,
  },
  reducers: {
    clearStaffMessage: (state) => {
      state.message = null;
      state.error = null;
    },
    setStaffList: (state, action) => {
      state.staffList = action.payload || [];
    },
  },
  extraReducers: (builder) => {
    builder
      // ---- GET STAFF ----
      .addCase(getSpecificClinicStaffApi.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getSpecificClinicStaffApi.fulfilled, (state, action) => {
        state.loading = false;
        state.staffList = action.payload?.staff || action.payload || [];
        state.error = null;
      })
      .addCase(getSpecificClinicStaffApi.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to fetch staff";
        state.staffList = [];
      })

      // ---- ADD STAFF ----
      .addCase(addStaffApi.pending, (state) => {
        state.loading = true;
      })
      .addCase(addStaffApi.fulfilled, (state, action) => {
        state.loading = false;
        state.message = "Staff added successfully!";
        if (action.payload?.staff) {
          state.staffList.push(action.payload.staff);
        }
      })
      .addCase(addStaffApi.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to add staff";
      })

      // ---- RESET PASSWORD ----
      .addCase(resetStaffPasswordApi.pending, (state) => {
        state.loading = true;
      })
      .addCase(resetStaffPasswordApi.fulfilled, (state, action) => {
        state.loading = false;
        // state.message =
        //   action.payload?.message || "Password reset successfully!";
      })
      .addCase(resetStaffPasswordApi.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to reset password";
      })

      // ---- UPDATE STAFF (Better version with auto list update) ----
      .addCase(updateStaffDetailsApi.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.message = null;
      })
      .addCase(updateStaffDetailsApi.fulfilled, (state, action) => {
        state.loading = false;
        state.message = "Staff details updated successfully!";

        // Auto update the staff in staffList
        const updatedStaff = action.payload?.staff || action.payload;
        if (updatedStaff?._id) {
          const index = state.staffList.findIndex(
            (s) => s._id === updatedStaff._id
          );
          if (index !== -1) {
            state.staffList[index] = updatedStaff;
          }
        }
      })
      .addCase(updateStaffDetailsApi.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to update staff details";
        state.message = null;
      })

 

    // -------------------------
    // SUSPEND STAFF
    // -------------------------
    .addCase(suspendStaffApi.pending, (state) => {
      state.loading = true;
    })
    .addCase(suspendStaffApi.fulfilled, (state, action) => {
      state.loading = false;
      state.success = action.payload?.message || "Staff suspended";
    })
    .addCase(suspendStaffApi.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
    })

    // -------------------------
    // REACTIVATE STAFF
    // -------------------------
    .addCase(reactivateStaffApi.pending, (state) => {
      state.loading = true;
    })
    .addCase(reactivateStaffApi.fulfilled, (state, action) => {
      state.loading = false;
      state.success = action.payload?.message || "Staff reactivated";
    })
    .addCase(reactivateStaffApi.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
    })


    


      // ---- DELETE STAFF (NEW) ----
      .addCase(deleteStaffApi.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.message = null;
      })
      .addCase(deleteStaffApi.fulfilled, (state, action) => {
        state.loading = false;

        // Try to determine the deleted ID:
        const payload = action.payload || {};
        const deletedId =
          payload.deletedId ||
          payload.id ||
          payload._id ||
          action.meta?.arg?.staffId;

        if (deletedId) {
          state.staffList = state.staffList.filter((s) => s._id !== deletedId);
          state.message = "Staff deleted successfully!";
        } else {
          // Fallback: if server returned full staff object or success status, remove by arg
          const argStaffId = action.meta?.arg?.staffId;
          if (argStaffId) {
            state.staffList = state.staffList.filter(
              (s) => s._id !== argStaffId
            );
            state.message = "Staff deleted successfully!";
          } else {
            state.message = payload?.message || "Staff delete succeeded";
          }
        }
      })
      .addCase(deleteStaffApi.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to delete staff";
      });
  },
});

// =============================
// 6️⃣ EXPORTS
// =============================
export const { clearStaffMessage, setStaffList } = staffSlice.actions;
export default staffSlice.reducer;
