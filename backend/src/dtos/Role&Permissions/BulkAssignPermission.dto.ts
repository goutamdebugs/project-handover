import { AutoMap } from "@automapper/classes";

export class AssignPermissionItemDto {
  @AutoMap()
  name!: string;

  @AutoMap()
  isGranted?: boolean;

  @AutoMap()
  userId?: number | null;

  @AutoMap()
  roleName?: string | null;
}

export class BulkAssignPermissionDto {
  @AutoMap()
  permissions!: AssignPermissionItemDto[];
}