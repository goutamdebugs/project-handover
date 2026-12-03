import { AutoMap } from '@automapper/classes';

export class UpdateOtherDto {

  @AutoMap()
  title!: string;

  @AutoMap()
  description!: string;
}