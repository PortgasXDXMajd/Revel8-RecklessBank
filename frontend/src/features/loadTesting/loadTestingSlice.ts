import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '../../app/store';
import type { PerfResult } from '../../types';

export type BusyTask = null | 'seed' | 'transfer';

interface LoadTestingState {
  busyTask: BusyTask;
  results: PerfResult[];
}

const initialState: LoadTestingState = { busyTask: null, results: [] };

const loadTestingSlice = createSlice({
  name: 'loadTesting',
  initialState,
  reducers: {
    setBusy: (state, action: PayloadAction<BusyTask>) => {
      state.busyTask = action.payload;
    },
    addResult: (state, action: PayloadAction<PerfResult>) => {
      state.results.unshift(action.payload);
    },
  },
});

export const { setBusy, addResult } = loadTestingSlice.actions;
export const loadTestingReducer = loadTestingSlice.reducer;

export const selectBusyTask = (state: RootState): BusyTask => state.loadTesting.busyTask;
export const selectPerfResults = (state: RootState): PerfResult[] => state.loadTesting.results;
