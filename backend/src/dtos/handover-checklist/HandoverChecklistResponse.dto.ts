import { AutoMap } from '@automapper/classes';

export class HandoverChecklistResponseDto {
  @AutoMap()
  id!: number;

  @AutoMap()
  projectId!: number;

  @AutoMap()
  category?: string;

  @AutoMap()
  isChecked!: boolean;

  @AutoMap()
  createdAt!: Date;

  @AutoMap()
  updatedAt!: Date;
}