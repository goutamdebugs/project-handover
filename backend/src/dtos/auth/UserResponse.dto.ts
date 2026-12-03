import { AutoMap } from "@automapper/classes";

export class RoleResponseDto {
  @AutoMap()
  id!: number;

  @AutoMap()
  name!: string;

  @AutoMap()
  description?: string;
}

export class ManagerResponseDto {
  @AutoMap()
  id!: number;

  @AutoMap()
  name!: string;
}

export class UserResponseDto {
  @AutoMap()
  id!: number;

  @AutoMap()
  name!: string;

  @AutoMap()
  email!: string;

  @AutoMap()
  managerId?: number | null;

  @AutoMap(() => ManagerResponseDto)
  manager?: ManagerResponseDto;

  @AutoMap(() => RoleResponseDto)
  role?: RoleResponseDto;
}

export class PaginatedUserResponseDto {
  data!: UserResponseDto[];
  page!: number;
  limit!: number;
  total!: number;
  totalPages!: number;
}