export type KnownIssueStatus = "open" | "in_progress" | "resolved" | "closed";

export interface IKnownIssue {
  id: number;
  projectId: number;
  title: string;
  description?: string;
  severity?: string;
  workaround?: string;
  status: KnownIssueStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ICreateKnownIssueRequest {
  id?: number;
  title: string;
  description?: string;
  severity?: string;
  workaround?: string;
  status?: KnownIssueStatus;
}

export type IUpdateKnownIssueRequest = Partial<ICreateKnownIssueRequest>;