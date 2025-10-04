import { createSlice, createAsyncThunk } from "@reduxjs/toolkit"
import API from "../../api/axios"

// Async thunks
export const signup = createAsyncThunk("auth/signup", async (userData, { rejectWithValue }) => {
  try {
    const { data } = await API.post("/auth/signup", userData)
    localStorage.setItem("token", data.token)
    localStorage.setItem("user", JSON.stringify(data))
    return data
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Signup failed")
  }
})

export const login = createAsyncThunk("auth/login", async (credentials, { rejectWithValue }) => {
  try {
    const { data } = await API.post("/auth/login", credentials)
    localStorage.setItem("token", data.token)
    localStorage.setItem("user", JSON.stringify(data))
    return data
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Login failed")
  }
})

export const getMe = createAsyncThunk("auth/getMe", async (_, { rejectWithValue }) => {
  try {
    const { data } = await API.get("/auth/me")
    return data
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Failed to fetch user")
  }
})

export const getCountries = createAsyncThunk("auth/getCountries", async (_, { rejectWithValue }) => {
  try {
    const { data } = await API.get("/auth/countries")
    return data
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Failed to fetch countries")
  }
})

const initialState = {
  user: JSON.parse(localStorage.getItem("user")) || null,
  token: localStorage.getItem("token") || null,
  countries: [],
  loading: false,
  error: null,
}

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null
      state.token = null
      localStorage.removeItem("token")
      localStorage.removeItem("user")
    },
    clearError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      // Signup
      .addCase(signup.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(signup.fulfilled, (state, action) => {
        state.loading = false
        state.user = action.payload
        state.token = action.payload.token
      })
      .addCase(signup.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Login
      .addCase(login.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false
        state.user = action.payload
        state.token = action.payload.token
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Get Me
      .addCase(getMe.fulfilled, (state, action) => {
        state.user = { ...state.user, ...action.payload }
      })
      // Get Countries
      .addCase(getCountries.fulfilled, (state, action) => {
        state.countries = action.payload
      })
  },
})

export const { logout, clearError } = authSlice.actions
export default authSlice.reducer
