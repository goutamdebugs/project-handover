import { WhereOptions } from "sequelize";
import { BaseRepo } from "../baseRepo";
import PendingTask from "../../db/models/projects/PendingTask";
import Project from "../../db/models/projects/Project";

export class PendingTaskRepo extends BaseRepo<PendingTask> {
  constructor() {
    super(PendingTask);
  }

  async findByProjectId(projectId: number): Promise<PendingTask[]> {
    return await this.model.findAll({
      where: { projectId } as WhereOptions<PendingTask>,
      order: [['createdAt', 'DESC']]
    });
  }

  async findByIdAndProjectId(id: number, projectId?: number): Promise<PendingTask | null> {
    const whereClause: WhereOptions<PendingTask> = { id };
    if (projectId) {
      whereClause.projectId = projectId;
    }
    return await this.model.findOne({
      where: whereClause
    });
  }

  async findByProjectIdWithProject(projectId: number): Promise<PendingTask[]> {
    return await this.model.findAll({
      where: { projectId } as WhereOptions<PendingTask>,
      include: [
        {
          model: Project,
          as: 'project',
          attributes: ['id', 'name'] 
        }
      ],
      order: [['createdAt', 'DESC']]
    });
  }

  async countByProjectId(projectId: number): Promise<number> {
    return await this.model.count({
      where: { projectId } as WhereOptions<PendingTask>
    });
  }

  async existsByProjectId(projectId: number): Promise<boolean> {
    const count = await this.countByProjectId(projectId);
    return count > 0;
  }

  async updatePendingTask(id: number, projectId: number, data: Partial<PendingTask>): Promise<boolean> {
    const [affectedCount] = await this.model.update(data, {
      where: { id, projectId } as WhereOptions<PendingTask>
    });
    return affectedCount > 0;
  }

  async deletePendingTask(id: number, projectId: number): Promise<boolean> {
    const affectedCount = await this.model.destroy({
      where: { id, projectId } as WhereOptions<PendingTask>,
      force: true 
    });
    return affectedCount > 0;
  }

  async deleteAllByProjectId(projectId: number): Promise<boolean> {
    const affectedCount = await this.model.destroy({
      where: { projectId } as WhereOptions<PendingTask>,
      force: true 
    });
    return affectedCount > 0;
  }
}