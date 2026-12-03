export interface IApiResponse<T> {
  Success: boolean;
  Result: T;
  Error: string | null;
  TargetUrl: string;
  UnAuthorizedRequest: boolean;
  StatusCode?: number;
}

export type ProjectStatus =
  | "Processing" | "Completed" | "Process For Handover" | "On Hold" | "Cancelled";

export interface IGetProjectsParams {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: "ASC" | "DESC";
}

export interface IOwner { id: number; name: string; email: string; }

export interface IProjectResponse {
  id: number;
  name: string;
  description?: string;
  clientName: string;
  status: string;
  startDate?: string;
  currentTeam?: string;
  isActive: boolean;
  ownerId?: number;
  managerId?: number | null;
  reciverId?: number | null;
  owner?: IOwner;
  manager?: IOwner | null;
  reciver?: IOwner | null;
}

export type IProjectWithOwner = IProjectResponse;

export interface IPaginatedProjectResponse {
  total: number; totalPages: number; page: number; limit: number;
  data: IProjectResponse[];
}

export interface IProjectRequest {
  name: string;
  description?: string;
  clientName: string;
  status: string;
  startDate?: string;
  currentTeam?: string;
  isActive?: boolean;
  ownerId?: number;
}
// ------------------ArchitectureRequest-------------------------------------//

export interface IArchitectureResponse {
  id: number;
  projectId: number;
  architectureName: string;
  architectureFile: string;
}


export interface IProjectFullDetailsResponse {
  id: number;
  name: string;
  description?: string;
  clientName?: string;
  status: string;
  currentTeam?: string;
  startDate?: string;
  ownerId?: number;
  managerId?: number | null;
  reciverId?: number | null;
  isActive: boolean;
  owner?: IOwner;
  manager?: IOwner | null;
  reciver?: IOwner | null;
  architecture: Array<{
    id: number;
    projectId: number;
    architectureName: string;
    architectureFile: string;
  }>;
  backup: Array<{
    id: number;
    projectId: number;
    description?: string;
    backupType: string;
    fileUpload: string;
    storageLocationUrl?: string;
    createdAt: string;
    updatedAt: string;
  }>;
  knownIssue: Array<{
    id: number;
    projectId: number;
    title: string;
    description?: string;
    severity?: string;
    workaround?: string;
    status: string;
    createdAt: string;
    updatedAt: string;
  }>;
  pendingTask: Array<{
    id: number;
    projectId: number;
    task: string;
    description?: string;
    priority: string;
    dueDate?: string;
    notes?: string;
    assignee?: string;
    createdAt: string;
    updatedAt: string;
  }>;
  repository: {
    id: number;
    projectId: number;
    name: string;
    url: string;
    provider: string;
    mainBranch?: string;
    developmentBranch?: string;
    releaseBranch?: string;
    branchingStrategy?: string;
    monorepoStructure?: string;
    buildCommands?: string;
    testCommands?: string;
    importants?: string;
    createdAt: string;
    updatedAt: string;
  };
  others: Array<{
    id: number;
    projectId: number;
    title: string;
    description: string;
    fileLocations: string | null;
    createdAt: string;
  }>;
}