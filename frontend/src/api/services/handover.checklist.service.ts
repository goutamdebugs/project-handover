import type { IChekListResponce, IHandOverCheckListRequest, IHandOverCheckListResponce } from "@/types/handover/handoverChecklist.type";
import type { IApiResponse } from "@/types/project/project.type";
import type { Dispatch, UnknownAction } from "@reduxjs/toolkit";
import { del, get, post, put } from "../axiosServices";


export const getHanoverCheckListByProjectId = (dispatch: Dispatch<UnknownAction>, projectId: number) =>
    get<IApiResponse<IHandOverCheckListResponce[]>>(
        dispatch,
        `/projects/${projectId}/handover-checklists`,
        undefined,
        true
    );

export const bulkCreateHandoverCheckList = (dispatch: Dispatch<UnknownAction>, projectId: number, data: IHandOverCheckListRequest[]) =>
    post<IApiResponse<IHandOverCheckListResponce[]>>(
        dispatch,
        `/projects/${projectId}/handover-checklists/bulk`,
        data,
        true
    );

export const updateHandoverCheckList = (dispatch: Dispatch<UnknownAction>, projectId: number,id:number, data: IHandOverCheckListRequest) =>
    put<IApiResponse<IHandOverCheckListResponce[]>>(
        dispatch,
        `/projects/${projectId}/handover-checklists/${id}`,
        data,
        true
    );


export const deleteHandoverCheckList = (dispatch: Dispatch<UnknownAction>, projectId: number, id: number) =>
    del<IApiResponse<IHandOverCheckListResponce[]>>(
        dispatch,
        `/projects/${projectId}/handover-checklists/${id}`,
        true
    );

export const getAllCheckListName=(dispatch:Dispatch<UnknownAction>)=>
    get<IApiResponse<IChekListResponce[]>>(dispatch,`/checklist-names`,undefined,true)

export const generateChecklistService = async (
  dispatch: Dispatch<UnknownAction>,
  projectId: number
): Promise<IApiResponse<IHandOverCheckListResponce[]>> => {
  return post(dispatch, `/projects/${projectId}/handover-checklists/generate`, {}, true);
};