export interface IOthersResponse {
  id: number;
  projectId: number;
  title: string;
  description: string;
  fileLocations: string | null;
  createdAt: string;
}

export interface ICreateOthersRequest {
  title: string;
  description: string;
  clientId?: string;
}