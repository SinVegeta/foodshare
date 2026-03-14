import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const initialState = {
  pickups: [],
  activePickups: [],
  currentPickup: null,
  isLoading: false,
  error: null
};

// Create pickup request
export const createPickupRequest = createAsyncThunk(
  'pickup/create',
  async (pickupData, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.token;
      const response = await axios.post(`${API_URL}/pickup`, pickupData, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      return response.data;
    } catch (error) {
      const message =
        (error.response && error.response.data && error.response.data.message) ||
        error.message ||
        error.toString();
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Get pickup requests
export const getPickupRequests = createAsyncThunk(
  'pickup/getAll',
  async (params, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.token;
      const response = await axios.get(`${API_URL}/pickup`, {
        params,
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      return response.data;
    } catch (error) {
      const message =
        (error.response && error.response.data && error.response.data.message) ||
        error.message ||
        error.toString();
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Complete pickup
export const completePickup = createAsyncThunk(
  'pickup/complete',
  async ({ id, data }, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.token;
      const response = await axios.put(`${API_URL}/pickup/${id}/complete`, data, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      return response.data;
    } catch (error) {
      const message =
        (error.response && error.response.data && error.response.data.message) ||
        error.message ||
        error.toString();
      return thunkAPI.rejectWithValue(message);
    }
  }
);

const pickupSlice = createSlice({
  name: 'pickup',
  initialState,
  reducers: {
    reset: (state) => {
      state.isLoading = false;
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Create pickup
      .addCase(createPickupRequest.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createPickupRequest.fulfilled, (state, action) => {
        state.isLoading = false;
        state.pickups.unshift(action.payload.data);
      })
      .addCase(createPickupRequest.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Get pickups
      .addCase(getPickupRequests.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getPickupRequests.fulfilled, (state, action) => {
        state.isLoading = false;
        state.pickups = action.payload.data;
      })
      .addCase(getPickupRequests.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Complete pickup
      .addCase(completePickup.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(completePickup.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.pickups.findIndex(p => p._id === action.payload.data.pickupRequest._id);
        if (index !== -1) {
          state.pickups[index] = action.payload.data.pickupRequest;
        }
      })
      .addCase(completePickup.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  }
});

export const { reset } = pickupSlice.actions;
export default pickupSlice.reducer;
