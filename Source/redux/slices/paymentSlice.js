import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { postData , getData} from "../../utils/apiClient";
import { CREATE_ORDER , GET_RAZORPAY_KEY,VERIFY_PAYMENT} from "../../api";
import { clearCart } from "./cartSlice";

export const createOrder = createAsyncThunk(
  'payment/createOrder',
 async (orderData , { rejectWithValue }) => {
    try {
      const response = await postData(CREATE_ORDER, orderData);
      return response;
    } catch (err) {
      console.log("error is", err);
      // Return only serializable parts
      const message = err.response?.data?.message || err.message || 'Failed to create order';
      const data = err.response?.data || null;

      return rejectWithValue({ message, data });
    }
  }
);
export const getRazorpayKey = createAsyncThunk(
  'payment/getKey',
  async (_, { rejectWithValue }) => {
    try {
    const response = await getData(GET_RAZORPAY_KEY);
     return response;
    } catch (error) {
      return rejectWithValue(error.response?.message || error.message || 'Failed to get Razorpay key');
    }
  }
);


export const verifyPayment = createAsyncThunk(
  'payment/verify',
  async (paymentData, { rejectWithValue }) => {
    try {
      const response = await postData(VERIFY_PAYMENT, paymentData);
         dispatch(clearCart());
  
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message || 'Payment verification failed');
    }
  }
);

const paymentSlice = createSlice({
  name: 'payment',
  initialState: {
  razorpayKey: '',
  orderId: null,
  loading: false,
  error: null,
  verificationLoading: false,
  verificationError: null,
  isVerified: false
  },
  reducers: {
    clearPaymentState: (state) => {
      state.razorpayKey = '';
      state.orderId = null;
      state.loading = false;
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
    .addCase(createOrder.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
  .addCase(createOrder.fulfilled, (state, action) => {
  state.loading = false;
  state.orderId = action.payload?.RazorpayOrderId;
})
.addCase(createOrder.rejected, (state, action) => {
  state.loading = false;
  state.error = action.payload;  
})
.addCase(getRazorpayKey.fulfilled, (state, action) => {
  state.loading = false;
  state.razorpayKey = action.payload?.key || '';
})   
.addCase(getRazorpayKey.rejected, (state, action) => {
    state.loading = false;
    state.error = action.payload;
      })
  .addCase(verifyPayment.pending, (state) => {
    state.verificationLoading = true;
    state.verificationError = null;
    state.isVerified = false;
  })
  .addCase(verifyPayment.fulfilled, (state, action) => {
    state.verificationLoading = false;
    state.isVerified = true;
  })
  .addCase(verifyPayment.rejected, (state, action) => {
    state.verificationLoading = false;
    state.verificationError = action.payload;
    state.isVerified = false;

    console.log("FAILED RESPONSE --->",action.payload)
  });
  }
});

export const { clearPaymentState } = paymentSlice.actions;
export default paymentSlice.reducer;