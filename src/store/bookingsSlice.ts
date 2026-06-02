import { createSlice, nanoid, PayloadAction } from '@reduxjs/toolkit';
import type { Booking } from '../types';

export interface BookingsState {
  items: Booking[];
}

const initialState: BookingsState = {
  items: [],
};

const bookingsSlice = createSlice({
  name: 'bookings',
  initialState,
  reducers: {
    addBooking: {
      reducer(state, action: PayloadAction<Booking>) {
        state.items.unshift(action.payload);
      },
      prepare(input: Omit<Booking, 'id' | 'createdAt'>) {
        return {
          payload: {
            ...input,
            id: nanoid(),
            createdAt: new Date().toISOString(),
          } as Booking,
        };
      },
    },
    cancelBooking(state, action: PayloadAction<string>) {
      state.items = state.items.filter((b) => b.id !== action.payload);
    },
    clearBookings(state) {
      state.items = [];
    },
  },
});

export const { addBooking, cancelBooking, clearBookings } = bookingsSlice.actions;
export default bookingsSlice.reducer;
