export interface IHandoverUserSummary {
  id: number;
  name: string;
  email: string;
}

export interface IHandoverProcessResponse {
  id: number;
  projectId: number;
  status: string;
  readinessScore: number | null;

  senderId: number;
  receiverId: number;
  reviewerId: number | null;

  sender: IHandoverUserSummary;
  receiver: IHandoverUserSummary;
  reviewer: IHandoverUserSummary | null;

  meetingDate: string | null;
  meeting: string | null;

  submissionNotes: string | null;
  reviewNotes: string | null;
  acceptanceNotes: string | null;

  submittedAt: string | null;
  approvedAt: string | null;
  completedAt: string | null;

  createdAt: string;
  updatedAt: string;
}

export type HandoverStatus =
  | 'Submitted'
  | 'In Review'
  | 'Approved'
  | 'Accepted'
  | 'Rejected';

export interface ICreateHandoverProcessRequest {
  receiverId: number;
  reviewerId?: number | null;
  status?: HandoverStatus;
  readinessScore?: number | null;
  meetingDate?: string | null;
  meeting?: string | null;
  submissionNotes?: string | null;
}

export interface IUpdateHandoverProcess {
  status?: HandoverStatus;
  receiverId?: number;
  reviewerId?: number | null;
  readinessScore?: number | null;
  meetingDate?: string | null;
  meeting?: string | null;
  submissionNotes?: string | null;
  reviewNotes?: string | null;
  acceptanceNotes?: string | null;
}

export interface IHandoverProcessListItem {
  id: number;
  projectId: number;

  project: {
    id: number;
    name: string;
    status: string;
  };

  status: string;
  readinessScore: number | null;

  senderId: number;
  receiverId: number;
  reviewerId: number | null;

  sender: {
    id: number;
    name: string;
    email: string;
  } | null;

  receiver: {
    id: number;
    name: string;
    email: string;
  } | null;

  reviewer: {
    id: number;
    name: string;
    email: string;
  } | null;

  meetingDate: string | null;
  meeting: string | null;

  submissionNotes: string | null;
  reviewNotes: string | null;
  acceptanceNotes: string | null;

  submittedAt: string | null;
  approvedAt: string | null;
  completedAt: string | null;

  createdAt?: string;
  updatedAt?: string;
}

export interface IPaginatedHandoverProcessList {
  data: IHandoverProcessListItem[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
export interface IGetHandoverParams {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: "ASC" | "DESC";
}

//------------project responce dtoo---------------


export interface IProject {
  id: number;
  name: string;
}

export interface IUser {
  id: number;
  name: string;
  email: string;
}

export interface IMeetingRequest {
  id: number;
  projectId: number;
  project: IProject;
  status: string;
  readinessScore: number | null;
  senderId: number;
  receiverId: number;
  reviewerId: number | null;
  sender: IUser;
  receiver: IUser;
  reviewer: IUser | null;
  meetingDate: string;        // ISO date string
  meeting: string | null;    
  submissionNotes: string | null;
  reviewNotes: string | null;
  acceptanceNotes: string | null;
  submittedAt: string | null;
  approvedAt: string | null;
  completedAt: string | null;
}