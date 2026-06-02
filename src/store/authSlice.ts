import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { User } from '../types';

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}

const defaultUser: User = {
  id: 'u_local',
  name: 'Elvis Bogsangit',
  email: 'bogsangitelvis@gmail.com',
  memberSince: '2024-03-12',
};

const initialState: AuthState = {
  user: defaultUser,
  isAuthenticated: true,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    signIn(state, action: PayloadAction<User>) {
      state.user = action.payload;
      state.isAuthenticated = true;
    },
    signOut(state) {
      state.user = null;
      state.isAuthenticated = false;
    },
    updateProfile(state, action: PayloadAction<Partial<User>>) {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
      }
    },
  },
});

export const { signIn, signOut, updateProfile } = authSlice.actions;
export default authSlice.reducer;
