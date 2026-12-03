import { CountOptions, WhereOptions } from "sequelize";
import { BaseRepo } from "../baseRepo";
import KnownIssue from "../../db/models/projects/KnownIssue";
import Project from "../../db/models/projects/Project";

export class KnownIssueRepo extends BaseRepo<KnownIssue> {
  constructor() {
    super(KnownIssue);
  }

  // Find all known issues for a specific project
  async findByProjectId(projectId: number): Promise<KnownIssue[]> {
    return await this.model.findAll({
      where: { projectId } as WhereOptions<KnownIssue>,
      order: [['createdAt', 'DESC']]
    });
  }

  // Find a specific known issue by its ID, optionally scoped by project ID
  async findByIdAndProjectId(id: number, projectId?: number): Promise<KnownIssue | null> {
    const whereClause: WhereOptions<KnownIssue> = { id };
    if (projectId) {
      whereClause.projectId = projectId;
    }
    return await this.model.findOne({
      where: whereClause
    });
  }

  // Find known issues for a project, including basic project details
  async findByProjectIdWithProject(projectId: number): Promise<KnownIssue[]> {
    return await this.model.findAll({
      where: { projectId } as WhereOptions<KnownIssue>,
      include: [
        {
          model: Project,
          as: 'project',
          attributes: ['id', 'name'] // Customize attributes as needed
        }
      ],
      order: [['createdAt', 'DESC']]
    });
  }

  // Count known issues for a specific project
  async countByProjectId(projectId: number): Promise<number> {
    return await this.model.count({
      where: { projectId } as WhereOptions<KnownIssue>
    });
  }

  // Check if any known issues exist for a project
  async existsByProjectId(projectId: number): Promise<boolean> {
    const count = await this.countByProjectId(projectId);
    return count > 0;
  }

  // Update a specific known issue
  async updateKnownIssue(id: number, projectId: number, data: Partial<KnownIssue>): Promise<boolean> {
    const [affectedCount] = await this.model.update(data, {
      where: { id, projectId } as WhereOptions<KnownIssue>
    });
    return affectedCount > 0;
  }

  // Delete a specific known issue (Hard delete as requested)
  async deleteKnownIssue(id: number, projectId: number): Promise<boolean> {
    const affectedCount = await this.model.destroy({
      where: { id, projectId } as WhereOptions<KnownIssue>,
    });
    return affectedCount > 0;
  }

  // Delete all known issues for a project (Hard delete)
  async deleteAllByProjectId(projectId: number): Promise<boolean> {
    const affectedCount = await this.model.destroy({
      where: { projectId } as WhereOptions<KnownIssue>,
    });
    return affectedCount > 0;
  }
}