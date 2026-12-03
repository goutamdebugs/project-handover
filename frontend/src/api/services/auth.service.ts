import type { Dispatch, UnknownAction } from "@reduxjs/toolkit";
import { get, post } from "../axiosServices";
import type {
  IManagerListResponse,
  IRegisterRequest,
  IRegisterResponse,
  IPaginatedUserResponse,
  IGetUsersParams,
  IUserListResponse
} from "../../types/employee.type";
import type { ILoginRequest, ILoginResponse } from "../../types/auth.type";
import { setLogin } from "../../redux/slice/authSlice";
import type { IApiResponse } from "@/types/project/project.type";
export interface IRegisterWithPermissionsRequest {
  name: string;
  email: string;
  password: string;
  role: string;
  managerId: number | null;
  permissions: { 
    permissionName: string; 
    isGranted: boolean 
  }[];
}
export const loginService = async (
  dispatch: Dispatch<UnknownAction>,
  data: ILoginRequest
): Promise<ILoginResponse> => {
  const response = await post<ILoginResponse>(
    dispatch,
    "/auth/login",
    data,
    false
  );

  if (response.Success && response.Result) {
    localStorage.setItem("token", response.Result.token);
    localStorage.setItem("user", JSON.stringify(response.Result.user));
    dispatch(setLogin({ islogin: true, user: response.Result.user }));
  }

  return response;
};

export const getManagersService = (dispatch: Dispatch<UnknownAction>) => {
  return get<IManagerListResponse>(dispatch, "/users/managers", undefined, true);
};

export const getUserService = (dispatch:Dispatch<UnknownAction>)=>{
  return get<IUserListResponse>(dispatch,"/users/users",undefined,true)
}

export const registerEmployeeService = (
  dispatch: Dispatch<UnknownAction>,
  data: IRegisterRequest
) => {
  return post<IRegisterResponse>(dispatch, "/auth/register", data, true);
};

export const getAllUserPaginateService = (
  dispatch: Dispatch<UnknownAction>,
  params: IGetUsersParams
) =>
  get<IPaginatedUserResponse>(
    dispatch,
    "/users/allUserPaginate",
    params,
    true
  );

  export const registerWithPermissionsService = async (
  dispatch: Dispatch<UnknownAction>,
  data: IRegisterWithPermissionsRequest
) => {
  // Calls the POST api to create user and save permissions together
  return await post<IRegisterResponse>(dispatch, "/auth/register-with-permissions", data);
};

// get all permission after login it give the jwt to backend 
export const loginUserPermissions = async (
  dispatch: Dispatch<UnknownAction>
) => {
  return await get<IApiResponse<string[]>>(
    dispatch,
    `/permissions/getAllPermissionForLogin`,
    undefined,
    true
  );
};