export interface ILoginRequest {
  email: string;
  password: string;
}

export interface IRole {
  id: number;
  name: string;
  description: string;
}

export interface IUser {
  id: number | string;
  name: string;
  email: string;
  role: IRole;
}

export interface ILoginResult {
  token: string;
  user: IUser;
}

export interface ILoginResponse {
  Error: string | null;
  Result: ILoginResult | null;
  Success: boolean;
  TargetUrl: string;
  UnAuthorizedRequest: boolean;
  StatusCode?: number;
  LogError?: unknown;
}


