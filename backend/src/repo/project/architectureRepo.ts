import Architecture from '../../db/models/projects/Architecture';
import { BaseRepo } from '../baseRepo';


export class ArchitectureRepo extends BaseRepo<Architecture> {
  constructor() {
    super(Architecture);
  }

  async findByProjectId(projectId: number): Promise<Architecture[]| null> {
    return await this.model.findAll({
      where: { projectId } as any
    });
  }

  async findByProjectIdWithProject(
    projectId: number
  ): Promise<Architecture[] | null> {
    return await this.model.findAll({
      where: { projectId } as any,
      include: [
        {
          association: 'project',
          attributes: ['id', 'name', 'clientName', 'status'],
        },
      ],
    });
  }

  // Fetches full row including file paths (used for delete cleanup)
  async findByProjectIdWithPaths(
    projectId: number
  ): Promise<Architecture | null> {
    return await this.model.findOne({
      where: { projectId } as any,
    });
  }

  async existsByProjectId(projectId: number): Promise<boolean> {
    const count = await this.model.count({
      where: { projectId } as any,
    });
    return count > 0;
  }

async updateById(
    id: number,
    data: Partial<Architecture>
  ): Promise<boolean> {
    const [affectedCount] = await this.model.update(data as any, {
      where: { id } as any,
    });
    return affectedCount > 0;
  }

  async deleteById(id: number): Promise<boolean> {
    const affectedCount = await this.model.destroy({
      where: { id } as any, 
    });
    return affectedCount > 0;
  }

  async restoreById(id: number): Promise<boolean> {
    await this.model.restore({
      where: { id } as any, 
    });
    return true;
  }

  async getFileInfoById(
    id: number
  ): Promise<{ architectureName: string; physicalFileName: string } | null> {
    const record = await this.model.findOne({
      where: { id } as any,
      attributes: ['architectureName', 'architectureFile'],
    });

    if (!record || !record.architectureFile || !record.architectureName) {
      return null;
    }

    return {
      architectureName: record.architectureName,
      physicalFileName: record.architectureFile,
    };
  }
}