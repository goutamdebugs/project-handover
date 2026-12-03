import { AutoMap } from "@automapper/classes";

export class UserShortResponse {
  @AutoMap()
  id!: number;
  
  @AutoMap()
  name!: string;
  
  @AutoMap()
  email!: string;
}

export class ProjectResponseDto {
  @AutoMap()
  id!: number;

  @AutoMap()
  name!: string;

  @AutoMap()
  description?: string;

  @AutoMap()
  clientName?: string;

  @AutoMap()
  status!: string;

  @AutoMap()
  currentTeam?: string;

  @AutoMap()
  startDate?: Date;

  @AutoMap()
  ownerId?: number;

  @AutoMap()
  managerId?: number;

  @AutoMap()
  reciverId?: number;

  @AutoMap()
  isActive!: boolean;

  @AutoMap(() => UserShortResponse)
  owner?: UserShortResponse | null;

  @AutoMap(() => UserShortResponse)
  manager?: UserShortResponse | null;

  @AutoMap(() => UserShortResponse)
  reciver?: UserShortResponse | null;
}