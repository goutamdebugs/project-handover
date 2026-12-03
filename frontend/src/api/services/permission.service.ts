import type { Dispatch, UnknownAction } from "@reduxjs/toolkit";
import { get, put, del } from "../axiosServices";
import type { IPermissionListResponse, IUserMatrixResponse, IPermissionItem, IRoleResponce } from "../../types/permission.type";
import type { IApiResponse } from "@/types/project/project.type";

// Updated API: getFlatPermissionsService ekhon getAllPermission call korbe
export const getFlatPermissionsService = async (dispatch: Dispatch<UnknownAction>) => {
  return await get<IPermissionListResponse>(dispatch, "/permissions/getAllPermission");
};

// Fetch role-specific permissions for pre-checking in the tree
export const getRolePermissionsService = async (dispatch: Dispatch<UnknownAction>, roleName: string) => {
  return await get<IPermissionListResponse>(dispatch, `/permissions/getRoleNameWithPermission/${roleName}/permissions`);
};

// Fetch exact user permission matrix (role + overrides combined)
export const getUserPermissionMatrixService = async (dispatch: Dispatch<UnknownAction>, userId: number) => {
  return await get<IUserMatrixResponse>(dispatch, `/permissions/getUserPermissionMatrix/${userId}`);
};

// Fetch simplified effective permissions for a user
export const getUserEffectivePermissionsService = async (dispatch: Dispatch<UnknownAction>, userId: number) => {
  return await get<IPermissionListResponse>(dispatch, `/permissions/user-effective/${userId}`);
};

// Update user specific permission overrides
export const updateUserPermissionsService = async (
  dispatch: Dispatch<UnknownAction>, 
  userId: number, 
  permissions: IPermissionItem[]
) => {
  return await put<any>(dispatch, `/users/${userId}/permissions`, { permissions });
};

// Clear all user overrides (reset to role default)
export const clearUserPermissionsService = async (dispatch: Dispatch<UnknownAction>, userId: number) => {
  return await del<any>(dispatch, `/users/${userId}/permissions`);
};

//get allroles 

export const getAllRoles = async (dispatch: Dispatch<UnknownAction>) => {
  return await get<IApiResponse<IRoleResponce[]>>(dispatch, `/role/getAllRole`,undefined);
};