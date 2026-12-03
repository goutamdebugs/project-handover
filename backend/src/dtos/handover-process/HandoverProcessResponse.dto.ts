import { AutoMap } from '@automapper/classes';

export class HandoverUserSummaryDto {
  @AutoMap()
  id!: number;

  @AutoMap()
  name!: string;

  @AutoMap()
  email!: string;
}

export class HandoverProjectSummaryDto {
  @AutoMap()
  id!: number;

  @AutoMap()
  name!: string;

  @AutoMap()
  status!: string;
}


export class HandoverProcessResponseDto {
  @AutoMap()
  id!: number;

  @AutoMap()
  projectId!: number;

  @AutoMap(() => HandoverProjectSummaryDto)
  project?: HandoverProjectSummaryDto;

  @AutoMap()
  status!: string;

  @AutoMap()
  readinessScore?: number;

  @AutoMap()
  senderId?: number;

  @AutoMap()
  receiverId?: number;

  @AutoMap()
  reviewerId?: number;

  @AutoMap(() => HandoverUserSummaryDto)
  sender?: HandoverUserSummaryDto;

  @AutoMap(() => HandoverUserSummaryDto)
  receiver?: HandoverUserSummaryDto;

  @AutoMap(() => HandoverUserSummaryDto)
  reviewer?: HandoverUserSummaryDto;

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

  @AutoMap()
  submittedAt?: Date;

  @AutoMap()
  approvedAt?: Date;

  @AutoMap()
  completedAt?: Date;

  @AutoMap()
  createdAt!: Date;

  @AutoMap()
  updatedAt!: Date;
}

export class PaginatedHandoverResponseDto {
  data!: HandoverProcessResponseDto[];
  page!: number;
  limit!: number;
  total!: number;
  totalPages!: number;
}