import { AutoMap } from '@automapper/classes';

export class PendingTaskResponseDto {
  @AutoMap()
  id!: number;

  @AutoMap()
  projectId!: number;

  @AutoMap()
  task!: string;

  @AutoMap()
  description?: string;

  @AutoMap()
  priority!: string;

  @AutoMap()
  dueDate?: Date;

  @AutoMap()
  notes?: string;

  @AutoMap()
  assignee?: string;

  @AutoMap()
  createdAt!: Date;

  @AutoMap()
  updatedAt!: Date;
}