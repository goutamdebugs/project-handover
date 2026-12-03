import { HandoverProcessRepo } from '../../repo/handover/HandoverProcessRepo';
import { ProjectRepo } from '../../repo/project/projectRepo';
import { UserFriendlyException } from '../../dtos/common/UserFriendlyException';
import { CreateHandoverProcessDto } from '../../dtos/handover-process/CreateHandoverProcess.dto';
import { UpdateHandoverProcessDto } from '../../dtos/handover-process/UpdateHandoverProcess.dto';
import { HandoverProcessResponseDto, PaginatedHandoverResponseDto } from '../../dtos/handover-process/HandoverProcessResponse.dto';
import Handover from '../../db/models/handover/Handover';
import { mapper } from '../../mapper';
import { PaginateOptions } from '../../repo/baseRepo';
import { UserRepo } from '../../repo/user/userRepo';
import { handoverNotificationTemplate } from '../../utils/email.template';
import emailService from '../email/email.service';

export class HandoverProcessService {
  private handoverRepo: HandoverProcessRepo;
  private projectRepo: ProjectRepo;
  private userRepo = new UserRepo();

  constructor() {
    this.handoverRepo = new HandoverProcessRepo();
    this.projectRepo = new ProjectRepo();
  }

  /**
   * 1. Get handover for a project
   */
  async getByProject(projectId: number): Promise<HandoverProcessResponseDto> {
    if (!projectId) {
      throw new UserFriendlyException('Project ID is required', 400);
    }

    const handover = await this.handoverRepo.findByProjectId(projectId);
    if (!handover) {
      throw new UserFriendlyException('Handover not found for this project', 404);
    }

    return mapper.map(handover, Handover, HandoverProcessResponseDto);
  }

  /**
   * 2. Create handover (one per project)
   *    senderId auto = project.ownerId
   */
  async create(
    projectId: number,
    dto: CreateHandoverProcessDto
  ): Promise<HandoverProcessResponseDto> {
    if (!projectId) {
      throw new UserFriendlyException('Project ID is required', 400);
    }

    const project = await this.projectRepo.findByIdWithOwner(projectId);
    if (!project) {
      throw new UserFriendlyException('Project not found', 404);
    }
    // console.log(project.toJSON())
    if (!project.ownerId) {
      throw new UserFriendlyException(
        'Project owner is not set; cannot assign sender',
        400
      );
    }

    const alreadyExists = await this.handoverRepo.existsByProjectId(projectId);
    if (alreadyExists) {
      throw new UserFriendlyException(
        'Handover already exists for this project',
        409
      );
    }

    const dataToCreate: Partial<Handover> = {
      projectId,
      senderId: project.ownerId,
      receiverId: dto.receiverId,
      reviewerId: dto.reviewerId,
      status: dto.status, //if undefined than model default 'Submitted'
      readinessScore: dto.readinessScore,
      meetingDate: dto.meetingDate,
      meeting: dto.meeting,
      submissionNotes: dto.submissionNotes,
    };
   


    const created = await this.handoverRepo.create(dataToCreate);

    // refetch with details for nested response
    const withDetails = await this.handoverRepo.findByIdWithDetails(created.id);
    void this.sendHandoverNotifications(projectId, dto);
    return mapper.map(withDetails!, Handover, HandoverProcessResponseDto);
  }

  /**
   * 3. Update handover (single endpoint — partial update)
   *    Auto timestamps based on status change
   */
  async update(
    id: number,
    dto: UpdateHandoverProcessDto
  ): Promise<HandoverProcessResponseDto> {
    const existing = await this.handoverRepo.findById(id);
    if (!existing) {
      throw new UserFriendlyException('Handover not found', 404);
    }

    const updateData: Partial<Handover> = { ...dto };

    // Auto-set timestamps only when status actually changes
    if (dto.status && dto.status !== existing.status) {
      const now = new Date();
      if (dto.status === 'Submitted') updateData.submittedAt = now;
      if (dto.status === 'Approved') updateData.approvedAt = now;
      if (dto.status === 'Accepted') updateData.completedAt = now;
    }

    await this.handoverRepo.updateById(id, updateData);

    const updated = await this.handoverRepo.findByIdWithDetails(id);
    return mapper.map(updated!, Handover, HandoverProcessResponseDto);
  }

  /**
   * 4. Delete handover
   */
  async delete(id: number): Promise<void> {
    const existing = await this.handoverRepo.findById(id);
    if (!existing) {
      throw new UserFriendlyException('Handover not found', 404);
    }
    await this.handoverRepo.delete(id);
  }

  /**
 * 5. Get all handovers involving current user
 *    
 */
async getAllForUser(
  userId: number,
  role?: "sender" | "receiver" | "reviewer"
): Promise<HandoverProcessResponseDto[]> {
  if (!userId) {
    throw new UserFriendlyException("User ID is required", 400);
  }

  const handovers = role
    ? await this.handoverRepo.findForUserByRole(userId, role)
    : await this.handoverRepo.findAllForUser(userId);

  return handovers.map((h) =>
    mapper.map(h, Handover, HandoverProcessResponseDto)
  );
}

/**
 * 6. Badge counts for menu — pending received + pending reviews
 */
async getMyBadgeCounts(userId: number): Promise<{
  pendingReceives: number;
  pendingReviews: number;
  total: number;
}> {
  if (!userId) throw new UserFriendlyException("User ID is required", 400);

  const [receives, reviews] = await Promise.all([
    this.handoverRepo.findPendingReceives(userId),
    this.handoverRepo.findPendingReviews(userId),
  ]);

  return {
    pendingReceives: receives.length,
    pendingReviews: reviews.length,
    total: receives.length + reviews.length,
  };
}

async getAllPaginated(
    options: PaginateOptions & {
      status?: string;
    } = {}
  ): Promise<PaginatedHandoverResponseDto> {
    
    // Call the updated repository method without userId
    const result = await this.handoverRepo.paginateAllHandovers(options);

    return {
      data: result.data.map((h) =>
        mapper.map(h, Handover, HandoverProcessResponseDto)
      ),
      page: result.page,
      limit: result.limit,
      total: result.total,
      totalPages: result.totalPages,
    };
  }


private async sendHandoverNotifications(
  projectId: number,
  dto: CreateHandoverProcessDto
): Promise<void> {
  try {
    // project + owner relation
    const project = await this.projectRepo.findByIdWithOwner(projectId);
    if (!project) {
      console.warn(`[handover-notify] project ${projectId} not found`);
      return;
    }

    //  sender name = project owner er name
    const senderName = project.owner?.name ?? "Project Owner";
      const frontendUrl = process.env.FRONTEND_URL;
    const link = `${frontendUrl}/handover/${projectId}`;
    // receiver + reviewer fetch
    const [receiver, reviewer] = await Promise.all([
      dto.receiverId ? this.userRepo.findById(dto.receiverId) : Promise.resolve(null),
      dto.reviewerId ? this.userRepo.findById(dto.reviewerId) : Promise.resolve(null),
    ]);

    // dedupe
    const recipients = new Map<number, { email: string; role: string }>();
    if (receiver) recipients.set(receiver.id, { email: receiver.email, role: "Receiver" });
    if (reviewer) {
      if (recipients.has(reviewer.id)) {
        recipients.get(reviewer.id)!.role = "Receiver & Reviewer";
      } else {
        recipients.set(reviewer.id, { email: reviewer.email, role: "Reviewer" });
      }
    }

    if (recipients.size === 0) return;

    const meetingDate = dto.meetingDate ? new Date(dto.meetingDate) : undefined;

    const tasks = Array.from(recipients.values()).map((r) =>
      emailService.sendHandoverEmail(
        r.email,
        project.name,
        senderName,         
        r.role,
        link,
        meetingDate,
        dto.submissionNotes
      )
    );

    const results = await Promise.allSettled(tasks);
    results.forEach((res, i) => {
      if (res.status === "rejected")
        console.error(`[handover-notify] mail #${i} failed:`, res.reason);
    });
  } catch (err) {
    console.error("[handover-notify] unexpected error:", err);
  }
}
}

export default new HandoverProcessService();