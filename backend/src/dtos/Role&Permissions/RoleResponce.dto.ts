import { AutoMap } from "@automapper/classes";

export class RoleResponseDto {
  @AutoMap()
  id!: number;

  @AutoMap()
  name!: string;

  @AutoMap()
  description?: string;
}

export class RolePermissionItemDto {
  @AutoMap()
  permissionName!: string;

  @AutoMap()
  isGranted!: boolean;
}

export class RoleWithPermissionsResponseDto {
  @AutoMap()
  id!: number;

  @AutoMap()
  name!: string;

  @AutoMap()
  description?: string;

  @AutoMap(() => [RolePermissionItemDto])
  permissions!: RolePermissionItemDto[];
}

export class RolePermissionResponceDto {
  @AutoMap()
  permissionName!: string;

  @AutoMap()
  isGranted!: boolean;
}