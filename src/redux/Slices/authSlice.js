import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../utils/axiosInstance";
import { setAuthHeader, clearAuthHeader } from "../../utils/axiosInstance";

// const API_BASE_URL = "https://api.mediscript.in/api";
const API_BASE_URL = "https://api.mediscript.in/api";

const tokenFromStorage = localStorage.getItem("token") || null;
const clinicIdFromStorage = localStorage.getItem("clinicId") || null;
const clinicNameFromStorage = localStorage.getItem("clinicName") || null;
const calendarIdFromStorage =
  localStorage.getItem("calendarId") || clinicIdFromStorage || null;

// ──────────────────────────────────────────────────────────────────────
//  HELPER: Normalize clinic ID
// ──────────────────────────────────────────────────────────────────────
const normalizeClinicId = (candidate) => {
  if (!candidate) return null;
  if (typeof candidate === "string") return candidate;
  if (typeof candidate === "object") {
    return candidate.id || candidate._id || null;
  }
  return null;
};

const saveClinicToState = (state, clinicCandidate) => {
  const clinicId = normalizeClinicId(clinicCandidate);
  if (!clinicId) return null;

  state.clinic.id = String(clinicId);

  if (clinicCandidate && typeof clinicCandidate === "object") {
    state.clinic.name = clinicCandidate.name || state.clinic.name || null;
    // prefer explicit calendarId on candidate, else existing, else clinic id
    state.clinic.calendarId =
      clinicCandidate.calendarId || state.clinic.calendarId || state.clinic.id;
  } else {
    state.clinic.calendarId = state.clinic.calendarId || state.clinic.id;
  }

  try {
    localStorage.setItem("clinicId", state.clinic.id);
    if (state.clinic.name)
      localStorage.setItem("clinicName", state.clinic.name);
    if (state.clinic.calendarId)
      localStorage.setItem("calendarId", state.clinic.calendarId);
  } catch (e) {
    console.warn("Failed to persist clinic", e);
  }

  return state.clinic.id;
};

//Google Login

export const googleLogin = createAsyncThunk(
  "auth/googleLogin",
  async ({ token, role }, { dispatch, rejectWithValue }) => {
    try {
      const response = await axiosInstance.post(
        `${API_BASE_URL}/auth/google-login`,
        { token, role },
        { withCredentials: true }
      );

      const { user } = response.data;
      // defensively read token from common places
      const accessToken =
        response.data?.accessToken ||
        response.data?.token ||
        response.data?.data?.accessToken ||
        response.data?.data?.token ||
        null;

      if (user) dispatch(setUser(user));
      if (accessToken) {
        dispatch(setToken(accessToken));
        try {
          setAuthHeader(accessToken);
        } catch (e) {
          console.warn("Failed to set auth header:", e);
        }
      }

      // DON'T call saveClinicToState here — keep clinic writes in reducers when possible.
      console.log("Google Login Response:", response.data);
      return response.data;
    } catch (error) {
      console.error("googleLogin error:", error?.response?.data || error);
      return rejectWithValue(
        error.response?.data?.message || "Google login failed"
      );
    }
  }
);

// redux/slices/authSlice.js or wherever you have it

export const registerUser = createAsyncThunk(
  "auth/registerUser",
  async (payload, { dispatch, rejectWithValue }) => {
    try {
      const formData = new FormData();

      // ---------- BASIC ----------
      formData.append("name", payload.name?.trim());
      formData.append("email", payload.email?.trim().toLowerCase());
      formData.append("phone", payload.phone?.trim());
      formData.append("role", payload.role);

      // ---------- REQUIRED NEW FIELD ----------
      if (payload.verificationId) {
        formData.append("verificationId", payload.verificationId);
      }

      // ---------- DOCTOR ONLY ----------
      if (payload.role === "doctor") {
        // Aadhaar text
        formData.append("aadhaarNumber", payload.aadhaarNumber);

        // Aadhaar file
        if (payload.aadhaarFile) {
          formData.append("aadhaar", payload.aadhaarFile);
        }

        // Doctor Degrees → MUST BE JSON STRING
        formData.append("doctorDegrees", JSON.stringify(payload.degrees || []));

        // Degree Certificates → MUST BE degreeCertificate_0,1,2...
        (payload.degreeCertificates || []).forEach((file, index) => {
          if (file) formData.append(`degreeCertificate_${index}`, file);
        });

        // Optional Docs
        if (payload.registrationProof)
          formData.append("registrationProof", payload.registrationProof);

        if (payload.provisionalCertificate)
          formData.append(
            "provisionalCertificate",
            payload.provisionalCertificate
          );

        if (payload.internshipCertificate)
          formData.append(
            "internshipCertificate",
            payload.internshipCertificate
          );

        if (payload.clinicCard)
          formData.append("clinicCard", payload.clinicCard);
      }

      // ---------- API CALL ----------
      const response = await axiosInstance.post(
        `/api/auth/register`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
          withCredentials: true, // keep if backend sets refresh cookie
        }
      );

      // ---------- TOKEN ----------
      const token =
        response.data?.token ||
        response.data?.accessToken ||
        response.data?.data?.token ||
        response.data?.data?.accessToken;

      if (token) {
        dispatch(setToken(token));
        setAuthHeader(token);
      }

      return response.data;
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Registration failed. Please try again.";

      console.error("registerUser error:", err.response?.data || err);
      return rejectWithValue(msg);
    }
  }
);

export const checkUserExists = createAsyncThunk(
  "auth/checkUserExists",
  async ({ email, phone }, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.post(`${API_BASE_URL}/auth/check-user`, {
        email,
        phone,
      });

      return res.data;
    } catch (err) {
      const msg =
        err?.response?.data?.message || err?.message || "Unable to verify user";
      return rejectWithValue(msg);
    }
  }
);

export const requestSignupOTP = createAsyncThunk(
  "auth/requestSignupOTP",
  async ({ contact, role }, { getState, dispatch, rejectWithValue }) => {
    try {
      const {
        auth: { accessToken },
      } = getState();

      const response = await axiosInstance.post(
        `${API_BASE_URL}/auth/otp/request`,
        { contact, role },
        {
          headers: {
            "Content-Type": "application/json",
            ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
          },
          withCredentials: true,
        }
      );

      const newToken = response.data?.token || response.data?.accessToken;
      if (newToken) {
        dispatch(setToken(newToken));
        setAuthHeader(newToken);
      }

      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "OTP request failed"
      );
    }
  }
);

export const verifySignupOTP = createAsyncThunk(
  "auth/verifySignupOTP",
  async ({ otpData }, { getState, dispatch, rejectWithValue }) => {
    try {
      const {
        auth: { accessToken },
      } = getState();

      const response = await axiosInstance.post(
        `${API_BASE_URL}/auth/otp/verify`,
        otpData,
        {
          headers: {
            "Content-Type": "application/json",
            ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
          },
          withCredentials: true,
        }
      );

      const token = response.data?.token || response.data?.accessToken;
      if (token) {
        dispatch(setToken(token));
        setAuthHeader(token);
      }

      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "OTP verification failed"
      );
    }
  }
);

export const resendSignupOTP = createAsyncThunk(
  "auth/resendSignupOTP",
  async ({ contact, role }, { getState, rejectWithValue }) => {
    try {
      const {
        auth: { accessToken },
      } = getState();

      const response = await axiosInstance.post(
        `${API_BASE_URL}/auth/resend`,
        { contact, role },
        {
          headers: {
            "Content-Type": "application/json",
            ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
          },
          withCredentials: true,
        }
      );

      return response.data; // { ok, message, otp }
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Resend OTP failed"
      );
    }
  }
);

export const requestLoginOTP = createAsyncThunk(
  "auth/requestLoginOTP",
  async (loginData, { dispatch, rejectWithValue }) => {
    try {
      const response = await axiosInstance.post(
        `${API_BASE_URL}/auth/otp/request`,
        loginData,
        {
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        }
      );

      const token = response.data?.token || response.data?.accessToken;
      if (token) {
        dispatch(setToken(token));
        setAuthHeader(token);
      }

      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Login OTP request failed"
      );
    }
  }
);

export const verifyLoginOTP = createAsyncThunk(
  "auth/verifyLoginOTP",
  async ({ contact, code, role }, { getState, dispatch, rejectWithValue }) => {
    try {
      const {
        auth: { accessToken },
      } = getState();

      const response = await axiosInstance.post(
        `${API_BASE_URL}/auth/otp/verify`,
        { contact, code, role }, // ← Ab direct bhej rahe hain (no otpData wrapper)
        {
          headers: {
            "Content-Type": "application/json",
            ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
          },
          withCredentials: true,
        }
      );

      const data = response.data;

      // ← Yeh sabse important hai – standardize response
      const standardized = {
        accessToken: data.accessToken || data.token,
        user: data.user || data.doctor || data,
        message: data.message || "Login successful",
      };

      // Token save karo
      if (standardized.accessToken) {
        dispatch(setToken(standardized.accessToken));
        setAuthHeader(standardized.accessToken);
      }

      return standardized; // ← Yeh return karo
    } catch (error) {
      console.error("verifyLoginOTP error:", error.response?.data);
      return rejectWithValue(
        error.response?.data?.message || "Invalid or expired OTP"
      );
    }
  }
);

export const fetchUserProfile = createAsyncThunk(
  "auth/fetchUserProfile",
  async (_, { getState, rejectWithValue }) => {
    try {
      const {
        auth: { accessToken },
      } = getState();
      const response = await axiosInstance.get(`${API_BASE_URL}/auth/profile`, {
        headers: { Authorization: `Bearer ${accessToken}` },
        withCredentials: true,
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch user profile"
      );
    }
  }
);

export const activateSubscription = createAsyncThunk(
  "auth/activateSubscription",
  async ({ subscriptionId, paymentId }, { getState, rejectWithValue }) => {
    try {
      const {
        auth: { accessToken },
      } = getState();
      const response = await axiosInstance.post(
        `${API_BASE_URL}/subscription/activate`,
        { subscriptionId, paymentId },
        {
          headers: { Authorization: `Bearer ${accessToken}` },
          withCredentials: true,
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to activate subscription"
      );
    }
  }
);

export const generateAadhaarOtp = createAsyncThunk(
  "auth/generateAadhaarOtp",
  async ({ aadhaarNumber }, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.post(
        `${API_BASE_URL}/auth/aadhaar/generate-otp`,
        { aadhaarNumber },
        {
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        }
      );

      return res.data; // { success, message, txnId? etc }
    } catch (err) {
      return rejectWithValue(
        err?.response?.data?.message ||
          err?.response?.data?.error ||
          "Failed to generate Aadhaar OTP"
      );
    }
  }
);

export const submitAadhaarOtp = createAsyncThunk(
  "auth/submitAadhaarOtp",
  async ({ txnId, otp }, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.post(
        `${API_BASE_URL}/auth/aadhaar/submit-otp`,
        { txnId, otp },
        {
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        }
      );

      return res.data;
    } catch (err) {
      return rejectWithValue(
        err?.response?.data?.message ||
          err?.response?.data?.error ||
          "Failed to verify Aadhaar OTP"
      );
    }
  }
);

export const logout = createAsyncThunk(
  "auth/logout",
  async (_, { getState, dispatch, rejectWithValue }) => {
    try {
      const {
        auth: { accessToken },
      } = getState();
      const response = await axiosInstance.post(
        `${API_BASE_URL}/auth/logout`,
        {},
        {
          headers: { Authorization: `Bearer ${accessToken}` },
          withCredentials: true,
        }
      );

      clearAuthHeader();
      localStorage.removeItem("rzp_device_id")
      localStorage.removeItem("token");
      localStorage.removeItem("clinicId");
      localStorage.removeItem("clinicName");
      localStorage.removeItem("calendarId");
      localStorage.removeItem("rzp_device_id");

      return response.data;
    } catch (error) {
      clearAuthHeader();
      localStorage.removeItem("token");
      localStorage.removeItem("clinicId");
      localStorage.removeItem("clinicName");
      localStorage.removeItem("calendarId");

      return rejectWithValue(error.response?.data?.message || "Logout failed");
    }
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: null,
    accessToken: tokenFromStorage,
    refreshToken: null,
    subscriptionStatus: "inactive",
    loading: false,
    error: null,
    signupOtpRequested: false,
    signupOtpVerified: false,
    loginOtpRequested: false,
    loginOtpVerified: false,

    aadhaarOtpRequested: false,
    aadhaarOtpResponse: null,

    aadhaarOtpVerified: false,
    aadhaarTxnId: null,

    clinic: {
      id: clinicIdFromStorage,
      name: clinicNameFromStorage,
      calendarId: calendarIdFromStorage,
    },
  },
  reducers: {
    resetError: (state) => {
      state.error = null;
    },
    setToken: (state, action) => {
      state.accessToken = action.payload;
      localStorage.setItem("token", action.payload);
    },
    setAccessToken: (state, action) => {
      state.accessToken = action.payload;
    },
    setUser: (state, action) => {
      state.user = action.payload;
      state.subscriptionStatus =
        action.payload.subscription?.status || "inactive";
    },
    setSubscriptionStatus: (state, action) => {
      state.subscriptionStatus = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // ─── REGISTER ───
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user || action.payload;

        const token = [
          action.payload.token,
          action.payload.accessToken,
          action.payload.data?.token,
          action.payload.data?.accessToken,
        ].find((t) => t);

        if (token) {
          state.accessToken = token;
          localStorage.setItem("token", token);
          try {
            setAuthHeader(token);
          } catch (e) {}
        }

        const clinicId =
          action.payload?.clinic ||
          action.payload?.user?.clinic ||
          action.payload?.user?.clinicId;
        if (clinicId) saveClinicToState(state, clinicId);
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // ─── SIGNUP OTP ───
      .addCase(requestSignupOTP.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(requestSignupOTP.fulfilled, (state, action) => {
        state.loading = false;
        state.signupOtpRequested = true;

        const token = action.payload.token || action.payload.accessToken;
        if (token) {
          state.accessToken = token;
          localStorage.setItem("token", token);
          try {
            setAuthHeader(token);
          } catch (e) {}
        }
      })
      .addCase(requestSignupOTP.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(verifySignupOTP.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(verifySignupOTP.fulfilled, (state, action) => {
        state.loading = false;
        state.signupOtpVerified = true;
        state.user = action.payload.user || action.payload;

        const token = action.payload.token || action.payload.accessToken;
        if (token) {
          state.accessToken = token;
          localStorage.setItem("token", token);
          try {
            setAuthHeader(token);
          } catch (e) {}
        }

        const clinic =
          action.payload?.clinic ||
          action.payload?.user?.clinic ||
          action.payload?.user?.clinicId;
        if (clinic) saveClinicToState(state, clinic);
      })
      .addCase(verifySignupOTP.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(resendSignupOTP.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(resendSignupOTP.fulfilled, (state, action) => {
        state.loading = false;
        state.resendMessage = action.payload.message;
        // Optional → store OTP for debugging (remove in production)
        state.debugOtp = action.payload.otp;
      })
      .addCase(resendSignupOTP.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // ─── LOGIN OTP ───
      .addCase(requestLoginOTP.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(requestLoginOTP.fulfilled, (state, action) => {
        state.loading = false;
        state.loginOtpRequested = true;
        const token = action.payload.token || action.payload.accessToken;
        if (token) {
          state.accessToken = token;
          localStorage.setItem("token", token);
          try {
            setAuthHeader(token);
          } catch (e) {}
        }
      })
      .addCase(requestLoginOTP.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(verifyLoginOTP.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(verifyLoginOTP.fulfilled, (state, action) => {
        state.loading = false;
        state.loginOtpVerified = true;
        state.user = action.payload.user || action.payload;

        // SAVE DOCTOR ID HERE
        if (action.payload?.user?._id) {
          localStorage.setItem("doctorId", action.payload.user._id);
        }

        const hasSub =
          action.payload.user?.hasActiveSubscription ||
          action.payload.hasActiveSubscription ||
          action.payload.user?.subscription?.status === "active";

        state.subscriptionStatus = hasSub ? "active" : "inactive";

        if (action.payload.accessToken) {
          state.accessToken = action.payload.accessToken;
          localStorage.setItem("token", action.payload.accessToken);
          setAuthHeader(action.payload.accessToken);
        }

        const clinicCandidate =
          action.payload?.user?.clinic || action.payload?.clinic;
        if (clinicCandidate) saveClinicToState(state, clinicCandidate);
      })

      .addCase(verifyLoginOTP.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // ─── PROFILE & SUBSCRIPTION ───
      .addCase(fetchUserProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUserProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user || action.payload;
        state.subscriptionStatus =
          action.payload.user?.subscription?.status || "inactive";
        const clinicCandidate =
          action.payload?.user?.clinic ||
          action.payload?.clinic ||
          action.payload?.user?.clinicId;
        saveClinicToState(state, clinicCandidate);
      })
      .addCase(fetchUserProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(activateSubscription.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(activateSubscription.fulfilled, (state, action) => {
        state.loading = false;
        state.subscriptionStatus = action.payload.status || "active";
        state.user = action.payload.user || state.user;
      })
      .addCase(activateSubscription.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // ─── GOOGLE LOGIN ───
      .addCase(googleLogin.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(googleLogin.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.accessToken = action.payload.accessToken;

        localStorage.setItem("token", action.payload.accessToken);
        setAuthHeader(action.payload.accessToken);

        // SAVE DOCTOR ID HERE
        if (action.payload?.user?._id) {
          localStorage.setItem("doctorId", action.payload.user._id);
        }
      })

      .addCase(googleLogin.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(generateAadhaarOtp.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.aadhaarOtpRequested = false;
      })

      .addCase(generateAadhaarOtp.fulfilled, (state, action) => {
        state.loading = false;
        state.aadhaarOtpRequested = true;
        state.aadhaarOtpResponse = action.payload;
      })

      .addCase(generateAadhaarOtp.rejected, (state, action) => {
        state.loading = false;
        state.aadhaarOtpRequested = false;
        state.error = action.payload;
      })

      .addCase(submitAadhaarOtp.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(submitAadhaarOtp.fulfilled, (state, action) => {
        state.loading = false;
        state.aadhaarOtpVerified = true;
        state.aadhaarOtpResponse = action.payload;
      })

      .addCase(submitAadhaarOtp.rejected, (state, action) => {
        state.loading = false;
        state.aadhaarOtpVerified = false;
        state.error = action.payload;
      })

      // ─── LOGOUT ───
      .addCase(logout.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(logout.fulfilled, (state) => {
        resetAuthState(state);
      })
      .addCase(logout.rejected, (state) => {
        resetAuthState(state);
      });
  },
});

// ──────────────────────────────────────────────────────────────────────
//  RESET AUTH STATE
// ──────────────────────────────────────────────────────────────────────
const resetAuthState = (state) => {
  state.loading = false;
  state.user = null;
  state.accessToken = null;
  state.refreshToken = null;
  state.subscriptionStatus = "inactive";
  state.signupOtpRequested = false;
  state.signupOtpVerified = false;
  state.loginOtpRequested = false;
  state.loginOtpVerified = false;
  state.clinic = { id: null, name: null, calendarId: null };
  localStorage.removeItem("doctorId");
  localStorage.removeItem('rzp_device_id');

  ["token", "clinicId", "clinicName", "calendarId"].forEach((key) => {
    localStorage.removeItem(key);
  });

  try {
    clearAuthHeader();
  } catch (e) {}
};

export const {
  resetError,
  setToken,
  setAccessToken,
  setUser,
  setSubscriptionStatus,
} = authSlice.actions;

export default authSlice.reducer;
