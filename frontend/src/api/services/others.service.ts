import type { Dispatch, UnknownAction } from "@reduxjs/toolkit";
import { get, postForm, patchForm, del } from "../axiosServices";
import type { IApiResponse } from "../../types/project/project.type";
import type { IOthersResponse } from "../../types/project/others.type";

// Fetch all "others" records for a specific project
export const getOthersByProjectIdService = async (
  dispatch: Dispatch<UnknownAction>,
  projectId: number
): Promise<IApiResponse<IOthersResponse[]>> => {
  return get<IApiResponse<IOthersResponse[]>>(
    dispatch,
    `/projects/${projectId}/others`,
    undefined,
    true
  );
};

// Create a new "others" record
export const createOthersService = async (
  dispatch: Dispatch<UnknownAction>,
  projectId: number,
  formData: FormData
): Promise<IApiResponse<IOthersResponse>> => {
  return postForm<IApiResponse<IOthersResponse>>(
    dispatch,
    `/projects/${projectId}/others`,
    formData,
    true
  );
};

// Update an existing "others" record
export const updateOthersService = async (
  dispatch: Dispatch<UnknownAction>,
  projectId: number,
  othersId: number,
  formData: FormData
): Promise<IApiResponse<IOthersResponse>> => {
  return patchForm<IApiResponse<IOthersResponse>>(
    dispatch,
    `/projects/${projectId}/others/${othersId}`,
    formData,
    true
  );
};

// Delete an "others" record
export const deleteOthersService = async (
  dispatch: Dispatch<UnknownAction>,
  projectId: number,
  othersId: number
): Promise<IApiResponse<boolean>> => {
  return del<IApiResponse<boolean>>(
    dispatch,
    `/projects/${projectId}/others/${othersId}`,
    true
  );
};