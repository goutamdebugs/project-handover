// Type for flat permission list from backend
export interface IPermissionItem {
  permissionName: string;
  isGranted: boolean;
}

// Type for user permission matrix (includes extra fields)
export interface IUserPermissionMatrix {
  Id: number | null;
  RoleName: string | null;
  PermissionName: string;
  EmployeeCode: number | null;
  IsGranted: boolean;
  createdAt: string | null;
  updatedAt: string | null;
}

// Type for API Response Wrappers
export interface IPermissionListResponse {
  Error: string | null;
  Result: IPermissionItem[] | null;
  Success: boolean;
  TargetUrl: string | null;
  UnAuthorizedRequest: boolean;
}

export interface IUserMatrixResponse {
  Error: string | null;
  Result: IUserPermissionMatrix[] | null;
  Success: boolean;
  TargetUrl: string | null;
  UnAuthorizedRequest: boolean;
}

export interface IRoleResponce{
  id:number,
  name:string;
  description:string;
}