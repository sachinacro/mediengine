// src/redux/slices/expenseSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../utils/axiosInstance";
import { API_URL } from "../../utils/baseurl";

// ---------------- ADD EXPENSE ----------------
// ---------------- ADD EXPENSE ----------------
export const addClinicExpense = createAsyncThunk(
  "expense/addClinicExpense",
  async (
    { clinicId, doctorId, expenseData },
    { getState, rejectWithValue }
  ) => {
    try {
      const token =
        getState().auth?.token ||
        localStorage.getItem("accessToken") ||
        localStorage.getItem("token");

      if (!token) {
        return rejectWithValue("No authentication token found");
      }

      // FIXED PAYLOAD
      const payload = {
        clinicId,
        doctorId,
        type: expenseData.type,
        description: expenseData.description,
        amount: expenseData.amount,
        date: expenseData.date,

        // ⬇⬇⬇ FIX START — send customType when type = Other
        ...(expenseData.customType && {
          customType: expenseData.customType,
        }),
        // ⬆⬆⬆ FIX END
      };

      const response = await axiosInstance.post(
        `${API_URL}/api/reception/billing/expense?clinicId=${clinicId}`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          withCredentials: true,
        }
      );

      return response.data.expense;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to add clinic expense"
      );
    }
  }
);

// ---------------- FETCH EXPENSES ----------------
// export const fetchClinicExpenses = createAsyncThunk(
//   "expense/fetchClinicExpenses",
//   async (clinicId, { getState, rejectWithValue }) => {
//     try {
//       const token =
//         getState().auth?.token ||
//         localStorage.getItem("accessToken") ||
//         localStorage.getItem("token");

//       if (!token) {
//         return rejectWithValue("No authentication token found");
//       }

//       const response = await axiosInstance.get(
//         `${API_URL}/api/reception/billing/expenses`,
//         {
//           params: { clinicId },   // ✅ safer & cleaner way
//           headers: {
//             Authorization: `Bearer ${token}`,
//             "Content-Type": "application/json",
//           },
//           withCredentials: true,
//         }
//       );

//       console.log("✅ Fetch Clinic Expenses:", response.data);

//       // return array only
//       return response.data?.expenses || [];
//     } catch (error) {
//       console.error("❌ Fetch Clinic Expenses Error:", error);

//       return rejectWithValue(
//         error.response?.data?.message ||
//           error.message ||
//           "Failed to fetch clinic expenses"
//       );
//     }
//   }
// );

export const fetchClinicExpenses = createAsyncThunk(
  "expense/fetchClinicExpenses",
  async (
    { clinicId, filter, type, startDate, endDate },
    { getState, rejectWithValue }
  ) => {
    try {
      const token =
        getState().auth?.token ||
        localStorage.getItem("accessToken") ||
        localStorage.getItem("token");

      if (!token) return rejectWithValue("No authentication token found");

      const response = await axiosInstance.get(
        `${API_URL}/api/reception/billing/expenses`,
        {
          params: {
            clinicId,
            filter, // daily | monthly
            type,
            startDate,
            endDate,
          },
          headers: {
            Authorization: `Bearer ${token}`,
          },
          withCredentials: true,
        }
      );

      return response.data?.expenses || [];
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.error || "Failed to fetch expenses"
      );
    }
  }
);

// ---------------- UPDATE EXPENSE (PUT) ----------------
// ---------------- UPDATE EXPENSE ----------------
export const updateClinicExpense = createAsyncThunk(
  "expense/updateClinicExpense",
  async (
    { clinicId, expenseId, updatedData },
    { getState, rejectWithValue }
  ) => {
    try {
      const token =
        getState().auth?.token ||
        localStorage.getItem("accessToken") ||
        localStorage.getItem("token");

      if (!token) return rejectWithValue("No authentication token found");

      // 🔥 Allow "Other" now (because customType is included)
      if (updatedData.type === "Other" && !updatedData.customType) {
        return rejectWithValue("Custom category required");
      }

      const response = await axiosInstance.put(
        `${API_URL}/api/reception/billing/expense/${expenseId}`,
        updatedData,
        {
          params: { clinicId },
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          withCredentials: true,
        }
      );

      return response.data.expense;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to update clinic expense"
      );
    }
  }
);

// ---------------- DELETE EXPENSE ----------------
export const deleteClinicExpense = createAsyncThunk(
  "expense/deleteClinicExpense",
  async ({ clinicId, expenseId }, { getState, rejectWithValue }) => {
    try {
      const token =
        getState().auth?.token ||
        localStorage.getItem("accessToken") ||
        localStorage.getItem("token");

      if (!token) {
        return rejectWithValue("No authentication token found");
      }

      const response = await axiosInstance.delete(
        `${API_URL}/api/reception/billing/expense/${expenseId}?clinicId=${clinicId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          withCredentials: true,
        }
      );

      console.log("✅ Delete Clinic Expense Response:", response.data);
      return expenseId;
    } catch (error) {
      console.error("❌ Delete Clinic Expense Error:", error);
      return rejectWithValue(
        error.response?.data?.message || "Failed to delete clinic expense"
      );
    }
  }
);

const expenseSlice = createSlice({
  name: "expense",
  initialState: {
    loading: false,
    error: null,
    message: null,
    expenses: [],
  },
  reducers: {
    clearExpenseMessage: (state) => {
      state.message = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // ADD EXPENSE
      .addCase(addClinicExpense.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addClinicExpense.fulfilled, (state, action) => {
        state.loading = false;
        // state.message = "Expense added successfully!";
        state.expenses.push(action.payload);
      })
      .addCase(addClinicExpense.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // FETCH EXPENSES
      .addCase(fetchClinicExpenses.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchClinicExpenses.fulfilled, (state, action) => {
        state.loading = false;
        state.expenses = action.payload;
      })
      .addCase(fetchClinicExpenses.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // UPDATE EXPENSE
      .addCase(updateClinicExpense.pending, (state) => {
        state.loading = true;
      })
      .addCase(updateClinicExpense.fulfilled, (state, action) => {
        state.loading = false;
        // state.message = "Expense updated successfully!";
        const index = state.expenses.findIndex(
          (exp) => exp._id === action.payload._id
        );
        if (index !== -1) {
          state.expenses[index] = action.payload;
        }
      })
      .addCase(updateClinicExpense.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // DELETE EXPENSE
      .addCase(deleteClinicExpense.pending, (state) => {
        state.loading = true;
      })
      .addCase(deleteClinicExpense.fulfilled, (state, action) => {
        state.loading = false;
        // state.message = "Expense deleted successfully!";
        state.expenses = state.expenses.filter(
          (exp) => exp._id !== action.payload
        );
      })
      .addCase(deleteClinicExpense.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearExpenseMessage } = expenseSlice.actions;
export default expenseSlice.reducer;
