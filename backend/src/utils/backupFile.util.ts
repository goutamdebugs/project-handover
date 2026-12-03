import fs from 'fs';
import path from 'path';
import { BACKUP_UPLOAD_DIR } from '../middlewares/backupUpload.middleware';

export function deleteBackupPhysicalFile(filename?: string | null): void {
  if (!filename) return;

  const absolutePath = path.join(BACKUP_UPLOAD_DIR, filename);

  fs.promises
    .unlink(absolutePath)
    .catch((err) => {
      if (err && err.code !== 'ENOENT') {
        // eslint-disable-next-line no-console
        console.error(`Failed to delete backup file ${absolutePath}:`, err);
      }
    });
}