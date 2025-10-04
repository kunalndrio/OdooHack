import { createSlice, createAsyncThunk } from "@reduxjs/toolkit"
import API from "../../api/axios"

// Async thunks
export const getUsers = createAsyncThunk("users/getAll", async (_, { rejectWithValue }) => {
  try {
    const { data } = await API.get("/users")
    return data
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Failed to fetch users")
  }
})

export const createUser = createAsyncThunk("users/create", async (userData, { rejectWithValue }) => {
  try {
    const { data } = await API.post("/users", userData)
    return data
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Failed to create user")
  }
})

export const getManagers = createAsyncThunk("users/getManagers", async (_, { rejectWithValue }) => {
  try {
    const { data } = await API.get("/users/managers/list")
    return data
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Failed to fetch managers")
  }
})

const initialState = {
  users: [],
  managers: [],
  loading: false,
  error: null,
}

const userSlice = createSlice({
  name: "users",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getUsers.pending, (state) => {
        state.loading = true
      })
      .addCase(getUsers.fulfilled, (state, action) => {
        state.loading = false
        state.users = action.payload
      })
      .addCase(getUsers.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(createUser.fulfilled, (state, action) => {
        state.users.push(action.payload)
      })
      .addCase(getManagers.fulfilled, (state, action) => {
        state.managers = action.payload
      })
  },
})

export const { clearError } = userSlice.actions
export default userSlice.reducer
