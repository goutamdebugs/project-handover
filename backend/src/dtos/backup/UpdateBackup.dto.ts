import { AutoMap } from '@automapper/classes';

export class UpdateBackupDto {
  @AutoMap()
  description?: string;

  @AutoMap()
  backupType?: string;

  @AutoMap()
  fileUpload?: string;

  @AutoMap()
  storageLocationUrl?: string;
}