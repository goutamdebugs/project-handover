import { AutoMap } from '@automapper/classes';

export class CreateHandoverChecklistDto {
  @AutoMap()
  category?: string;

  @AutoMap()
  isChecked?: boolean;
}