// src/features/appointments/appointmentsSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../utils/axiosInstance";

// Helper to get auth token
const getAuthToken = (getState) => {
  try {
    const stateToken = getState()?.auth?.token;
    if (stateToken) return stateToken;
  } catch (e) {}
  if (typeof window !== "undefined") {
    return localStorage.getItem("token");
  }
  return null;
};

// ========================================
// 1. GET NEXT APPOINTMENT ID (POST /next)
// ========================================
export const getNextAppointmentId = createAsyncThunk(
  "appointments/getNextAppointmentId",
  async ({ clinicId, doctorId } = {}, { getState, rejectWithValue }) => {
    try {
      if (!clinicId) return rejectWithValue({ message: "clinicId required" });

      const token = getAuthToken(getState);
      const headers = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const url = `https://api.mediscript.in/api/reception/appointments/${clinicId}/next`;

      const res = await fetch(url, {
        method: "POST",
        headers,
        body: JSON.stringify({ doctorId: doctorId || undefined }),
      });

      let body = null;
      try {
        body = await res.json();
      } catch (e) {}

      if (!res.ok)
        return rejectWithValue(body || { message: `Failed ${res.status}` });

      const appointmentId =
        body?.appointmentId || body?.id || body?.appointment_id;
      if (!appointmentId)
        return rejectWithValue({ message: "No appointmentId" });

      return { appointmentId, ...body };
    } catch (err) {
      return rejectWithValue({ message: err.message || "Network error" });
    }
  },
);

// ========================================
// 2. CREATE APPOINTMENT
// ========================================
export const createAppointment = createAsyncThunk(
  "appointments/createAppointment",
  async (payload, { getState, rejectWithValue }) => {
    try {
      const token = getAuthToken(getState);
      const headers = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const { clinicId, ...body } = payload;
      if (!clinicId) return rejectWithValue({ error: "Clinic ID required" });

      const url = new URL(
        "https://api.mediscript.in/api/reception/appointments",
      );
      url.searchParams.append("clinicId", clinicId);

      const res = await fetch(url.toString(), {
        method: "POST",
        headers,
        body: JSON.stringify(body),
      });

      let bodyRes = null;
      try {
        bodyRes = await res.json();
      } catch (e) {}

      if (!res.ok)
        return rejectWithValue(bodyRes || { message: `Failed ${res.status}` });

      return bodyRes;
    } catch (err) {
      return rejectWithValue({ message: err.message || "Network error" });
    }
  },
);

// ========================================
// 3. CALL NEXT PATIENT (POST /next - EMPTY BODY)
// ========================================
export const startConsultation = createAsyncThunk(
  "appointments/startConsultation",
  async ({ clinicId }, { getState, rejectWithValue }) => {
    try {
      if (!clinicId) return rejectWithValue({ message: "clinicId required" });

      const token = getAuthToken(getState);
      if (!token) return rejectWithValue({ message: "No auth token" });

      const headers = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      };

      const url = `https://api.mediscript.in/api/reception/appointments/${clinicId}/next`;

      console.log("startConsultation → POST", url);

      const res = await fetch(url, {
        method: "POST",
        headers,
        body: JSON.stringify({}), // empty body as per curl
      });

      let body = null;
      try {
        body = await res.json();
      } catch (e) {}

      console.log("startConsultation → status:", res.status, "response:", body);

      if (!res.ok) {
        return rejectWithValue(body || { message: `Failed ${res.status}` });
      }

      // Return token + patient info
      return body;
    } catch (err) {
      console.error("startConsultation error:", err);
      return rejectWithValue({ message: err.message || "Network error" });
    }
  },
);

// ========================================
// 4. CALL PREVIOUS PATIENT (POST /previous)
// ========================================
export const callPreviousPatient = createAsyncThunk(
  "appointments/callPreviousPatient",
  async ({ clinicId }, { getState, rejectWithValue }) => {
    try {
      if (!clinicId) return rejectWithValue({ message: "clinicId required" });

      const token = getAuthToken(getState);
      if (!token) return rejectWithValue({ message: "No auth token" });

      const headers = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      };

      const url = `https://api.mediscript.in/api/reception/appointments/${clinicId}/previous`;

      console.log("callPreviousPatient → POST", url);

      const res = await fetch(url, {
        method: "POST",
        headers,
        body: JSON.stringify({}), // empty body
      });

      let body = null;
      try {
        body = await res.json();
      } catch (e) {}

      console.log(
        "callPreviousPatient → status:",
        res.status,
        "response:",
        body,
      );

      if (!res.ok) {
        return rejectWithValue(body || { message: `Failed ${res.status}` });
      }

      return body; // { tokenNumber, patient, status: "in_consultation" }
    } catch (err) {
      console.error("callPreviousPatient error:", err);
      return rejectWithValue({ message: err.message || "Network error" });
    }
  },
);

// ========================================
// 5. PRE-GENERATE APPOINTMENT ID (GET)
// ========================================
// appointmentsSlice.js mein
export const preGenerateAppointmentId = createAsyncThunk(
  "appointments/preGenerateAppointmentId",
  async ({ clinicId }, { getState, rejectWithValue }) => {
    try {
      if (!clinicId) {
        return rejectWithValue({ message: "clinicId is required" });
      }

      const token = getAuthToken(getState);
      if (!token) {
        return rejectWithValue({ message: "Authentication token missing" });
      }

      const url = `https://api.mediscript.in/api/reception/pre-generate-appointment-id?clinicId=${clinicId}`;

      const res = await fetch(url, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      let data = null;
      try {
        data = await res.json();
      } catch (e) {}

      if (!res.ok) {
        return rejectWithValue(
          data || { message: `Request failed with status ${res.status}` },
        );
      }

      const appointmentId = data?.appointmentId || data?.id;
      if (!appointmentId) {
        return rejectWithValue({ message: "appointmentId not returned" });
      }

      // ← YEH WAALI LINE CHANGE KI HAI
      return {
        appointmentId,
        doctorName: data?.doctorName || null, // ← Ab doctorName bhi milega
        doctorId: data.doctorId,
        raw: data,
      };
    } catch (err) {
      return rejectWithValue({ message: err.message || "Network error" });
    }
  },
);

export const fetchAppointmentById = createAsyncThunk(
  "appointment/fetchAppointmentById",
  async ({ appointmentId, clinicId, token }, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.get(
        `/api/reception/appointments/${appointmentId}?clinicId=${clinicId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  },
);

// ========================================
// 6. MARK APPOINTMENT AS NOT-ARRIVED (PATCH)
// ========================================
export const markAppointmentNotArrived = createAsyncThunk(
  "appointments/markAppointmentNotArrived",
  async ({ appointmentId, clinicId }, { getState, rejectWithValue }) => {
    try {
      if (!appointmentId) {
        return rejectWithValue({ message: "appointmentId is required" });
      }
      if (!clinicId) {
        return rejectWithValue({ message: "clinicId is required" });
      }

      const token = getAuthToken(getState);
      if (!token) {
        return rejectWithValue({ message: "Authentication token missing" });
      }

      const headers = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      };

      const url = `https://api.mediscript.in/api/reception/${appointmentId}/not-arrived?clinicId=${clinicId}`;

      const res = await fetch(url, {
        method: "PATCH",
        headers,
        // no body required as per curl sample
      });

      let data = null;
      try {
        data = await res.json();
      } catch (e) {}

      if (!res.ok) {
        return rejectWithValue(
          data || { message: `Request failed with status ${res.status}` },
        );
      }

      // Example response: { message: "Marked as not-arrived" }
      return data || { message: "Marked as not-arrived" };
    } catch (err) {
      return rejectWithValue({ message: err.message || "Network error" });
    }
  },
);

export const markAppointmentArrived = createAsyncThunk(
  "appointments/markAppointmentArrived",
  async ({ appointmentId, clinicId }, { getState, rejectWithValue }) => {
    try {
      if (!appointmentId) {
        return rejectWithValue({ message: "appointmentId is required" });
      }
      if (!clinicId) {
        return rejectWithValue({ message: "clinicId is required" });
      }

      const token = getAuthToken(getState);
      if (!token) {
        return rejectWithValue({ message: "Authentication token missing" });
      }

      const headers = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      };

      const url = `https://api.mediscript.in/api/reception/${appointmentId}/arrived?clinicId=${clinicId}`;

      const res = await fetch(url, {
        method: "PATCH",
        headers,
        // No body required
      });

      let data = null;
      try {
        data = await res.json();
      } catch (e) {}

      if (!res.ok) {
        return rejectWithValue(
          data || { message: `Request failed with status ${res.status}` },
        );
      }

      // Expected successful response:
      // {
      //   "message": "Patient sent directly to consultation",
      //   "status": "in-consultation",
      //   "appointmentId": "693c0dddfc4ad19bcd22956b",
      //   "patientName": "Rahul Kumar",
      //   "tokenNumber": 2
      // }

      return data;
    } catch (err) {
      return rejectWithValue({ message: err.message || "Network error" });
    }
  },
);

/* ===========================
   THUNK: Update Appointment Status
   =========================== */
export const updateAppointmentStatus = createAsyncThunk(
  "appointments/updateAppointmentStatus",
  async ({ appointmentId, clinicId, status }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.patch(
        `/api/reception/${appointmentId}/status?clinicId=${clinicId}`,
        { status },
      );
      return {
        appointmentId,
        status,
        data: response.data,
      };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to update status",
      );
    }
  },
);

// ========================================
// MARK APPOINTMENT ARRIVAL (ARRIVED / LATE-ARRIVED)
// ========================================
export const markAppointmentArrival = createAsyncThunk(
  "appointments/markAppointmentArrival",
  async (
    { appointmentId, clinicId, status }, // status: "arrived" | "late-arrived"
    { getState, rejectWithValue },
  ) => {
    try {
      if (!appointmentId || !clinicId || !status) {
        return rejectWithValue({ message: "Missing required fields" });
      }

      if (!["arrived", "late-arrived"].includes(status)) {
        return rejectWithValue({ message: "Invalid arrival status" });
      }

      const token = getAuthToken(getState);
      if (!token) {
        return rejectWithValue({ message: "Authentication token missing" });
      }

      const url = `https://api.mediscript.in/api/reception/appointments/mark-arrival?clinicId=${clinicId}`;

      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          appointmentId,
          status, // "arrived" OR "late-arrived"
        }),
      });

      let data = null;
      try {
        data = await res.json();
      } catch (e) {}

      if (!res.ok) {
        return rejectWithValue(
          data || { message: `Request failed with status ${res.status}` },
        );
      }

      return {
        appointmentId,
        status,
        data,
      };
    } catch (err) {
      return rejectWithValue({ message: err.message || "Network error" });
    }
  },
);

// ========================================
// 7. START PENDING REPORT CONSULTATION
// ========================================
export const startPendingReportConsultation = createAsyncThunk(
  "appointments/startPendingReportConsultation",
  async ({ clinicId, appointmentId }, { getState, rejectWithValue }) => {
    try {
      if (!clinicId) {
        return rejectWithValue({ message: "clinicId is required" });
      }
      if (!appointmentId) {
        return rejectWithValue({ message: "appointmentId is required" });
      }

      const token = getAuthToken(getState);
      if (!token) {
        return rejectWithValue({ message: "Authentication token missing" });
      }

      const url = `https://api.mediscript.in/api/reception/start-pending-report?clinicId=${clinicId}`;

      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ appointmentId }),
      });

      let data = null;
      try {
        data = await res.json();
      } catch (e) {}

      if (!res.ok) {
        return rejectWithValue(
          data || { message: `Request failed with status ${res.status}` },
        );
      }

      /*
        Expected response example:
        {
          "message": "Patient sent back to consultation",
          "status": "in_consultation",
          "appointmentId": "...",
          "tokenNumber": 5
        }
      */

      return {
        appointmentId,
        data,
      };
    } catch (err) {
      return rejectWithValue({ message: err.message || "Network error" });
    }
  },
);

// ========================================
// SLICE
// ========================================
const appointmentsSlice = createSlice({
  name: "appointments",
  initialState: {
    items: [],
    creating: false,
    createError: null,
    nextAppointmentId: "",
    fetchingNextId: false,
    fetchNextIdError: null,

    // start consultation
    starting: false,
    startError: null,
    nextToken: null,

    preGeneratedId: "", // <-- holds the generated ID
    preGenerating: false, // <-- loading flag
    preGenerateError: null, // <-- error

    // mark not-arrived
    markingNotArrived: false,
    markNotArrivedError: null,
    lastNotArrivedId: null,
    lastNotArrivedMessage: null,

    // arrival
    markingArrival: false,
    markArrivalError: null,
    lastArrivalStatus: null,
  },
  reducers: {
    clearStartError: (state) => {
      state.startError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // create
      .addCase(createAppointment.pending, (state) => {
        state.creating = true;
        state.createError = null;
      })
      .addCase(createAppointment.fulfilled, (state, action) => {
        state.creating = false;
        state.items.push(action.payload);
      })
      .addCase(createAppointment.rejected, (state, action) => {
        state.creating = false;
        state.createError = action.payload;
      })

      // get next id
      .addCase(getNextAppointmentId.pending, (state) => {
        state.fetchingNextId = true;
        state.fetchNextIdError = null;
      })
      .addCase(getNextAppointmentId.fulfilled, (state, action) => {
        state.fetchingNextId = false;
        state.nextAppointmentId = action.payload.appointmentId;
      })
      .addCase(getNextAppointmentId.rejected, (state, action) => {
        state.fetchingNextId = false;
        state.fetchNextIdError = action.payload;
      })

      // start consultation
      .addCase(startConsultation.pending, (state) => {
        state.starting = true;
        state.startError = null;
      })
      .addCase(startConsultation.fulfilled, (state, action) => {
        state.starting = false;
        state.nextToken =
          action.payload?.tokenNumber || action.payload?.appointmentId;
      })
      .addCase(startConsultation.rejected, (state, action) => {
        state.starting = false;
        state.startError = action.payload;
      })

      // call previous patient
      .addCase(callPreviousPatient.pending, (state) => {
        state.callingPrevious = true;
        state.previousError = null;
      })
      .addCase(callPreviousPatient.fulfilled, (state, action) => {
        state.callingPrevious = false;
        state.previousToken =
          action.payload?.tokenNumber || action.payload?.appointmentId;
      })
      .addCase(callPreviousPatient.rejected, (state, action) => {
        state.callingPrevious = false;
        state.previousError = action.payload;
      })
      // pre-generate appointment ID
      .addCase(preGenerateAppointmentId.pending, (state) => {
        state.preGenerating = true;
        state.preGenerateError = null;
      })
      .addCase(preGenerateAppointmentId.fulfilled, (state, action) => {
        state.preGenerating = false;
        state.preGeneratedId = action.payload.appointmentId;
      })
      .addCase(preGenerateAppointmentId.rejected, (state, action) => {
        state.preGenerating = false;
        state.preGenerateError = action.payload;
      })
      // fetch appointment by id (single fetch)
      .addCase(fetchAppointmentById.pending, (state) => {
        state.fetchingById = true;
        state.fetchByIdError = null;
        state.fetchedItem = null;
      })
      .addCase(fetchAppointmentById.fulfilled, (state, action) => {
        state.fetchingById = false;
        state.fetchedItem = action.payload ?? null;

        // Optionally upsert into items array: replace if exists, else push
        if (action.payload && action.payload._id) {
          const idx = state.items.findIndex(
            (i) => i._id === action.payload._id,
          );
          if (idx >= 0) state.items[idx] = action.payload;
          else state.items.push(action.payload);
        }
      })
      .addCase(fetchAppointmentById.rejected, (state, action) => {
        state.fetchingById = false;
        state.fetchByIdError = action.payload ?? action.error?.message;
      })
      // mark appointment as not-arrived
      .addCase(markAppointmentNotArrived.pending, (state, action) => {
        state.markingNotArrived = true;
        state.markNotArrivedError = null;
      })
      .addCase(markAppointmentNotArrived.fulfilled, (state, action) => {
        state.markingNotArrived = false;
        state.lastNotArrivedId = action.meta.arg.appointmentId;
        state.lastNotArrivedMessage = action.payload?.message || null;

        // Optionally update that appointment in items list (if present)
        const apptId = action.meta.arg.appointmentId;
        const idx = state.items.findIndex(
          (i) =>
            i._id === apptId || i.id === apptId || i.appointmentId === apptId,
        );
        if (idx >= 0) {
          state.items[idx] = {
            ...state.items[idx],
            status: "not_arrived", // or "not-arrived" depending on your backend
          };
        }
      })
      .addCase(markAppointmentNotArrived.rejected, (state, action) => {
        state.markingNotArrived = false;
        state.markNotArrivedError = action.payload ?? action.error?.message;
      })
      /* -------- UPDATE STATUS -------- */
      .addCase(updateAppointmentStatus.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateAppointmentStatus.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(updateAppointmentStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      /* -------- START PENDING REPORT CONSULTATION -------- */
      .addCase(startPendingReportConsultation.pending, (state) => {
        state.startingPendingReport = true;
        state.pendingReportError = null;
      })
      .addCase(startPendingReportConsultation.fulfilled, (state, action) => {
        state.startingPendingReport = false;

        const apptId = action.payload.appointmentId;

        // Update appointment status locally if exists
        const idx = state.items.findIndex(
          (i) =>
            i._id === apptId || i.id === apptId || i.appointmentId === apptId,
        );

        if (idx >= 0) {
          state.items[idx] = {
            ...state.items[idx],
            status: "in_consultation",
          };
        }
      })
      .addCase(startPendingReportConsultation.rejected, (state, action) => {
        state.startingPendingReport = false;
        state.pendingReportError =
          action.payload?.message ||
          action.payload ||
          "Failed to start consultation";
      })
      /* -------- MARK APPOINTMENT ARRIVAL -------- */
      .addCase(markAppointmentArrival.pending, (state) => {
        state.markingArrival = true;
        state.markArrivalError = null;
      })
      .addCase(markAppointmentArrival.fulfilled, (state, action) => {
        state.markingArrival = false;

        const { appointmentId, status } = action.payload;
        state.lastArrivalStatus = status;

        // Update appointment locally
        const idx = state.items.findIndex(
          (i) =>
            i._id === appointmentId ||
            i.id === appointmentId ||
            i.appointmentId === appointmentId,
        );

        if (idx >= 0) {
          state.items[idx] = {
            ...state.items[idx],
            status, // "arrived" or "late-arrived"
          };
        }
      })
      .addCase(markAppointmentArrival.rejected, (state, action) => {
        state.markingArrival = false;
        state.markArrivalError =
          action.payload?.message || action.payload || "Failed to mark arrival";
      });
  },
});

export const { clearStartError } = appointmentsSlice.actions;
export default appointmentsSlice.reducer;
