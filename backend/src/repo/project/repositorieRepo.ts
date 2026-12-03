import Repository from '../../db/models/projects/Repositories';
import { BaseRepo } from '../baseRepo';

export class RepositoryRepo extends BaseRepo<Repository> {
  constructor() {
    super(Repository);
  }

  async findByProjectId(projectId: number): Promise<Repository | null> {
    return await this.model.findOne({
      where: { projectId } as any,
    });
  }

  async findByProjectIdWithProject(
    projectId: number
  ): Promise<Repository | null> {
    return await this.model.findOne({
      where: { projectId } as any,
      include: [
        {
          association: 'project',
          attributes: ['id', 'name', 'clientName'],
        },
      ],
    });
  }


  async existsByProjectId(projectId: number): Promise<boolean> {
    const count = await this.model.count({
      where: { projectId } as any,
    });
    return count > 0;
  }

  async updateByProjectId(
    projectId: number,
    data: Partial<Repository>
  ): Promise<boolean> {
    const [affectedCount] = await this.model.update(data as any, {
      where: { projectId } as any,
    });
    return affectedCount > 0;
  }

  async deleteByProjectId(projectId: number): Promise<boolean> {
    const affectedCount = await this.model.destroy({
      where: { projectId } as any,
    });
    return affectedCount > 0;
  }

  async restoreByProjectId(projectId: number): Promise<boolean> {
    await this.model.restore({
      where: { projectId } as any,
    });
    return true;
  }
}