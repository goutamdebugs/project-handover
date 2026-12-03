import { AutoMap } from '@automapper/classes';

export class CreateOthersDto {
  @AutoMap()
  clientId?: string;

  @AutoMap()
  title!: string;

  @AutoMap()
  description!: string;
}