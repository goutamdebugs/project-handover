import { Transaction } from 'sequelize';
import sequelize from '../../config/database';
import fs from 'fs';

import { ProjectService } from './project.service';
import { ArchitectureService } from './architecture.service';
import { BackupService } from './backup.service';
import { KnownIssueService } from './knownIssue.service';
import { PendingTaskService } from './pendingTask.service';
import { RepositoryService } from './repository.service';
import { OthersService } from './others.service';

import { CreateProjectWithDetailsDto } from '../../dtos/project/CreateProjectWithDetails.dto';
import { UserFriendlyException } from '../../dtos/common/UserFriendlyException';

export class ProjectOnboardingService {
  constructor(
    private projectService = new ProjectService(),
    private architectureService = new ArchitectureService(),
    private backupService = new BackupService(),
    private knownIssueService = new KnownIssueService(),
    private pendingTaskService = new PendingTaskService(),
    private repositoryService = new RepositoryService(),
    private othersService = new OthersService()
  ) {}

  async onboardFullProject(
    dto: CreateProjectWithDetailsDto,
    files: Express.Multer.File[],
    currentUserId: number
  ): Promise<any> {
    const transaction: Transaction = await sequelize.transaction();

    try {
      // Group files by fieldname (clientId)
      const filesByClientId = this.groupFilesByClientId(files);

      // 1. Create project
      const project = await this.projectService.createProject(
        dto.project,
        currentUserId,
        transaction
      );
      const projectId = project.id;

      // 2. Architecture (one file per entry)
      if (dto.architecture && dto.architecture.length > 0) {
        const payloads = dto.architecture.map((entry) => {
          const entryFiles = entry.clientId
            ? filesByClientId[entry.clientId] || []
            : [];
          return {
            projectId,
            architectureName: entry.architectureName,
            architectureFile: entryFiles[0]?.filename ?? null,
          };
        });
        await this.architectureService.bulkCreateArchitectures(
          payloads,
          transaction
        );
      }

      // 3. Backups (one file per entry)
      if (dto.backups && dto.backups.length > 0) {
        const payloads = dto.backups.map((entry) => {
          const entryFiles = entry.clientId
            ? filesByClientId[entry.clientId] || []
            : [];
          return {
            projectId,
            backupType: entry.backupType,
            description: entry.description,
            storageLocationUrl: entry.storageLocationUrl,
            fileUpload: entryFiles[0]?.filename ?? null,
          };
        });
        await this.backupService.bulkCreateBackup(payloads, transaction);
      }

  // 4. Others (single file per entry)
      if (dto.others && dto.others.length > 0) {
        const payloads = dto.others.map((entry) => {
          const entryFiles = entry.clientId
            ? filesByClientId[entry.clientId] || []
            : [];
          return {
            projectId,
            title: entry.title,
            description: entry.description,
           fileLocations: entryFiles[0]?.filename ?? undefined
          };
        });
        await this.othersService.bulkCreateOthers(payloads, transaction);
      }

      // 5. Known issues (no files)
      if (dto.knownIssues && dto.knownIssues.length > 0) {
        const payloads = dto.knownIssues.map((issue) => ({
          ...issue,
          projectId,
        }));
        await this.knownIssueService.bulkCreateKnownIssue(payloads, transaction);
      }

      // 6. Pending tasks (no files)
      if (dto.pendingTasks && dto.pendingTasks.length > 0) {
        const payloads = dto.pendingTasks.map((task) => ({
          ...task,
          projectId,
        }));
        await this.pendingTaskService.bulkCreatePendingTask(
          payloads,
          transaction
        );
      }

      // 7. Repository (one-to-one)
      if (dto.repositories) {
        await this.repositoryService.createRepository(
          projectId,
          dto.repositories,
          transaction
        );
      }

      await transaction.commit();
      return { message: 'Project onboarding completed successfully', projectId };
    } catch (error: any) {
      await transaction.rollback();
      this.cleanupFailedUploads(files);

      if (error instanceof UserFriendlyException) throw error;
      throw new UserFriendlyException(
        `Transaction failed: ${error.message}`,
        500
      );
    }
  }

  private groupFilesByClientId(
    files: Express.Multer.File[]
  ): Record<string, Express.Multer.File[]> {
    const result: Record<string, Express.Multer.File[]> = {};
    for (const file of files) {
      if (!result[file.fieldname]) result[file.fieldname] = [];
      result[file.fieldname]!.push(file);
    }
    return result;
  }

  private cleanupFailedUploads(files: Express.Multer.File[]): void {
    for (const file of files) {
      if (fs.existsSync(file.path)) {
        try {
          fs.unlinkSync(file.path);
        } catch (err) {
          console.error(`Failed to delete ${file.path}`, err);
        }
      }
    }
  }
}