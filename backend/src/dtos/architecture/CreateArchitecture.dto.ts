import { AutoMap } from '@automapper/classes';

export class CreateArchitectureDto {
  
   @AutoMap()
  clientId?: string;

  @AutoMap()
  architectureName!: string;

  @AutoMap()
  architectureFile?: string;

}