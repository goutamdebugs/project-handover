import { PendingTaskRepo } from '../../repo/project/pendingTaskRepo';
import { CreatePendingTaskDto } from '../../dtos/pendingTask/CreatePendingTask.dto';
import { UpdatePendingTaskDto } from '../../dtos/pendingTask/UpdatePendingTask.dto';
import { PendingTaskResponseDto } from '../../dtos/pendingTask/PendingTaskResponse.dto';
import { UserFriendlyException } from '../../dtos/common/UserFriendlyException';
import { mapper } from '../../mapper';
import PendingTask from '../../db/models/projects/PendingTask';
import { Transaction } from 'sequelize';

export class PendingTaskService {
  constructor(private pendingTaskRepo = new PendingTaskRepo()) {}

  async createPendingTask(
    projectId: number,
    dto: CreatePendingTaskDto,
     transaction?: Transaction
  ): Promise<PendingTaskResponseDto> {
    if (!dto.task) {
      throw new UserFriendlyException('Task is required', 400);
    }

    const created = await this.pendingTaskRepo.create({
      ...dto,
      projectId,
    },transaction);

    return mapper.map(created, PendingTask, PendingTaskResponseDto);
  }


    async bulkCreatePendingTask(
    payloads: any[],
    transaction?: Transaction
  ): Promise<PendingTaskResponseDto[]> {
    if (!payloads || payloads.length === 0) return [];
    const created = await this.pendingTaskRepo.bulkCreate(payloads, transaction);
    return mapper.mapArray(created, PendingTask, PendingTaskResponseDto);
  }


  async getPendingTasksByProjectId(
    projectId: number
  ): Promise<PendingTaskResponseDto[]> {
    const tasks = await this.pendingTaskRepo.findByProjectId(projectId);
    return mapper.mapArray(tasks, PendingTask, PendingTaskResponseDto);
  }

  async getPendingTaskById(
    id: number,
    projectId: number
  ): Promise<PendingTaskResponseDto> {
    const task = await this.pendingTaskRepo.findByIdAndProjectId(id, projectId);
    if (!task) {
      throw new UserFriendlyException('Pending task not found', 404);
    }
    return mapper.map(task, PendingTask, PendingTaskResponseDto);
  }

  async updatePendingTask(
    id: number,
    projectId: number,
    dto: UpdatePendingTaskDto
  ): Promise<PendingTaskResponseDto> {
    const existing = await this.pendingTaskRepo.findByIdAndProjectId(id, projectId);
    if (!existing) {
      throw new UserFriendlyException('Pending task not found', 404);
    }

    const updated = await this.pendingTaskRepo.updatePendingTask(
      id,
      projectId,
      dto as Partial<PendingTask>
    );

    if (!updated) {
      throw new UserFriendlyException('Failed to update pending task', 500);
    }

    const refreshed = await this.pendingTaskRepo.findByIdAndProjectId(id, projectId);
    return mapper.map(refreshed as PendingTask, PendingTask, PendingTaskResponseDto);
  }

  async deletePendingTask(id: number, projectId: number): Promise<boolean> {
    const deleted = await this.pendingTaskRepo.deletePendingTask(id, projectId);
    if (!deleted) {
      throw new UserFriendlyException(
        'Pending task not found or already deleted',
        404
      );
    }
    return true;
  }
}

export default new PendingTaskService();