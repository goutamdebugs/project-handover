import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { checkExpTime } from "../../utils/apiUtils";
import type { IUser } from "../../types/auth.type";


const PERMISSION_STORAGE_KEY = "user_permissions";

export interface IAuthState {
  islogin: boolean;
  user: IUser | null;
}

const token = localStorage.getItem("token");
const storedUser = localStorage.getItem("user");
const isExpired = token ? checkExpTime() : true;

// Remove stale credentials if expired
if (isExpired) {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  localStorage.removeItem(PERMISSION_STORAGE_KEY); 
}

const initialState: IAuthState = {
  islogin: !!token && !isExpired,
  user: token && !isExpired && storedUser ? JSON.parse(storedUser) : null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setLogin: (
      state,
      action: PayloadAction<{ islogin: boolean; user?: IUser }>
    ) => {
      state.islogin = action.payload.islogin;
      if (action.payload.user) {
        state.user = action.payload.user;
      } else if (!action.payload.islogin) {
        state.user = null;
      }
    },

    setLogout: (state) => {
      state.islogin = false;
      state.user = null;
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem(PERMISSION_STORAGE_KEY);
    },
  },
});

export const { setLogin, setLogout } = authSlice.actions;
export default authSlice.reducer;