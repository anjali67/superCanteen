import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { postData,deleteWithBody } from "../../utils/apiClient";
import { APPLY_OFFER, REMOVE_OFFER } from "../../api";

// 🔹 Thunk for applying offer
export const applyOffer = createAsyncThunk(
  "offer/applyOffer",
  async (offerData, { rejectWithValue }) => {
    try {
      const response = await postData(APPLY_OFFER, offerData);
      return response;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || error.message || "Failed to apply offer"
      );
    }
  }
);

// 🔹 Thunk for removing offer
export const removeOffer = createAsyncThunk(
  "offer/removeOffer",
  async (offerData, { rejectWithValue }) => {
   
    try {
      const response = await deleteWithBody(REMOVE_OFFER, offerData);
      return response;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || error.message || "Failed to remove offer"
      );
    }
  }
);

// 🔹 Slice
const offerSlice = createSlice({
  name: "offer",
  initialState: {
    loading: false,
    error: null,
    success: false,
    message: "",
    offerResponse: null,
    removeResponse: null,
  },
  reducers: {
    resetOfferState: (state) => {
      state.loading = false;
      state.error = null;
      state.success = false;
      state.message = "";
      state.offerResponse = null;
      state.removeResponse = null;
    },
  },
  extraReducers: (builder) => {
    // Apply offer
    builder
      .addCase(applyOffer.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(applyOffer.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.offerResponse = action.payload;
        state.message = action.payload?.message || "Offer applied successfully";
      })
      .addCase(applyOffer.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.success = false;
      });

    // Remove offer
    builder
      .addCase(removeOffer.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(removeOffer.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.removeResponse = action.payload;
        state.message = action.payload?.message || "Offer removed successfully";
      })
      .addCase(removeOffer.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.success = false;
      });
  },
});

export const { resetOfferState } = offerSlice.actions;
export default offerSlice.reducer;
