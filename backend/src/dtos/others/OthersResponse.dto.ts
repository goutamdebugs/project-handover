import { AutoMap } from '@automapper/classes';

export class OthersResponseDto {
  @AutoMap()
  id!: number;

  @AutoMap()
  projectId!: number;

  @AutoMap()
  title!: string;

  @AutoMap()
  description!: string;

  @AutoMap()
  fileLocations?: string;

  @AutoMap()
  createdAt!: Date;

}