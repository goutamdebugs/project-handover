import { WhereOptions } from "sequelize";
import { BaseRepo } from "../baseRepo";
import Backup from "../../db/models/projects/Backup";

export class BackupRepo extends BaseRepo<Backup> {
  constructor() {
    super(Backup);
  }

  async findByProjectId(projectId: number): Promise<Backup[]> {
    return await this.model.findAll({
      where: { projectId } as WhereOptions<Backup>,
      order: [['createdAt', 'DESC']]
    });
  }

  async findByIdAndProjectId(id: number, projectId?: number): Promise<Backup | null> {
    const whereClause: WhereOptions<Backup> = { id };
    if (projectId) {
      whereClause.projectId = projectId;
    }
    return await this.model.findOne({
      where: whereClause
    });
  }

  async updateBackup(id: number, projectId: number, data: Partial<Backup>): Promise<boolean> {
    const [affectedCount] = await this.model.update(data, {
      where: { id, projectId } as WhereOptions<Backup>
    });
    return affectedCount > 0;
  }

  async deleteBackup(id: number, projectId: number): Promise<boolean> {
    const affectedCount = await this.model.destroy({
      where: { id, projectId } as WhereOptions<Backup>,
      force: true
    });
    return affectedCount > 0;
  }
}