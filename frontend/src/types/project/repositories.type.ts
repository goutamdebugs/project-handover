export interface IRepositoriesRequest {
  id?: number;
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
}

export interface IRepositoriesResponse {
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
  createdAt?: string;
  updatedAt?: string;
}