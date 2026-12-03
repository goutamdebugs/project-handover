import type { Dispatch, UnknownAction } from "@reduxjs/toolkit";
import { get, postForm, patchForm, del } from "../axiosServices";
import type { IApiResponse } from "../../types/project/project.type";

export interface IBackupResponse {
  id: number;
  projectId: number;
  description?: string;
  backupType: string;
  fileUpload?: string;
  storageLocationUrl?: string;
  createdAt: string;
  updatedAt: string;
}

// Fetches all backup entries for a project.
export const getAllBackupsService = (
  dispatch: Dispatch<UnknownAction>,
  projectId: number
) =>
  get<IApiResponse<IBackupResponse[]>>(
    dispatch,
    `/projects/${projectId}/backups`,
    undefined,
    true
  );

// Creates a new backup entry with file upload.
export const createBackupService = (
  dispatch: Dispatch<UnknownAction>,
  projectId: number,
  formData: FormData
) =>
  postForm<IApiResponse<IBackupResponse>>(
    dispatch,
    `/projects/${projectId}/backups`,
    formData,
    true
  );

// Updates an existing backup entry by id, supports file replace.
export const updateBackupService = (
  dispatch: Dispatch<UnknownAction>,
  projectId: number,
  backupId: number,
  formData: FormData
) =>
  patchForm<IApiResponse<IBackupResponse>>(
    dispatch,
    `/projects/${projectId}/backups/${backupId}`,
    formData,
    true
  );

// Deletes a backup entry by id.
export const deleteBackupService = (
  dispatch: Dispatch<UnknownAction>,
  projectId: number,
  backupId: number
) =>
  del<IApiResponse<boolean>>(
    dispatch,
    `/projects/${projectId}/backups/${backupId}`,
    true
  );