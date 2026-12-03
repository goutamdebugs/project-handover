import { AutoMap } from "@automapper/classes";

export class PermissionAssignResponseDto {
  @AutoMap()
  id!: number;

  @AutoMap()
  roleName!: string | null;

  @AutoMap()
  permissionName!: string;

  @AutoMap()
  userId!: number | null;

  @AutoMap()
  isGranted!: boolean;
}