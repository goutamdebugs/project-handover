import { AutoMap } from '@automapper/classes';
import type { HandoverStatus } from './CreateHandoverProcess.dto';

export class UpdateHandoverProcessDto {
  @AutoMap()
  status?: HandoverStatus;

  @AutoMap()
  receiverId?: number;

  @AutoMap()
  reviewerId?: number;

  @AutoMap()
  readinessScore?: number;

  @AutoMap()
  meetingDate?: Date;

  @AutoMap()
  meeting?: string;

  @AutoMap()
  submissionNotes?: string;

  @AutoMap()
  reviewNotes?: string;

  @AutoMap()
  acceptanceNotes?: string;
}