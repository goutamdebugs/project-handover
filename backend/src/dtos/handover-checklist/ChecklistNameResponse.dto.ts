import { AutoMap } from '@automapper/classes';

export class ChecklistNameResponseDto {
  @AutoMap()
  id!: number;

  @AutoMap()
  categoryName!: string;
}