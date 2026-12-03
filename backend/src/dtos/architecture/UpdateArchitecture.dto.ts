import { AutoMap } from '@automapper/classes';

export class UpdateArchitectureDto {

  @AutoMap()
  architectureName?: string;

  @AutoMap()
  architectureFile?: string;

}