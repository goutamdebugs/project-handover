import { AutoMap } from "@automapper/classes";

export class PermissionItemDto {
  @AutoMap()
  permissionName!: string;

  @AutoMap()
  isGranted!: boolean;
}

export class BulkAssignUserPermissionDto {
  @AutoMap()
  userId!: number;

  @AutoMap()
  permissions!: PermissionItemDto[];
}