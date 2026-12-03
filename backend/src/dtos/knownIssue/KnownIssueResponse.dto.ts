import { AutoMap } from '@automapper/classes';

export class KnownIssueResponseDto {
  @AutoMap()
  id!: number;

  @AutoMap()
  projectId!: number;

  @AutoMap()
  title!: string;

  @AutoMap()
  description?: string;

  @AutoMap()
  severity?: string;

  @AutoMap()
  workaround?: string;

  @AutoMap()
  status!: 'open' | 'in_progress' | 'resolved' | 'closed';

  @AutoMap()
  createdAt!: Date;

  @AutoMap()
  updatedAt!: Date;
}