import { AutoMap } from '@automapper/classes';

export class ArchitectureResponseDto {
  @AutoMap()
  id!: number;

  @AutoMap()
  projectId!: number;

  @AutoMap()
  architectureName!: string;
  
  @AutoMap()
  architectureFile!: string; 
}