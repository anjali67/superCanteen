import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getData } from '../../utils/apiClient';
import { GET_SHIPPING_RATE } from '../../api';

// Async thunk for fetching shipping rate
export const getShippingRate = createAsyncThunk(
  'shipping/getShippingRate',
  async (_, thunkAPI) => {
    try {
      const data = await getData(GET_SHIPPING_RATE);
      console.log("FETCHED SHIPPING RATE:",data)
      return data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || error.message || 'Failed to fetch shipping rate'
      );
    }
  }
);

const initialState = {
  shippingRate: null,
  loading: false,
  error: null,
  success: false,
};

const shippingSlice = createSlice({
  name: 'shipping',
  initialState,
  reducers: {
    clearShippingError: (state) => {
      state.error = null;
    },
    resetShippingState: (state) => {
      state.shippingRate = null;
      state.loading = false;
      state.error = null;
      state.success = false;
    },
    // Helper action to calculate delivery charge
    calculateDeliveryCharge: (state, action) => {
      const { subtotal } = action.payload;
      if (state.shippingRate) {
        const { minPurchase, shippingCharge } = state.shippingRate;
        return subtotal >= minPurchase ? 0 : shippingCharge;
      }
      return 0; // No fallback, return 0 if shipping rate is not loaded
    },
  },
  extraReducers: (builder) => {
    builder
      // Get Shipping Rate
      .addCase(getShippingRate.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(getShippingRate.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.shippingRate = action.payload.rate;
      })
      .addCase(getShippingRate.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.success = false;
      });
  },
});

export const { 
  clearShippingError, 
  resetShippingState, 
  calculateDeliveryCharge 
} = shippingSlice.actions;

export default shippingSlice.reducer;