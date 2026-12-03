import { AutoMap } from '@automapper/classes';

export class CreateBackupDto {

    @AutoMap()
  clientId?: string;

  @AutoMap()
  description?: string;

  @AutoMap()
  backupType!: string;

  @AutoMap()
  fileUpload?: string;

  @AutoMap()
  storageLocationUrl?: string;
}