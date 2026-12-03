import type { Dispatch, UnknownAction } from "@reduxjs/toolkit";
import { get, post, patch, del } from "../axiosServices";
import type { IApiResponse } from "../../types/project/project.type";
import type {
  IKnownIssue,
  ICreateKnownIssueRequest,
  IUpdateKnownIssueRequest,
} from "../../types/project/known-issues.type";

export const getAllKnownIssuesService = (dispatch: Dispatch<UnknownAction>, projectId: number) =>
  get<IApiResponse<IKnownIssue[]>>(
    dispatch,
    `/projects/${projectId}/known-issues`,
    undefined,
    true
  );

export const getKnownIssueByIdService = (
  dispatch: Dispatch<UnknownAction>,
  projectId: number,
  id: number
) =>
  get<IApiResponse<IKnownIssue>>(
    dispatch,
    `/projects/${projectId}/known-issues/${id}`,
    undefined,
    true
  );

export const createKnownIssueService = (
  dispatch: Dispatch<UnknownAction>,
  projectId: number,
  data: ICreateKnownIssueRequest
) =>
  post<IApiResponse<IKnownIssue>>(
    dispatch,
    `/projects/${projectId}/known-issues`,
    data,
    true
  );

export const updateKnownIssueService = (
  dispatch: Dispatch<UnknownAction>,
  projectId: number,
  id: number,
  data: IUpdateKnownIssueRequest
) =>
  patch<IApiResponse<IKnownIssue>>(
    dispatch,
    `/projects/${projectId}/known-issues/${id}`,
    data,
    true
  );

export const deleteKnownIssueService = (
  dispatch: Dispatch<UnknownAction>,
  projectId: number,
  id: number
) =>
  del<IApiResponse<string>>(
    dispatch,
    `/projects/${projectId}/known-issues/${id}`,
    true
  );