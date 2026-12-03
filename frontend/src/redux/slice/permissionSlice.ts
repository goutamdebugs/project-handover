import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

const PERMISSION_STORAGE_KEY = "user_permissions";

const loadFromStorage = (): string[] => {
  try {
    const stored = localStorage.getItem(PERMISSION_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

export interface IPermissionState {
  permissions: string[];
  loaded: boolean;
}

const initialState: IPermissionState = {
  permissions: loadFromStorage(),
  loaded: false,
};

const permissionSlice = createSlice({
  name: "permission",
  initialState,
  reducers: {
    setPermissions: (state, action: PayloadAction<string[]>) => {
      state.permissions = action.payload;
      state.loaded = true;
      localStorage.setItem(
        PERMISSION_STORAGE_KEY,
        JSON.stringify(action.payload)
      );
    },
    clearPermissions: (state) => {
      state.permissions = [];
      state.loaded = false;
      localStorage.removeItem(PERMISSION_STORAGE_KEY);
    },
  },
});

export const { setPermissions, clearPermissions } = permissionSlice.actions;
export default permissionSlice.reducer;