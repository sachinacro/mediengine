
// src/redux/Slices/supportSlice.js
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axiosInstance from "../../utils/axiosInstance";
import { API_URL } from "../../utils/baseurl";


// ---------- ADD CONTACT ----------
export const addClinicContact = createAsyncThunk(
  "support/addClinicContact",
  async (
    { clinicId, doctorId, category, customCategory, role, name, phone },
    { getState, rejectWithValue }
  ) => {
    try {
      const token =
        getState().auth?.token ||
        localStorage.getItem("accessToken") ||
        localStorage.getItem("token");

      if (!token) {
        return rejectWithValue("Authentication token missing");
      }

      const res = await axiosInstance.post(
        `${API_URL}/api/clinic/support/${clinicId}/contact`,
        {
          doctorId,
          category,
          customCategory,   // ✅ VERY IMPORTANT!!!
          role,
          name,
          phone,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        }
      );

      console.log("✅ Add Clinic Contact Response:", res.data);
      return res.data;
    } catch (err) {
      console.error("❌ Add Clinic Contact Error:", err);
      return rejectWithValue(err.response?.data?.error || "Failed to add contact");
    }
  }
);



// ---------- GET ALL CONTACTS ----------
export const fetchClinicContacts = createAsyncThunk(
  "support/fetchClinicContacts",
  async (clinicId, { getState, rejectWithValue }) => {
    try {
      const token =
        getState().auth?.token ||
        localStorage.getItem("accessToken") ||
        localStorage.getItem("token");

      const res = await axiosInstance.get(
        `${API_URL}/api/clinic/support/${clinicId}/contacts`,
        {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        }
      );

      console.log("✅ Fetch Clinic Contacts Response:", res.data);

      // handle different backend formats safely
      if (Array.isArray(res.data.contacts)) {
        return res.data.contacts;
      }

      // fallback — backend might send single contact as object
      if (res.data.contact) {
        return [res.data.contact];
      }

      return [];
    } catch (err) {
      console.error("❌ Fetch Clinic Contacts Error:", err);
      return rejectWithValue(
        err.response?.data?.error || "Failed to fetch contacts"
      );
    }
  }
);



// ---------- UPDATE CONTACT ----------
export const updateClinicContact = createAsyncThunk(
  "support/updateClinicContact",
  async ({ clinicId, contactId, updatedData }, { getState, rejectWithValue }) => {
    try {
      const token =
        getState().auth?.token ||
        localStorage.getItem("accessToken") ||
        localStorage.getItem("token");

      // Extract fields
      const { category, customCategory, role, name, phone } = updatedData;

      // Backend requirement check
      if (category === "Other" && !customCategory) {
        return rejectWithValue("Custom category is required when category is Other");
      }

      const res = await axiosInstance.put(
        `${API_URL}/api/clinic/support/${clinicId}/${contactId}`,
        {
          category,
          customCategory,
          role,
          name,
          phone,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        }
      );

      console.log("✅ Update Clinic Contact Response:", res.data);
      return res.data.updatedContact;
    } catch (err) {
      console.error("❌ Update Clinic Contact Error:", err);
      return rejectWithValue(
        err.response?.data?.error || "Failed to update contact"
      );
    }
  }
);



// ---------- DELETE CONTACT ----------
export const deleteClinicContact = createAsyncThunk(
  "support/deleteClinicContact",
  async ({ clinicId, contactId }, { getState, rejectWithValue }) => {
    try {
      const token =
        getState().auth?.token ||
        localStorage.getItem("accessToken") ||
        localStorage.getItem("token");

      const res = await axiosInstance.delete(
        `${API_URL}/api/clinic/support/${clinicId}/${contactId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        }
      );

      console.log("✅ Delete Clinic Contact Response:", res.data);
      return contactId;
    } catch (err) {
      console.error("❌ Delete Clinic Contact Error:", err);
      return rejectWithValue(err.response?.data?.error || "Failed to delete contact");
    }
  }
);


// ---------- SLICE ----------
const supportSlice = createSlice({
  name: "support",
  initialState: {
    loading: false,
    message: null,
    error: null,
    contacts: [],
  },
  reducers: {
    clearSupportMessage: (state) => {
      state.message = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // --- ADD ---
      .addCase(addClinicContact.pending, (state) => {
        state.loading = true;
      })
      .addCase(addClinicContact.fulfilled, (state, action) => {
        state.loading = false;
        state.contacts.push(action.payload.contact);
      })
      .addCase(addClinicContact.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // --- GET ---
      .addCase(fetchClinicContacts.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchClinicContacts.fulfilled, (state, action) => {
        state.loading = false;
        state.contacts = action.payload;
      })
      .addCase(fetchClinicContacts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // --- UPDATE ---
      .addCase(updateClinicContact.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.contacts.findIndex(
          (contact) => contact._id === action.payload
        );
        if (index !== -1) {
          state.contacts[index] = action.payload;
        }
      })
      .addCase(updateClinicContact.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // --- DELETE ---
      .addCase(deleteClinicContact.fulfilled, (state, action) => {
        state.loading = false;
        state.contacts = state.contacts.filter(
          (contact) => contact._id !== action.payload
        );
      })
      .addCase(deleteClinicContact.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearSupportMessage } = supportSlice.actions;
export default supportSlice.reducer;
