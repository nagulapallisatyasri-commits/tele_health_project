import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import axios from 'axios'

const initialState = {
  user: null,
  token: localStorage.getItem('token'),
  isAuthenticated: false,
  loading: false,
  error: null,
  successMessage: null
}

export const login = createAsyncThunk(
  'auth/login',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const res = await axios.post('/api/auth/login', { email, password })
      localStorage.setItem('token', res.data.token)
      return res.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Login failed')
    }
  }
)

export const register = createAsyncThunk(
  'auth/register',
  async (userData, { rejectWithValue }) => {
    try {
      const formData = new FormData()
      Object.keys(userData).forEach(key => {
        if (userData[key]) formData.append(key, userData[key])
      })
      
      const res = await axios.post('/api/auth/register', formData)
      localStorage.setItem('token', res.data.token)
      return res.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Registration failed')
    }
  }
)

export const loadUser = createAsyncThunk(
  'auth/loadUser',
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token')
      if (!token) throw new Error('No token')
      
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
      const res = await axios.get('/api/auth/me')
      return res.data
    } catch (error) {
      localStorage.removeItem('token')
      return rejectWithValue(error.message)
    }
  }
)

export const updateProfile = createAsyncThunk(
  'auth/updateProfile',
  async (profileData, { rejectWithValue }) => {
    try {
      const formData = new FormData()
      Object.keys(profileData).forEach(key => {
        if (profileData[key]) formData.append(key, profileData[key])
      })
      
      const res = await axios.put('/api/users/profile', formData)
      return res.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update profile')
    }
  }
)

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null
      state.token = null
      state.isAuthenticated = false
      state.successMessage = null
      localStorage.removeItem('token')
      delete axios.defaults.headers.common['Authorization']
    },
    clearError: (state) => {
      state.error = null
    },
    clearSuccessMessage: (state) => {
      state.successMessage = null
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.loading = true
        state.error = null
        state.successMessage = null
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false
        state.isAuthenticated = true
        state.token = action.payload.token
        state.user = action.payload.user
        state.successMessage = 'Login successful! Redirecting to dashboard...'
        axios.defaults.headers.common['Authorization'] = `Bearer ${action.payload.token}`
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(register.pending, (state) => {
        state.loading = true
        state.error = null
        state.successMessage = null
      })
      .addCase(register.fulfilled, (state, action) => {
        state.loading = false
        state.isAuthenticated = true
        state.token = action.payload.token
        state.user = action.payload.user
        state.successMessage = 'Registration successful! Welcome to TeleHealth!'
        axios.defaults.headers.common['Authorization'] = `Bearer ${action.payload.token}`
      })
      .addCase(register.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(loadUser.pending, (state) => {
        state.loading = true
      })
      .addCase(loadUser.fulfilled, (state, action) => {
        state.loading = false
        state.isAuthenticated = true
        const userData = action.payload.data?.user || {};
        state.user = {
          ...userData,
          id: userData._id,
          patient: action.payload.data?.patient,
          doctor: action.payload.data?.doctor
        }
      })
      .addCase(loadUser.rejected, (state) => {
        state.loading = false
        state.user = null
        state.isAuthenticated = false
      })
      .addCase(updateProfile.pending, (state) => {
        state.loading = true
        state.error = null
        state.successMessage = null
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.loading = false
        if (state.user) {
          state.user = {
            ...state.user,
            ...action.payload.data,
            id: action.payload.data._id || state.user.id
          }
        }
        state.successMessage = 'Profile updated successfully!'
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
  }
})

export const { logout, clearError, clearSuccessMessage } = authSlice.actions
export default authSlice.reducer
