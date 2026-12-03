import type { IRole } from "./auth.type";

export type EmployeeRole = "Admin" | "Developer" | "Manager";

export interface IRegisterRequest {
  name: string;
  email: string;
  password: string;
  role: EmployeeRole;
  managerId: number | null;
}

export interface IRegisterResult {
  id: number;
  name: string;
  email: string;
  managerId: number | null;
  role: IRole;
}

export interface IRegisterResponse {
  Error: string | null;
  Result: IRegisterResult | null;
  Success: boolean;
  TargetUrl: string;
  UnAuthorizedRequest: boolean;
  StatusCode?: number;
  LogError?: string;
}

export interface IManager {
  id: number;
  name: string;
  email: string;
  role: IRole;
}

export interface IManagerListResponse {
  Error: string | null;
  Result: IManager[];
  Success: boolean;
  TargetUrl: string;
  UnAuthorizedRequest: boolean;
}


export interface IUser {
  id: number;
  name: string;
  email: string;
  role: IRole;
}

export interface IUserListResponse {
  Error: string | null;
  Result: IUser[];
  Success: boolean;
  TargetUrl: string;
  UnAuthorizedRequest: boolean;
}

export interface IPaginatedUser {
  id: number;
  name: string;
  email: string;
  role: IRole;
  managerId: number | null;
  manager: {
    id: number;
    name: string;
  } | null;
}

export interface IPaginatedUserResponse {
  Error: string | null;
  Result: {
    data: IPaginatedUser[];
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  } | null;
  Success: boolean;
  TargetUrl: string;
  UnAuthorizedRequest: boolean;
}

export interface IGetUsersParams {
  page: number;
  limit: number;
  search?: string;
  sortBy?: "id" | "name" | "email";
  sortOrder?: "ASC" | "DESC";
}