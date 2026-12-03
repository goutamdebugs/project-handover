import { BackupRepo } from '../../repo/project/backupRepo';
import { CreateBackupDto } from '../../dtos/backup/CreateBackup.dto';
import { UpdateBackupDto } from '../../dtos/backup/UpdateBackup.dto';
import { BackupResponseDto } from '../../dtos/backup/BackupResponse.dto';
import { UserFriendlyException } from '../../dtos/common/UserFriendlyException';
import { mapper } from '../../mapper';
import Backup from '../../db/models/projects/Backup';
import { deleteBackupPhysicalFile } from '../../utils/backupFile.util';
import { Transaction } from 'sequelize';

export class BackupService {
  constructor(private backupRepo = new BackupRepo()) { }

  async createBackup(
    projectId: number,
    dto: CreateBackupDto,
    transaction?: Transaction
  ): Promise<BackupResponseDto> {
    if (!dto.backupType) {
      throw new UserFriendlyException('Backup type is required', 400);
    }

    const created = await this.backupRepo.create({
      ...dto,
      projectId,
    }, transaction);

    return mapper.map(created, Backup, BackupResponseDto);
  }

  async getBackupsByProjectId(
    projectId: number
  ): Promise<BackupResponseDto[]> {
    const backups = await this.backupRepo.findByProjectId(projectId);
    return mapper.mapArray(backups, Backup, BackupResponseDto);
  }

  async getBackupById(
    id: number,
    projectId: number
  ): Promise<BackupResponseDto> {
    const backup = await this.backupRepo.findByIdAndProjectId(id, projectId);
    if (!backup) {
      throw new UserFriendlyException('Backup not found', 404);
    }
    return mapper.map(backup, Backup, BackupResponseDto);
  }

  async updateBackup(
    id: number,
    projectId: number,
    dto: UpdateBackupDto
  ): Promise<BackupResponseDto> {
    const existing = await this.backupRepo.findByIdAndProjectId(id, projectId);
    if (!existing) {
      throw new UserFriendlyException('Backup not found', 404);
    }

    // Delete old physical file if a new file is uploaded
    if (dto.fileUpload && existing.fileUpload) {
      deleteBackupPhysicalFile(existing.fileUpload);
    }

    const updated = await this.backupRepo.updateBackup(
      id,
      projectId,
      dto as Partial<Backup>
    );

    if (!updated) {
      throw new UserFriendlyException('Failed to update backup', 500);
    }

    const refreshed = await this.backupRepo.findByIdAndProjectId(id, projectId);
    return mapper.map(refreshed as Backup, Backup, BackupResponseDto);
  }

  async bulkCreateBackup(
  payloads: any[],
  transaction?: Transaction
): Promise<BackupResponseDto[]> {
  if (!payloads || payloads.length === 0) return [];
  const created = await this.backupRepo.bulkCreate(payloads, transaction);
  return mapper.mapArray(created, Backup, BackupResponseDto);
}

  async deleteBackup(id: number, projectId: number): Promise<boolean> {
    const existing = await this.backupRepo.findByIdAndProjectId(id, projectId);
    if (!existing) {
      throw new UserFriendlyException('Backup not found or already deleted', 404);
    }

    const deleted = await this.backupRepo.deleteBackup(id, projectId);

    if (deleted && existing.fileUpload) {
      // Delete the actual file from storage
      deleteBackupPhysicalFile(existing.fileUpload);
    }

    return true;
  }

  async getBackupFile(id: number, projectId: number): Promise<{ fileName: string }> {
    const backup = await this.backupRepo.findByIdAndProjectId(id, projectId);

    if (!backup || !backup.fileUpload) {
      throw new UserFriendlyException('Backup file not found in database', 404);
    }

    return { fileName: backup.fileUpload };
  }
}

export default new BackupService();