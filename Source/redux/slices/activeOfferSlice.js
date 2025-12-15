import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getData } from "../../utils/apiClient";
import { GET_ACTIVE_OFFERS } from  "../../api"
export const fetchActiveOffers = createAsyncThunk(
  "offers/fetchActiveOffers",
  async (_, { rejectWithValue }) => {
    try {
      const response = await getData(GET_ACTIVE_OFFERS);
      return response;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || error.message || "Failed to fetch active offers"
      );
    }
  }
);

// 🔹 Slice
const activeOffersSlice = createSlice({
  name: "activeOffers",
  initialState: {
    loading: false,
    error: null,
    success: false,
    message: "",
    offers: [],
    offersResponse: null,
  },
  reducers: {
    resetOffersState: (state) => {
      state.loading = false;
      state.error = null;
      state.success = false;
      state.message = "";
      state.offers = [];
      state.offersResponse = null;
    },
    clearOffersError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch active offers
    builder
      .addCase(fetchActiveOffers.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(fetchActiveOffers.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.offersResponse = action.payload;
        state.offers = action.payload?.data || [];
        state.message = action.payload?.message || "Active offers fetched successfully";
      })
      .addCase(fetchActiveOffers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.success = false;
        state.offers = [];
      });
  },
});

export const { resetOffersState, clearOffersError } = activeOffersSlice.actions;
export default activeOffersSlice.reducer

