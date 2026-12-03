import type { Dispatch, UnknownAction } from "@reduxjs/toolkit";
import { get, post, patch } from "../axiosServices";
import type { IApiResponse } from "../../types/project/project.type";
import type {
  IRepositoriesRequest,
  IRepositoriesResponse,
} from "../../types/project/repositories.type";

export const getRepositoryService = (
  dispatch: Dispatch<UnknownAction>,
  projectId: number
) => {
  return get<IApiResponse<IRepositoriesResponse>>(
    dispatch,
    `/projects/${projectId}/repository`,
    undefined,
    true
  );
};

export const createRepositoryService = (
  dispatch: Dispatch<UnknownAction>,
  projectId: number,
  data: IRepositoriesRequest
) => {
  return post<IApiResponse<IRepositoriesResponse>>(
    dispatch,
    `/projects/${projectId}/repository`,
    data,
    true
  );
};

export const updateRepositoryService = (
  dispatch: Dispatch<UnknownAction>,
  projectId: number,
  data: IRepositoriesRequest
) => {
  return patch<IApiResponse<IRepositoriesResponse>>(
    dispatch,
    `/projects/${projectId}/repository`,
    data,
    true
  );
};
