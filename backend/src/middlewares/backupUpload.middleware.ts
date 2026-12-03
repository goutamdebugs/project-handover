import multer, { FileFilterCallback } from 'multer';
import { Request } from 'express';
import path from 'path';
import fs from 'fs';

const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/zip',
  'application/x-zip-compressed',
  'application/sql',
  'application/octet-stream',
  'text/csv',
  'text/plain',
  'image/png',
  'image/jpeg',
  'image/jpg',
];

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB (Adjust as needed)

export const BACKUP_UPLOAD_DIR = path.join(
  process.cwd(),
  'public',
  'uploads',
  'backups'
);

export const BACKUP_UPLOAD_URL_PREFIX = '/uploads/backups';

if (!fs.existsSync(BACKUP_UPLOAD_DIR)) {
  fs.mkdirSync(BACKUP_UPLOAD_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, BACKUP_UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, uniqueName + path.extname(file.originalname));
  },
});

const fileFilter = (
  req: Request,
  file: Express.Multer.File,
  cb: FileFilterCallback
) => {
  if (
    ALLOWED_MIME_TYPES.includes(file.mimetype) ||
    file.originalname.match(/\.(zip|sql|tar|gz|bak)$/i)
  ) {
    cb(null, true);
  } else {
    cb(
      new Error(
        `Invalid file type: ${file.mimetype}. Allowed: ZIP, SQL, BAK, PDF, CSV, Images`
      )
    );
  }
};

// Using .single() because we only have one field 'fileUpload'
export const uploadBackupFile = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter,
}).single('fileUpload');