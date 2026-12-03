import { AutoMap } from "@automapper/classes";

export class PermissionUpdateItemDto {
  @AutoMap()
  permissionName!: string;

  @AutoMap()
  isGranted!: boolean;
}

export class UpdateUserPermissionsDto {
  @AutoMap()
  permissions!: PermissionUpdateItemDto[];
}