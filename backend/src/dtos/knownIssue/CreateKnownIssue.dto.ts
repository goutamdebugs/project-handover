import { AutoMap } from '@automapper/classes';

export class CreateKnownIssueDto {
  @AutoMap()
  title!: string;

  @AutoMap()
  description?: string;

  @AutoMap()
  severity?: string;

  @AutoMap()
  workaround?: string;

  @AutoMap()
  status?: 'open' | 'in_progress' | 'resolved' | 'closed';
}