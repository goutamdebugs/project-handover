import type { Dispatch, UnknownAction } from "@reduxjs/toolkit";
import { get, put, del, post, postForm } from "../axiosServices";
import type {
  IApiResponse,
  IProjectRequest,
  IProjectResponse,
  IPaginatedProjectResponse,
  ProjectStatus,
  IGetProjectsParams,
  IProjectFullDetailsResponse,
} from "../../types/project/project.type";

// ==========================================
// 1. PROJECT RELATED APIs
// ==========================================

export const getAllProjectsService = (dispatch: Dispatch<UnknownAction>) =>
  get<IApiResponse<IProjectResponse[]>>(dispatch, "/project", undefined, true);

export const getProjectByIdService = (dispatch: Dispatch<UnknownAction>,id: number) =>
  get<IApiResponse<IProjectResponse>>( dispatch, `/project/${id}`, undefined, true );

export const updateProjectService = (
  dispatch: Dispatch<UnknownAction>,
  id: number,
  data: IProjectRequest
) =>
  put<IApiResponse<IProjectResponse>>(dispatch, `/project/${id}`, data, true);

export const deleteProjectService = (
  dispatch: Dispatch<UnknownAction>,
  id: number
) => del<IApiResponse<boolean>>(dispatch, `/project/${id}`, true);

export const getProjectsByOwnerService = (
  dispatch: Dispatch<UnknownAction>,
  ownerId: number
) =>
  get<IApiResponse<IProjectResponse[]>>(
    dispatch,
    `/project/owner/${ownerId}`,
    undefined,
    true
  );

export const getProjectsByStatusService = (
  dispatch: Dispatch<UnknownAction>,
  status: ProjectStatus
) =>
  get<IApiResponse<IProjectResponse[]>>(
    dispatch,
    "/project/status",
    { status },
    true
  );

export const getAllProjectPaginateService = (
  dispatch: Dispatch<UnknownAction>,
  params: IGetProjectsParams
) =>
  get<IApiResponse<IPaginatedProjectResponse>>(
    dispatch,
    "/project/paginated",
    params,
    true
  );

export const createProjectService = (
  dispatch: Dispatch<UnknownAction>,
  data: IProjectRequest
) => post<IApiResponse<IProjectResponse>>(dispatch, "/project", data, true);

// create all project with all detiles with project -----

  export const onboardProjectService = async (
  dispatch: Dispatch<UnknownAction>,
  formData: FormData
): Promise<IApiResponse<any>> => {
  return postForm<IApiResponse<any>>(
    dispatch,
    "/projects/onboard",
    formData,
    true
  );
};
// get all project ditils 
export const getProjectFullDetailsService = (
  dispatch: Dispatch<UnknownAction>,
  projectId: number
) =>
  get<IApiResponse<IProjectFullDetailsResponse>>(
    dispatch,
    `/project/${projectId}/full-details`,
    undefined,
    true
  );
