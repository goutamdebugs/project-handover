import Others from '../../db/models/projects/Others';
import { BaseRepo } from '../baseRepo';

export class OthersRepo extends BaseRepo<Others> {
  constructor() {
    super(Others);
  }

  async findByProjectId(projectId: number): Promise<Others[]> {
    return await this.model.findAll({
      where: { projectId } as any,
      order: [['createdAt', 'DESC']],
    });
  }
}