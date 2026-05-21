// doctorDetailSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { API_URL } from "../../utils/baseurl";

// NOTE: Replace '{{baseurl}}' with your actual BASE_URL variable
const BASE_URL = API_URL;

// --- Helper Function to Get Auth Token ---
const getAuthToken = () => {
  // IMPORTANT: Ensure this key matches where you store the token
  return localStorage.getItem("token");
};

// --- Async Thunk: Fetch Doctor Profile (GET) ---
export const fetchDoctorProfile = createAsyncThunk(
  "doctorDetail/fetchDoctorProfile",
  async (_, { rejectWithValue }) => {
    try {
      const token = getAuthToken();

      if (!token) {
        return rejectWithValue("Authentication token is missing. Please log in.");
      }

      const response = await axios.get(`${BASE_URL}/api/doctor/profile`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      // MUST match backend response: { doctor: { ... } }
      return response.data.doctor;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch doctor profile."
      );
    }
  }
);


// --- Async Thunk: Update Doctor Profile (PATCH) ---
export const updateDoctorProfile = createAsyncThunk(
  "doctorDetail/updateDoctorProfile",
  async (payload, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.put(
        `${BASE_URL}/api/doctor/profile`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      return res.data.doctor;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.error || "Failed to update doctor profile"
      );
    }
  }
);


// --- Doctor Detail Slice Definition ---
const doctorDetailSlice = createSlice({
  name: "doctorDetail",
  initialState: {
    // States for doctor profile data (GET action)
    doctorProfile: null,
    profileLoading: false,
    profileError: null,

    // States for general actions (like UPDATE)
    loading: false, // for UPDATE actions
    error: null,
    message: null,
  },
  reducers: {
    clearMessage: (state) => {
      state.message = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Profile Cases
      .addCase(fetchDoctorProfile.pending, (state) => {
        state.profileLoading = true;
        state.profileError = null;
      })
      .addCase(fetchDoctorProfile.fulfilled, (state, action) => {
        state.profileLoading = false;
        state.doctorProfile = action.payload; // Store the doctor object with ALL fields
      })
      .addCase(fetchDoctorProfile.rejected, (state, action) => {  
        state.profileLoading = false;
        state.profileError = action.payload;
        state.doctorProfile = null;
      })

      // Update Profile Cases
      .addCase(updateDoctorProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateDoctorProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.message = "Profile updated successfully!";
        state.doctorProfile = action.payload; // Update profile with new data
      })
      .addCase(updateDoctorProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearMessage } = doctorDetailSlice.actions;
export default doctorDetailSlice.reducer;
