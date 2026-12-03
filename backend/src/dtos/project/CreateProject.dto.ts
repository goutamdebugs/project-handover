import { AutoMap } from "@automapper/classes";

export class CreateProjectDto {
  @AutoMap()
  name!: string;

  @AutoMap()
  description?: string;

  @AutoMap()
  clientName?: string;

  @AutoMap()
  ownerId?: number;

  @AutoMap()
  managerId?: number;

  @AutoMap()
  reciverId?: number;

  @AutoMap()
  currentTeam?: string;

  @AutoMap()
  status?: string;

  @AutoMap()
  startDate?: Date;

  @AutoMap()
  isActive?: boolean;
}

export type UpdateProjectDto = Partial<CreateProjectDto>;