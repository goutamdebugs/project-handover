import type { ICreateHandoverProcessRequest, IGetHandoverParams, IHandoverProcessResponse, IMeetingRequest, IPaginatedHandoverProcessList, IUpdateHandoverProcess } from "@/types/handover/handoverProcess.type";
import type { IApiResponse } from "@/types/project/project.type";
import { del, get, patch, post } from "../axiosServices";
import type { Dispatch, UnknownAction } from "@reduxjs/toolkit";

export const getHandOverProcess = (dispatch: Dispatch<UnknownAction>, projectId: number) =>
    get<IApiResponse<IHandoverProcessResponse>>(
        dispatch,
        `/projects/${projectId}/handover`,
        undefined,
        true
    );


export const createHandoverProcess = (dispatch:Dispatch<UnknownAction>, projectId: number, data:ICreateHandoverProcessRequest)=>
     post<IApiResponse<IHandoverProcessResponse>>(dispatch,  `/projects/${projectId}/handover`,data,true)

export const updateHandoverProcess = (dispatch:Dispatch<UnknownAction>,projectId:number,id:number,data:IUpdateHandoverProcess) => 
    patch<IApiResponse<IHandoverProcessResponse>>(dispatch,`/projects/${projectId}/handover/${id}`,data,true)

export const deleteHandoverProcess = (dispatch:Dispatch<UnknownAction>, projectId: number,id:number)=>
    del<IApiResponse<boolean>>(dispatch,`/projects/${projectId}/handover/${id}`,true)

export const gethanoverPaginate =(dispatch:Dispatch<UnknownAction>, params:IGetHandoverParams)=>
     get<IApiResponse<IPaginatedHandoverProcessList>>(dispatch,`/handovers/paginated`,params,true)

export const getHandoverDitils = (dispatch:Dispatch<UnknownAction>,projectId:number)=>
    get<IApiResponse<IMeetingRequest>>(dispatch,`projects/${projectId}/handover`,undefined,true)