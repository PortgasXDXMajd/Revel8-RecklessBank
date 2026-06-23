import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { RootState, AppDispatch } from '../../app/store';

type Banner = { kind: 'error' | 'flash'; message: string } | null;
interface UiState {
  banner: Banner;
}

const initialState: UiState = { banner: null };

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    showError: (state, action: PayloadAction<string>) => {
      state.banner = { kind: 'error', message: action.payload };
    },
    showFlash: (state, action: PayloadAction<string>) => {
      state.banner = { kind: 'flash', message: action.payload };
    },
    clearBanner: (state) => {
      state.banner = null;
    },
  },
});

export const { showError, showFlash, clearBanner } = uiSlice.actions;
export const uiReducer = uiSlice.reducer;

export const selectBanner = (state: RootState): Banner => state.ui.banner;

export const flash = (message: string) => (dispatch: AppDispatch) => {
  dispatch(showFlash(message));
  setTimeout(() => dispatch(clearBanner()), 2500);
};
