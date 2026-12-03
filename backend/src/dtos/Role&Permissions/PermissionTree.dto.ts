export interface PermissionTreeNode {
  label: string;
  permissionName?: string;
  children?: PermissionTreeNode[];
}

export class PermissionItemDto {
  permissionName!: string;
  isGranted!: boolean;
}