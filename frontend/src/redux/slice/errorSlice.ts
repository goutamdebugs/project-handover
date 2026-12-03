import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface IErrorState {
  isError: boolean;
  errorMessage: string;
}

const initialState: IErrorState = {
  isError: false,
  errorMessage: "",
};

const errorSlice = createSlice({
  name: 'error',
  initialState,
  reducers: {
    setError: (state, action: PayloadAction<IErrorState>) => {
      state.isError = action.payload.isError;
      state.errorMessage = action.payload.errorMessage;
    },
    clearError: (state) => {
      state.isError = false;
      state.errorMessage = "";
    }
  }
});

export const { setError, clearError } = errorSlice.actions;
export default errorSlice.reducer;