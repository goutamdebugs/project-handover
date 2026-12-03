import { AutoMap } from "@automapper/classes";

export class UserPermissionMatrixDto {
  @AutoMap()
  Id!: number | null;

  @AutoMap()
  RoleName!: string | null;

  @AutoMap()
  PermissionName!: string;

  @AutoMap()
  EmployeeCode!: number | null;

  @AutoMap()
  IsGranted!: boolean;

  @AutoMap()
  createdAt!: Date | null;

  @AutoMap()
  updatedAt!: Date | null;
}