import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slice/authSlice';
import loaderReducer from './slice/loaderSlice';
import errorReducer from './slice/errorSlice';
import permissionReducer from "./slice/permissionSlice";
export const store = configureStore({
  reducer: {
    auth: authReducer,
    loader: loaderReducer,
    error: errorReducer,
      permission: permissionReducer, 
  },
 
  middleware: (getDefaultMiddleware) => getDefaultMiddleware(),
});


export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;