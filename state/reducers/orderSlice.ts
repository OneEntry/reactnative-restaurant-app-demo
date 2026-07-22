import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface OrderState {
  delivery_address: string;
  phone: string;
  timeISO: string;
  paymentMethod: string;
  comment: string;
  currency: string;
  [key: string]: any;
}

const initialState: OrderState = {
  delivery_address: '',
  phone: '',
  timeISO: '',
  paymentMethod: '',
  comment: '',
  currency: '',
};

const orderSlice = createSlice({
  name: 'order',
  initialState,
  reducers: {
    setAddress(state, action: { payload: string }) {
      state.delivery_address = action.payload;
    },
    setPhone(state, action: { payload: string }) {
      state.phone = action.payload;
    },
    setTimeISO(state, action: { payload: string }) {
      state.timeISO = action.payload;
    },
    setPaymentMethod(state, action: { payload: string }) {
      state.paymentMethod = action.payload;
    },
    setComment(state, action: { payload: string }) {
      state.comment = action.payload;
    },
    setCurrency(state, action: { payload: string }) {
      state.currency = action.payload;
    },
    clearOrder: {
      reducer: (state: OrderState) => {
        Object.assign(state, initialState);
      },
      prepare: () => ({payload: undefined}),
    },
    setCustomField(state, action: { payload: { key: string; value: string } }) {
      state[action.payload.key] = action.payload.value;
    },
  },
});

export const {
  setAddress,
  setPhone,
  setTimeISO,
  setPaymentMethod,
  setComment,
  setCurrency,
  clearOrder,
  setCustomField,
} = orderSlice.actions;

export default orderSlice.reducer;
