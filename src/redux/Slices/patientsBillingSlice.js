import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { API_URL } from "../../utils/baseurl";
import { toast } from "react-toastify";

const BASE_URL = API_URL;

const getAuthDataFromStorage = () => {
  const clinicId = localStorage.getItem("selectedClinicId");
  const token = localStorage.getItem("token");

  return { clinicId, token };
};

// --- API Endpoints and Thunks ---

// 1. Fetch Patient by UHID (GET) - For Patient **Search** (single patient)
export const fetchPatientByUhid = createAsyncThunk(
  "patientBilling/fetchPatientByUhid",
  async ({ uhid, name }, { rejectWithValue }) => {
    try {
      const { clinicId, token } = getAuthDataFromStorage();

      if (!clinicId || !token) {
        return rejectWithValue(
          "Authentication data (clinic ID or token) is missing. Please log in.",
        );
      }

      const response = await axios.get(
        `${BASE_URL}/api/reception/patient/search`,
        {
          params: {
            clinicId: clinicId,
            uhid: uhid, // sent exactly like cURL
            name: name, // sent exactly like cURL
          },
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      return response.data;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.error ||
          error?.response?.data?.message ||
          error.message ||
          "Failed to search patient",
      );
    }
  },
);

// 2. Fetch Billing Settings (GET) - For Bill Creation Defaults
export const fetchBillingSettings = createAsyncThunk(
  "patientBilling/fetchSettings",
  async (_, { rejectWithValue }) => {
    const { token, clinicId } = getAuthDataFromStorage();
    if (!token) {
      return rejectWithValue("Authentication token is missing. Please log in.");
    }
    try {
      const url = `${BASE_URL}/api/billing-settings/${clinicId}`;
      const response = await axios.get(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue({
        status: error.response?.status || 500,
        message:
          error.response?.data?.message ||
          error.response?.data?.error || // 👈 yahin convert ho gaya
          "Failed to fetch billing settings.",
      });
    }
  },
);

// 3. Generate Bill (POST) - Creates a new Bill
export const generateBill = createAsyncThunk(
  "patientBilling/generateBill",
  async ({ billData }, { rejectWithValue }) => {
    const { clinicId, token } = getAuthDataFromStorage();
    if (!clinicId || !token) {
      return rejectWithValue(
        "Authentication data (clinic ID or token) is missing. Cannot generate bill.",
      );
    }
    try {
      const url = `${BASE_URL}/api/reception/billing/generate?clinicId=${clinicId}`;
      const response = await axios.post(url, billData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Bill generation failed",
      );
    }
  },
);

// 4. Fetch Clinic Receipts (GET) - For Patient Ledger **Billing Data**
export const fetchClinicReceipts = createAsyncThunk(
  "patientBilling/fetchClinicReceipts",
  async ({ startDate, endDate } = {}, { rejectWithValue }) => {
    const { token, clinicId } = getAuthDataFromStorage();

    if (!token || !clinicId) {
      return rejectWithValue("Authentication is required to fetch receipts.");
    }

    try {
      const url = `${BASE_URL}/api/reception/billing/clinic/${clinicId}`;

      const response = await axios.get(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        params: {
          startDate,
          endDate,
        },
      });

      console.log("Receipts API Response:", response.data);
      return response.data;
    } catch (error) {
      const errorMessage =
        error.response?.data?.error ||
        error.message ||
        "Failed to fetch receipts.";

      console.error(
        "Receipts Fetch Error:",
        error.response?.data || error.message,
      );

      return rejectWithValue(errorMessage);
    }
  },
);

// 5. Fetch All Patients (GET) - For Patient Ledger **Patient Data**
export const fetchPatientsForLedger = createAsyncThunk(
  "patientBilling/fetchPatientsForLedger",
  async (_, { rejectWithValue }) => {
    const { token, clinicId } = getAuthDataFromStorage();

    if (!token || !clinicId) {
      return rejectWithValue(
        "Authentication is required to fetch patient list.",
      );
    }

    try {
      // NOTE: Update this URL to your actual endpoint for fetching the full patient list
      const url = `${BASE_URL}/api/reception/patients/clinic/${clinicId}`;

      const response = await axios.get(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      // Assuming the response.data is an array of patient objects
      return response.data;
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to fetch patient list for ledger.";
      console.error(
        `Patients Ledger Fetch - Failure Error: ${errorMessage} `,
        error.response?.data || error.message,
      );
      return rejectWithValue(errorMessage);
    }
  },
);

// 6.  Print Receipt PDF (GET) - Opens the PDF in a new window
export const printReceiptPdf = createAsyncThunk(
  "patientBilling/printReceiptPdf",
  async ({ billId }, { rejectWithValue }) => {
    const { token, clinicId } = getAuthDataFromStorage();

    if (!token || !clinicId) {
      return rejectWithValue(
        "Authentication is required to print the receipt.",
      );
    }

    try {
      const url = `${BASE_URL}/api/reception/billing/pdf/${billId}?clinicId=${clinicId}`;

      // Set responseType: 'blob' to handle the PDF file data
      const response = await axios.get(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        responseType: "blob",
      });

      // Create a URL for the blob data and open it in a new tab
      const pdfBlob = new Blob([response.data], { type: "application/pdf" });
      const pdfUrl = URL.createObjectURL(pdfBlob);
      window.open(pdfUrl, "_blank");

      return true; // Indicate success
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to print receipt. Please check if the bill ID is correct.";
      console.error(
        `Print Receipt PDF - Failure Error: ${errorMessage} `,
        error.response?.data || error.message,
      );
      return rejectWithValue(errorMessage);
    }
  },
);

// 7. Fetch ledger data
export const fetchBillingLedger = createAsyncThunk(
  "patientBilling/fetchBillingLedger",

  async (
    { range, startDate = null, endDate = null, uhid = null },
    { rejectWithValue },
  ) => {
    const { token, clinicId } = getAuthDataFromStorage();
    if (!token || !clinicId) {
      return rejectWithValue("Authentication is required to fetch the ledger.");
    }

    if (range === "UHID" && !uhid) {
      return [];
    }

    try {
      let url = `${BASE_URL}/api/reception/billing/ledger?clinicId=${clinicId}&range=${range}`;

      if (uhid) {
        url += `&uhid=${uhid}`;
      }

      if (range === "calendar" && startDate && endDate) {
        url += `&startDate=${startDate}&endDate=${endDate}`;
      }

      const response = await axios.get(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      return response.data?.ledger || [];
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to fetch billing ledger.";
      console.error(
        `Billing Ledger Fetch - Failure Error: ${errorMessage} `,
        error.response?.data || error,
      );
      return rejectWithValue(errorMessage);
    }
  },
);
// 8 Fetch finance summary
// export const fetchFinanceSummary = createAsyncThunk(
//   "patientBilling/fetchFinanceSummary",
//   async ({ range }, { rejectWithValue }) => {
//     const { token, clinicId } = getAuthDataFromStorage();

//     try {
//       const params = new URLSearchParams();

//       // send ONLY what backend needs
//       if (range === "daily") {
//         params.append("date", new Date().toISOString());
//       }

//       if (range === "monthly") {
//         const today = new Date();
//         const month = `${today.getFullYear()}-${String(
//           today.getMonth() + 1,
//         ).padStart(2, "0")}`;

//         params.append("month", month);
//       }

//       if (range === "yearly") {
//         params.append("year", new Date().getFullYear());
//       }

//       const url = `${BASE_URL}/api/reception/billing/finance-summary/${clinicId}?${params}`;

//       const response = await axios.get(url, {
//         headers: {
//           Authorization: `Bearer ${token}`,
//         },
//       });

//       return response.data.financeSummary;
//     } catch (error) {
//       return rejectWithValue(error.message);
//     }
//   },
// );

export const fetchFinanceSummary = createAsyncThunk(
  "patientBilling/fetchFinanceSummary",
  async ({ range }, { rejectWithValue }) => {
    const { token, clinicId } = getAuthDataFromStorage();

    try {
      const params = new URLSearchParams();
      const today = new Date();

      // DAILY
      if (range === "daily") {
        params.append("date", today.toISOString());
      }

      // ✅ WEEKLY (Monday → Sunday)
      else if (range === "weekly") {
        const day = today.getDay(); // 0 = Sunday
        const diffToMonday = day === 0 ? -6 : 1 - day;

        const weekStart = new Date(today);
        weekStart.setDate(today.getDate() + diffToMonday);
        weekStart.setHours(0, 0, 0, 0);

        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 6);
        weekEnd.setHours(23, 59, 59, 999);

        params.append("startDate", weekStart.toISOString());
        params.append("endDate", weekEnd.toISOString());
      }

      // MONTHLY
      else if (range === "monthly") {
        const month = `${today.getFullYear()}-${String(
          today.getMonth() + 1,
        ).padStart(2, "0")}`;

        params.append("month", month);
      }

      // YEARLY
      else if (range === "yearly") {
        params.append("year", today.getFullYear());
      }

      const url = `${BASE_URL}/api/reception/billing/finance-summary/${clinicId}?${params}`;

      const response = await axios.get(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      return response.data.financeSummary;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

const initialState = {
  // State for Patient Search (single patient)
  patient: null,
  patientStatus: "idle",
  patientList: [],
  patientError: null,

  // State for Billing Settings
  settings: null,
  settingsStatus: "idle",
  settingsError: null,

  // State for Bill Generation
  billResponse: null,
  billStatus: "idle",
  billError: null,

  // State for Clinic Receipts (Data for PatientLedger billing)
  receipts: [],
  receiptsStatus: "idle",
  receiptsError: null,

  // State for All Patients (Data for PatientLedger patient details)
  allPatients: [],
  allPatientsStatus: "idle",
  allPatientsError: null,

  // NEW: State for PDF Printing
  printStatus: "idle",
  printError: null,

  // ledgre state
  ledgerData: [],
  ledgerStatus: "idle",
  ledgerError: null,

  financeSummary: {
    dailyIncome: 0,
    weeklyIncome: 0, // ✅ ADD THIS
    monthlyIncome: 0,
    yearlyIncome: 0,

    dailyExpenses: 0,
    weeklyExpenses: 0, // ✅ ADD THIS
    monthlyExpenses: 0,
    yearlyExpenses: 0,
  },
  summaryStatus: "idle", // 'idle', 'loading', 'succeeded', 'failed'
  summaryError: null,
};

export const patientBillingSlice = createSlice({
  name: "patientBilling",
  initialState,
  reducers: {
    resetBillState: (state) => {
      state.billResponse = null;
      state.billStatus = "idle";
      state.billError = null;
    },
    resetPatientState: (state) => {
      state.patient = null;
      state.patientList = [];
      state.patientStatus = "idle";
      state.patientError = null;
    },
    // 👇 ADD THIS
    selectPatient: (state, action) => {
      state.patient = action.payload;
      state.patientList = [];
    },
    resetReceiptsState: (state) => {
      state.receipts = [];
      state.receiptsStatus = "idle";
      state.receiptsError = null;
    },
    /** Resets the allPatients state for the Ledger component */
    resetAllPatientsState: (state) => {
      state.allPatients = [];
      state.allPatientsStatus = "idle";
      state.allPatientsError = null;
    },
    // NEW: Reset print state
    resetPrintState: (state) => {
      state.printStatus = "idle";
      state.printError = null;
    },

    // Reset ledger state

    resetLedgerState: (state) => {
      state.ledgerData = [];
      state.ledgerStatus = "idle";
      state.ledgerError = null;
    },

    // Reste Fince summary
    resetSummaryState: (state) => {
      state.financeSummary = {
        dailyCollection: 0,
        monthlyIncome: 0,
        totalExpenses: 0,
      };
      state.summaryStatus = "idle";
      state.summaryError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // fetchPatientByUhid cases
      .addCase(fetchPatientByUhid.pending, (state) => {
        state.patientStatus = "loading";
        state.patientError = null;
      })
      .addCase(fetchPatientByUhid.fulfilled, (state, action) => {
        state.patientStatus = "succeeded";

        const patients = action.payload?.patients || [];

        state.patientList = patients;

        // Auto-select if exactly ONE patient
        state.patient = patients.length === 1 ? patients[0] : null;
      })

      .addCase(fetchPatientByUhid.rejected, (state, action) => {
        state.patientStatus = "failed";
        state.patientError = action.payload;
        state.patient = null;
      })

      // fetchBillingSettings cases
      .addCase(fetchBillingSettings.pending, (state) => {
        state.settingsStatus = "loading";
        state.settingsError = null;
      })
      .addCase(fetchBillingSettings.fulfilled, (state, action) => {
        state.settingsStatus = "succeeded";
        state.settings = action.payload;
      })
      .addCase(fetchBillingSettings.rejected, (state, action) => {
        state.settingsStatus = "failed";
        state.settingsError = action.payload;
        if (action.payload?.status === 404) {
          toast.error(
            "Billing settings not found. Please go to clinic billing settings and create one.",
          );
        } else {
          console.log("error", error);
        }
      })

      // generateBill cases
      .addCase(generateBill.pending, (state) => {
        state.billStatus = "loading";
        state.billError = null;
        state.billResponse = null;
      })
      .addCase(generateBill.fulfilled, (state, action) => {
        state.billStatus = "succeeded";
        state.billResponse = action.payload;
      })
      .addCase(generateBill.rejected, (state, action) => {
        state.billStatus = "failed";
        state.billError = action.payload;
      })

      .addCase(fetchClinicReceipts.pending, (state) => {
        state.receiptsStatus = "loading";
        state.receiptsError = null;
      })
      .addCase(fetchClinicReceipts.fulfilled, (state, action) => {
        state.receiptsStatus = "succeeded";
        state.receipts = action.payload;
      })
      .addCase(fetchClinicReceipts.rejected, (state, action) => {
        state.receiptsStatus = "failed";
        state.receiptsError = action.payload;
        state.receipts = [];
      })

      // fetchPatientsForLedger cases (Ledger Patient Data)
      .addCase(fetchPatientsForLedger.pending, (state) => {
        state.allPatientsStatus = "loading";
        state.allPatientsError = null;
      })
      .addCase(fetchPatientsForLedger.fulfilled, (state, action) => {
        state.allPatientsStatus = "succeeded";
        state.allPatients = action.payload;
      })
      .addCase(fetchPatientsForLedger.rejected, (state, action) => {
        state.allPatientsStatus = "failed";
        state.allPatientsError = action.payload;
        state.allPatients = [];
      })

      // NEW: printReceiptPdf cases
      .addCase(printReceiptPdf.pending, (state) => {
        state.printStatus = "loading";
        state.printError = null;
      })
      .addCase(printReceiptPdf.fulfilled, (state) => {
        state.printStatus = "succeeded";
      })
      .addCase(printReceiptPdf.rejected, (state, action) => {
        state.printStatus = "failed";
        state.printError = action.payload;
      })

      // Ledger cases
      .addCase(fetchBillingLedger.pending, (state) => {
        state.ledgerStatus = "loading";
        state.ledgerError = null;
      })

      .addCase(fetchBillingLedger.fulfilled, (state, action) => {
        state.ledgerStatus = "succeeded";
        state.ledgerData = action.payload;
      })
      .addCase(fetchBillingLedger.rejected, (state, action) => {
        state.ledgerStatus = "failed";
        state.ledgerError = action.payload;
        state.ledgerData = [];
      })

      // Finance summary
      .addCase(fetchFinanceSummary.pending, (state) => {
        state.summaryStatus = "loading";
        state.summaryError = null;
      })
      .addCase(fetchFinanceSummary.fulfilled, (state, action) => {
        state.summaryStatus = "succeeded";
        state.financeSummary = action.payload;
      })
      .addCase(fetchFinanceSummary.rejected, (state, action) => {
        state.summaryStatus = "failed";
        state.summaryError = action.payload;
      });
  },
});

export const {
  resetBillState,
  resetPatientState,
  resetReceiptsState,
  resetAllPatientsState,
  resetPrintState,
  resetLedgerState,
  selectPatient,
} = patientBillingSlice.actions;

export default patientBillingSlice.reducer;
