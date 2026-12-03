import { AutoMap } from '@automapper/classes';

export class UpdatePendingTaskDto {
  @AutoMap()
  task?: string;

  @AutoMap()
  description?: string;

  @AutoMap()
  priority?: string;

  @AutoMap()
  dueDate?: Date;

  @AutoMap()
  notes?: string;

  @AutoMap()
  assignee?: string;
}