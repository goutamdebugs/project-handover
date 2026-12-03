export interface IHandOverCheckListResponce {
  id: number;
  projectId: number;
  category?: string;
  isChecked: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface IHandOverCheckListRequest {
  category?: string;
  isChecked?: boolean;
}


export interface IChekListResponce {
  id: number;
  categoryName: string;
}