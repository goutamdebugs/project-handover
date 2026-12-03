export type PendingTaskPriority = "High" | "Medium" | "Low";

export interface IPendingTask {
  id: number;
  projectId: number;
  task: string;
  description?: string;
  priority: string;
  dueDate?: string;
  notes?: string;
  assignee?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ICreatePendingTaskRequest {
  id?: number;
  task: string;
  description?: string;
  priority?: string;
  dueDate?: string;
  notes?: string;
  assignee?: string;
}

export type IUpdatePendingTaskRequest = Partial<ICreatePendingTaskRequest>;