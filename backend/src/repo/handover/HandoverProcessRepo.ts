import Handover from "../../db/models/handover/Handover";
import User from "../../db/models/auth/User";
import Project from "../../db/models/projects/Project";
import { Op } from "sequelize";
import { BaseRepo, PaginateOptions } from "../baseRepo";

export class HandoverProcessRepo extends BaseRepo<Handover> {
  constructor() {
    super(Handover);
  }

  /**
   * 1. Get Handover by Project ID (With User Details)
   */
  async findByProjectId(projectId: number): Promise<Handover | null> {
    return await this.model.findOne({
      where: { projectId },
      include: [
        { model: User, as: "sender", attributes: ["id", "name", "email"] },
        { model: User, as: "receiver", attributes: ["id", "name", "email"] },
        { model: User, as: "reviewer", attributes: ["id", "name", "email"] },
        { model: Project, as: "project", attributes: ["id", "name"] },
      ],
    });
  }

  /**
   * 2. Find Handovers by User Role (Dashboard Query)
   */
  async findHandoversByUser(
    userId: number,
    roleType: "sender" | "receiver" | "reviewer"
  ): Promise<Handover[]> {
    const roleColumnMap = {
      sender: "senderId",
      receiver: "receiverId",
      reviewer: "reviewerId",
    };

    return await this.model.findAll({
      where: { [roleColumnMap[roleType]]: userId },
      include: [{ model: Project, as: "project", attributes: ["id", "name"] }],
      order: [["createdAt", "DESC"]],
    });
  }

  /**
   * 3. Update Handover Status with Specific Timestamps
   */
  async updateStatusAndNotes(
    handoverId: number,
    status: "Submitted" | "In Review" | "Approved" | "Accepted" | "Rejected",
    notesPayload: {
      submissionNotes?: string;
      reviewNotes?: string;
      acceptanceNotes?: string;
    }
  ): Promise<[number, Handover[]]> {
    const updateData: any = {
      status,
      ...notesPayload,
    };

    const now = new Date();
    if (status === "Submitted") updateData.submittedAt = now;
    if (status === "Approved") updateData.approvedAt = now;
    if (status === "Accepted") updateData.completedAt = now;

    return await this.model.update(updateData, {
      where: { id: handoverId },
      returning: true,
    });
  }

  /**
   * 4. Find Pending Actions for Reviewer
   */
  async findPendingReviews(reviewerId: number): Promise<Handover[]> {
    return await this.model.findAll({
      where: {
        reviewerId,
        status: { [Op.in]: ["Submitted", "In Review"] },
      },
      include: [
        { model: Project, as: "project", attributes: ["id", "name"] },
        { model: User, as: "sender", attributes: ["name"] },
      ],
    });
  }

  /**
   * 5. Check if Handover already exists for a project
   */
  async existsByProjectId(projectId: number): Promise<boolean> {
    const count = await this.model.count({ where: { projectId } });
    return count > 0;
  }

  /**
   * 6. Find Pending Actions for Receiver
   */
  async findPendingReceives(receiverId: number): Promise<Handover[]> {
    return await this.model.findAll({
      where: {
        receiverId,
        status: "Approved",
      },
      include: [
        { model: Project, as: "project", attributes: ["id", "name"] },
        { model: User, as: "sender", attributes: ["name", "email"] },
        { model: User, as: "reviewer", attributes: ["name", "email"] },
      ],
    });
  }

  /**
   * 7. Find By ID with Full Details
   */
  async findByIdWithDetails(id: number): Promise<Handover | null> {
    return await this.model.findByPk(id, {
      include: [
        { model: User, as: "sender", attributes: ["id", "name", "email"] },
        { model: User, as: "receiver", attributes: ["id", "name", "email"] },
        { model: User, as: "reviewer", attributes: ["id", "name", "email"] },
        { model: Project, as: "project", attributes: ["id", "name"] },
      ],
    });
  }

  async findAllForUser(userId: number): Promise<Handover[]> {
  return await this.model.findAll({
    where: {
      [Op.or]: [
        { senderId: userId },
        { receiverId: userId },
        { reviewerId: userId },
      ],
    },
    include: [
      { model: User, as: "sender",   attributes: ["id", "name", "email"] },
      { model: User, as: "receiver", attributes: ["id", "name", "email"] },
      { model: User, as: "reviewer", attributes: ["id", "name", "email"] },
      { model: Project, as: "project", attributes: ["id", "name", "status"] },
    ],
    order: [["updatedAt", "DESC"]],
  });
}

async findForUserByRole(
  userId: number,
  role: "sender" | "receiver" | "reviewer"
): Promise<Handover[]> {
  const columnMap = {
    sender: "senderId",
    receiver: "receiverId",
    reviewer: "reviewerId",
  } as const;

  return await this.model.findAll({
    where: { [columnMap[role]]: userId },
    include: [
      { model: User, as: "sender",   attributes: ["id", "name", "email"] },
      { model: User, as: "receiver", attributes: ["id", "name", "email"] },
      { model: User, as: "reviewer", attributes: ["id", "name", "email"] },
      { model: Project, as: "project", attributes: ["id", "name", "status"] },
    ],
    order: [["updatedAt", "DESC"]],
  });
}


//  pagination all handeover

async paginateAllHandovers(
  options: PaginateOptions & {
    status?: string;
  } = {}
) {
  const { status, filters = {}, ...rest } = options;

  const where: any = { ...filters };

  if (status) {
    where.status = status;
  }

  return await this.paginate({
    ...rest,
    filters: where,
    include: [
      { model: User, as: "sender", attributes: ["id", "name", "email"] },
      { model: User, as: "receiver", attributes: ["id", "name", "email"] },
      { model: User, as: "reviewer", attributes: ["id", "name", "email"] },
      { model: Project, as: "project", attributes: ["id", "name", "status"] },
    ],
    
    searchableAssociations: ["project.name", "sender.name", "receiver.name"],
    sortBy: rest.sortBy ?? "updatedAt",
    sortOrder: rest.sortOrder ?? "DESC",
    excludeColumns: ["deletedAt"],
  });
}

}

export default HandoverProcessRepo;