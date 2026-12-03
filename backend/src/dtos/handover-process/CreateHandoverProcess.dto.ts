import { AutoMap } from '@automapper/classes';

export type HandoverStatus =
  | 'Submitted'
  | 'In Review'
  | 'Approved'
  | 'Accepted'
  | 'Rejected';

export class CreateHandoverProcessDto {
  @AutoMap()
  receiverId!: number;

  @AutoMap()
  reviewerId?: number;

  @AutoMap()
  status?: HandoverStatus;

  @AutoMap()
  readinessScore?: number;

  @AutoMap()
  meetingDate?: Date;

  @AutoMap()
  meeting?: string;

  @AutoMap()
  submissionNotes?: string;
}