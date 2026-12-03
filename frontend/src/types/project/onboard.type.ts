import type { IProjectRequest } from "./project.type";
import type { ICreateKnownIssueRequest } from "./known-issues.type";
import type { ICreatePendingTaskRequest } from "./pending-tasks.type";
import type { IRepositoriesRequest } from "./repositories.type";

export interface IArchitectureOnboard {
  id?: number;
  architectureName: string;
  file: File | null;
  existingFileUrl?: string;
}

export interface IBackupOnboard {
  id?: number;
  backupType: string;
  description?: string;
  storageLocationUrl?: string;
  file: File | null;
  existingFileUrl?: string;
}

export interface IProjectOnboardState {
  project: IProjectRequest;
  architecture: IArchitectureOnboard[];
  backups: IBackupOnboard[];
  others: IOthersOnboard[];
  knownIssues: ICreateKnownIssueRequest[];
  pendingTasks: ICreatePendingTaskRequest[];
  repository: IRepositoriesRequest;
}

export interface IOthersOnboard {
  id?: number;
  title: string;
  description: string;
  file: File | null;
  existingFileUrl?: string | null;
}
