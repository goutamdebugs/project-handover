import { Transaction } from 'sequelize';
import { BaseRepo } from '../baseRepo';
import HandoverChecklist from '../../db/models/handover/HandoverCheckList';

export class HandoverChecklistRepo extends BaseRepo<HandoverChecklist> {
  constructor() {
    super(HandoverChecklist);
  }

  /**
   * Fetch all handover checklists for a specific project
   */
  async findByProjectId(projectId: number): Promise<HandoverChecklist[]> {
    return await this.model.findAll({
      where: { projectId },
      order: [['category', 'ASC'], ['id', 'ASC']],
    });
  }

  /**
   * Bulk create multiple checklist rows
   */
  async createMultiple(
    checklists: Partial<HandoverChecklist>[],
    transaction?: Transaction
  ): Promise<HandoverChecklist[]> {
    return await this.bulkCreate(checklists, transaction);
  }

  async deleteByProjectId(
    projectId: number,
    transaction?: Transaction
  ): Promise<number> {
    return await this.model.destroy({
      where: { projectId },
      transaction,
      force: true,
    });
  }

  async countByProjectId(projectId: number): Promise<number> {
    return await this.model.count({ where: { projectId } });
  }


}

export default HandoverChecklistRepo;