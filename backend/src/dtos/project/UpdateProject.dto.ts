import { AutoMap } from "@automapper/classes";

export class UpdateProjectDto {
  @AutoMap()
  name?: string;

  @AutoMap()
  description?: string;

  @AutoMap()
  clientName?: string;

  @AutoMap()
  status?: "processing" | "complete" | "reject"; 

  @AutoMap()
  currentVersion?: string;

  @AutoMap()
  startDate?: Date;

  @AutoMap()
  ownerId?: number;

  @AutoMap()
  isActive?: boolean;
}