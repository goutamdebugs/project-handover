import { AutoMap } from '@automapper/classes';

export class UpdateHandoverChecklistDto {
  @AutoMap()
  category?: string;

  @AutoMap()
  isChecked?: boolean;
}