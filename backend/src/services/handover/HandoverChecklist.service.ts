import sequelize from '../../config/database';
import { HandoverChecklistRepo } from '../../repo/handover/HandoverChecklistRepo';
import { UserFriendlyException } from '../../dtos/common/UserFriendlyException';
import { CreateHandoverChecklistDto } from '../../dtos/handover-checklist/CreateHandoverChecklist.dto';
import { UpdateHandoverChecklistDto } from '../../dtos/handover-checklist/UpdateHandoverChecklist.dto';
import { HandoverChecklistResponseDto } from '../../dtos/handover-checklist/HandoverChecklistResponse.dto';
import HandoverChecklist from '../../db/models/handover/HandoverCheckList';
import { mapper } from '../../mapper';

// Auxiliary services needed to generate checklist items
import { ArchitectureService } from '../project/architecture.service';
import { BackupService } from '../project/backup.service';
import OthersService from '../project/others.service';
import { KnownIssueService } from '../project/knownIssue.service';
import { PendingTaskService } from '../project/pendingTask.service';
import { RepositoryService } from '../project/repository.service';

export class HandoverChecklistService {
  private checklistRepo: HandoverChecklistRepo;

  constructor(
    private architectureService = new ArchitectureService(),
    private backupService = new BackupService(),
    private othersService =  OthersService,
    private knownIssueService = new KnownIssueService(),
    private pendingTaskService = new PendingTaskService(),
    private repositoryService = new RepositoryService()
  ) {
    this.checklistRepo = new HandoverChecklistRepo();
  }

  /**
   * 1. Get all checklists for a specific project
   */
  async getChecklistsByProject(
    projectId: number
  ): Promise<HandoverChecklistResponseDto[]> {
    if (!projectId) {
      throw new UserFriendlyException('Project ID is required', 400);
    }
    const checklists = await this.checklistRepo.findByProjectId(projectId);
    return mapper.mapArray(
      checklists,
      HandoverChecklist,
      HandoverChecklistResponseDto
    );
  }

  /**
   * 2. Bulk create custom checklist items
   */
  async createChecklists(
    projectId: number,
    payload: CreateHandoverChecklistDto[]
  ): Promise<HandoverChecklistResponseDto[]> {
    if (!projectId) {
      throw new UserFriendlyException('Project ID is required', 400);
    }
    if (!payload || payload.length === 0) {
      throw new UserFriendlyException('Checklist payload cannot be empty', 400);
    }

    const dataToInsert: Partial<HandoverChecklist>[] = payload.map((item) => ({
      projectId,
      category: item.category,
      isChecked: item.isChecked ?? false,
    }));

    const created = await this.checklistRepo.createMultiple(dataToInsert);
    return mapper.mapArray(
      created,
      HandoverChecklist,
      HandoverChecklistResponseDto
    );
  }

  /**
   * 3. Auto-generate checklist items based on existing project entities
   * This retrieves all project details, deletes the existing checklist, 
   * and generates a fresh one within a database transaction.
   */
  async generateFromProject(
    projectId: number
  ): Promise<HandoverChecklistResponseDto[]> {
    if (!projectId) {
      throw new UserFriendlyException('Project ID is required', 400);
    }

    // Fetch all related entities in parallel. 
    // .catch is used to gracefully handle cases where no records exist and the service throws an error.
    const [architectures, backups, others, knownIssues, pendingTasks, repository] =
      await Promise.all([
        this.architectureService
          .getArchitectureByProjectId(projectId)
          .catch(() => []),
        this.backupService
          .getBackupsByProjectId(projectId)
          .catch(() => []),
        this.othersService
          .getOthersByProjectId(projectId)
          .catch(() => []),
        this.knownIssueService
          .getKnownIssuesByProjectId(projectId)
          .catch(() => []),
        this.pendingTaskService
          .getPendingTasksByProjectId(projectId)
          .catch(() => []),
        this.repositoryService
          .getRepositoryByProjectId(projectId)
          .catch(() => null),
      ]);

    // Consolidate titles from all entities into a single array
    const titles: string[] = [
      ...architectures.map((a) => a.architectureName).filter(Boolean),
      ...backups.map((b) => b.backupType).filter(Boolean),
      ...others.map((o) => o.title).filter(Boolean),
      ...knownIssues.map((k) => k.title).filter(Boolean),
      ...pendingTasks.map((p) => p.task).filter(Boolean),
      ...(repository?.name ? [repository.name] : []),
    ];

    if (titles.length === 0) {
      throw new UserFriendlyException(
        'No data available in the project to generate a checklist.',
        400
      );
    }

    // Execute deletion and recreation within a transaction to maintain data integrity
    const transaction = await sequelize.transaction();
    try {
      // Clear out the old checklist
      await this.checklistRepo.deleteByProjectId(projectId, transaction);

      const payloads = titles.map((title) => ({
        projectId,
        category: title,
        isChecked: false,
      }));

      // Insert the newly generated checklist
      const created = await this.checklistRepo.createMultiple(
        payloads,
        transaction
      );

      await transaction.commit();

      return mapper.mapArray(
        created,
        HandoverChecklist,
        HandoverChecklistResponseDto
      );
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  /**
   * 4. Update the state (isChecked) or category of a specific checklist item
   */
  async updateChecklist(
    checklistId: number,
    payload: UpdateHandoverChecklistDto
  ): Promise<HandoverChecklistResponseDto> {
    const existingChecklist = await this.checklistRepo.findById(checklistId);
    if (!existingChecklist) {
      throw new UserFriendlyException('Checklist item not found', 404);
    }

    const updated = await this.checklistRepo.updateById(
      checklistId,
      payload as any
    );

    return mapper.map(
      updated,
      HandoverChecklist,
      HandoverChecklistResponseDto
    );
  }

  /**
   * 5. Delete a specific checklist item
   */
  async deleteChecklist(checklistId: number): Promise<void> {
    const existingChecklist = await this.checklistRepo.findById(checklistId);
    if (!existingChecklist) {
      throw new UserFriendlyException('Checklist item not found', 404);
    }
    await this.checklistRepo.delete(checklistId);
  }
}

export default new HandoverChecklistService();