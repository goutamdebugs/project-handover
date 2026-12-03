import { AutoMap } from '@automapper/classes';

export class BackupResponseDto {
  @AutoMap()
  id!: number;

  @AutoMap()
  projectId!: number;

  @AutoMap()
  description?: string;

  @AutoMap()
  backupType!: string;

  @AutoMap()
  fileUpload?: string;

  @AutoMap()
  storageLocationUrl?: string;

  @AutoMap()
  createdAt!: Date;

  @AutoMap()
  updatedAt!: Date;
}