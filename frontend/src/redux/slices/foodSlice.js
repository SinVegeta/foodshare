import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const initialState = {
  listings: [],
  currentListing: null,
  nearbyFood: [],
  filters: {
    status: 'available',
    category: '',
    priority: '',
    radius: 10
  },
  pagination: {
    page: 1,
    limit: 20,
    total: 0,
    pages: 0
  },
  isLoading: false,
  error: null
};

// Get all food listings
export const getFoodListings = createAsyncThunk(
  'food/getListings',
  async (params, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.token;
      const response = await axios.get(`${API_URL}/food`, {
        params,
        headers: token ? { Authorization: `Bearer ${token}` } : {}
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

// Get single food listing
export const getFoodListing = createAsyncThunk(
  'food/getListing',
  async (id, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.token;
      const response = await axios.get(`${API_URL}/food/${id}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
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

// Create food listing
export const createFoodListing = createAsyncThunk(
  'food/create',
  async (foodData, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.token;
      const response = await axios.post(`${API_URL}/food`, foodData, {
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

// Get nearby food
export const getNearbyFood = createAsyncThunk(
  'food/getNearby',
  async (location, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.token;
      const response = await axios.get(`${API_URL}/food/nearby`, {
        params: location,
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

const foodSlice = createSlice({
  name: 'food',
  initialState,
  reducers: {
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearCurrentListing: (state) => {
      state.currentListing = null;
    },
    reset: (state) => {
      state.isLoading = false;
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Get listings
      .addCase(getFoodListings.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getFoodListings.fulfilled, (state, action) => {
        state.isLoading = false;
        state.listings = action.payload.data;
        state.pagination = {
          page: action.payload.page,
          limit: action.payload.limit || 20,
          total: action.payload.total,
          pages: action.payload.pages
        };
      })
      .addCase(getFoodListings.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Get single listing
      .addCase(getFoodListing.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getFoodListing.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentListing = action.payload.data;
      })
      .addCase(getFoodListing.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Create listing
      .addCase(createFoodListing.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createFoodListing.fulfilled, (state, action) => {
        state.isLoading = false;
        state.listings.unshift(action.payload.data);
      })
      .addCase(createFoodListing.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Get nearby
      .addCase(getNearbyFood.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getNearbyFood.fulfilled, (state, action) => {
        state.isLoading = false;
        state.nearbyFood = action.payload.data;
      })
      .addCase(getNearbyFood.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  }
});

export const { setFilters, clearCurrentListing, reset } = foodSlice.actions;
export default foodSlice.reducer;
