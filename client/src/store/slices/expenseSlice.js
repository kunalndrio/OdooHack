import { createSlice, createAsyncThunk } from "@reduxjs/toolkit"
import API from "../../api/axios"

// Async thunks
export const createExpense = createAsyncThunk("expenses/create", async (expenseData, { rejectWithValue }) => {
  try {
    const { data } = await API.post("/expenses", expenseData)
    return data
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Failed to create expense")
  }
})

export const getMyExpenses = createAsyncThunk("expenses/getMyExpenses", async (_, { rejectWithValue }) => {
  try {
    const { data } = await API.get("/expenses/my-expenses")
    return data
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Failed to fetch expenses")
  }
})

export const getTeamExpenses = createAsyncThunk("expenses/getTeamExpenses", async (_, { rejectWithValue }) => {
  try {
    const { data } = await API.get("/expenses/team-expenses")
    return data
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Failed to fetch team expenses")
  }
})

export const getPendingApprovals = createAsyncThunk("expenses/getPendingApprovals", async (_, { rejectWithValue }) => {
  try {
    const { data } = await API.get("/expenses/pending-approval")
    return data
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Failed to fetch pending approvals")
  }
})

export const approveExpense = createAsyncThunk(
  "expenses/approve",
  async ({ expenseId, comment }, { rejectWithValue }) => {
    try {
      const { data } = await API.put(`/expenses/${expenseId}/approve`, { comment })
      return data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to approve expense")
    }
  },
)

export const rejectExpense = createAsyncThunk(
  "expenses/reject",
  async ({ expenseId, comment }, { rejectWithValue }) => {
    try {
      const { data } = await API.put(`/expenses/${expenseId}/reject`, { comment })
      return data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to reject expense")
    }
  },
)

const initialState = {
  myExpenses: [],
  teamExpenses: [],
  pendingApprovals: [],
  loading: false,
  error: null,
  success: false,
}

const expenseSlice = createSlice({
  name: "expenses",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
    clearSuccess: (state) => {
      state.success = false
    },
  },
  extraReducers: (builder) => {
    builder
      // Create Expense
      .addCase(createExpense.pending, (state) => {
        state.loading = true
        state.error = null
        state.success = false
      })
      .addCase(createExpense.fulfilled, (state, action) => {
        state.loading = false
        state.success = true
        state.myExpenses.unshift(action.payload)
      })
      .addCase(createExpense.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Get My Expenses
      .addCase(getMyExpenses.pending, (state) => {
        state.loading = true
      })
      .addCase(getMyExpenses.fulfilled, (state, action) => {
        state.loading = false
        state.myExpenses = action.payload
      })
      .addCase(getMyExpenses.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Get Team Expenses
      .addCase(getTeamExpenses.fulfilled, (state, action) => {
        state.teamExpenses = action.payload
      })
      // Get Pending Approvals
      .addCase(getPendingApprovals.fulfilled, (state, action) => {
        state.pendingApprovals = action.payload
      })
      // Approve Expense
      .addCase(approveExpense.fulfilled, (state, action) => {
        state.pendingApprovals = state.pendingApprovals.filter((exp) => exp._id !== action.payload._id)
        state.success = true
      })
      // Reject Expense
      .addCase(rejectExpense.fulfilled, (state, action) => {
        state.pendingApprovals = state.pendingApprovals.filter((exp) => exp._id !== action.payload._id)
        state.success = true
      })
  },
})

export const { clearError, clearSuccess } = expenseSlice.actions
export default expenseSlice.reducer
