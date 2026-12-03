import type { Dispatch, UnknownAction } from "@reduxjs/toolkit";
import { get, post, patch, del } from "../axiosServices";
import type { IApiResponse } from "../../types/project/project.type";
import type {
  IPendingTask,
  ICreatePendingTaskRequest,
  IUpdatePendingTaskRequest,
} from "../../types/project/pending-tasks.type";

export const getAllPendingTasksService = (
  dispatch: Dispatch<UnknownAction>,
  projectId: number
) =>
  get<IApiResponse<IPendingTask[]>>(
    dispatch,
    `/projects/${projectId}/pending-tasks`,
    undefined,
    true
  );

export const getPendingTaskByIdService = (
  dispatch: Dispatch<UnknownAction>,
  projectId: number,
  id: number
) =>
  get<IApiResponse<IPendingTask>>(
    dispatch,
    `/projects/${projectId}/pending-tasks/${id}`,
    undefined,
    true
  );

export const createPendingTaskService = (
  dispatch: Dispatch<UnknownAction>,
  projectId: number,
  data: ICreatePendingTaskRequest
) =>
  post<IApiResponse<IPendingTask>>(
    dispatch,
    `/projects/${projectId}/pending-tasks`,
    data,
    true
  );

export const updatePendingTaskService = (
  dispatch: Dispatch<UnknownAction>,
  projectId: number,
  id: number,
  data: IUpdatePendingTaskRequest
) =>
  patch<IApiResponse<IPendingTask>>(
    dispatch,
    `/projects/${projectId}/pending-tasks/${id}`,
    data,
    true
  );

export const deletePendingTaskService = (
  dispatch: Dispatch<UnknownAction>,
  projectId: number,
  id: number
) =>
  del<IApiResponse<string>>(
    dispatch,
    `/projects/${projectId}/pending-tasks/${id}`,
    true
  );