import type { Dispatch, UnknownAction } from "@reduxjs/toolkit";
import { get, postForm, patchForm, del } from "../axiosServices";
import type { IApiResponse, IArchitectureResponse } from "../../types/project/project.type";

// Fetches all architecture entries for a project.
export const getAllArchitecturesService = (
  dispatch: Dispatch<UnknownAction>,
  projectId: number
) =>
  get<IApiResponse<IArchitectureResponse[]>>(
    dispatch,
    `/projects/${projectId}/architecture`,
    undefined,
    true
  );

// Creates a new architecture entry with file upload.
export const createArchitectureService = (
  dispatch: Dispatch<UnknownAction>,
  projectId: number,
  formData: FormData
) =>
  postForm<IApiResponse<IArchitectureResponse>>(
    dispatch,
    `/projects/${projectId}/architecture`,
    formData,
    true
  );

// Updates an existing architecture entry by id, supports file replace.
export const updateArchitectureService = (
  dispatch: Dispatch<UnknownAction>,
  projectId: number,
  architectureId: number,
  formData: FormData
) =>
  patchForm<IApiResponse<IArchitectureResponse>>(
    dispatch,
    `/projects/${projectId}/architecture/${architectureId}`,
    formData,
    true
  );

// Deletes an architecture entry by id.
export const deleteArchitectureService = (
  dispatch: Dispatch<UnknownAction>,
  projectId: number,
  architectureId: number
) =>
  del<IApiResponse<boolean>>(
    dispatch,
    `/projects/${projectId}/architecture/${architectureId}`,
    true
  );