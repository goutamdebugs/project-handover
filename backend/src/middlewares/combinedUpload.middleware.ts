import multer, { FileFilterCallback } from 'multer';
import { Request } from 'express';
import path from 'path';
import fs from 'fs';

export const UPLOAD_ROOT = path.join(process.cwd(), 'public', 'uploads');

export const ARCHITECTURE_DIR = path.join(UPLOAD_ROOT, 'architecture');
export const BACKUP_DIR = path.join(UPLOAD_ROOT, 'backups');
export const OTHERS_DIR = path.join(UPLOAD_ROOT, 'others');

export const ARCHITECTURE_URL_PREFIX = '/uploads/architecture';
export const BACKUP_URL_PREFIX = '/uploads/backups';
export const OTHERS_URL_PREFIX = '/uploads/others';

export const MAX_ARCHITECTURE_FILES = 10;
export const MAX_BACKUP_FILES = 5;
export const MAX_OTHERS_FILES = 10;

[ARCHITECTURE_DIR, BACKUP_DIR, OTHERS_DIR].forEach((dir) => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

const ARCHITECTURE_MIME = [
  'application/pdf',
  'text/markdown',
  'text/x-markdown',
  'text/csv',
  'application/csv',
  'application/vnd.ms-excel',
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/svg+xml',
  'image/webp',
];

const BACKUP_MIME = [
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

type UploadType = 'architecture' | 'backup' | 'others';

// Field name prefix tells us where the file belongs
const getTypeFromFieldname = (fieldname: string): UploadType | null => {
  if (fieldname.startsWith('archi')) return 'architecture';
  if (fieldname.startsWith('backup')) return 'backup';
  if (fieldname.startsWith('other')) return 'others';
  return null;
};

const getDestination = (fieldname: string): string | null => {
  const type = getTypeFromFieldname(fieldname);
  if (type === 'architecture') return ARCHITECTURE_DIR;
  if (type === 'backup') return BACKUP_DIR;
  if (type === 'others') return OTHERS_DIR;
  return null;
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dest = getDestination(file.fieldname);
    if (!dest) {
      return cb(new Error(`Unknown upload field: ${file.fieldname}`), '');
    }
    cb(null, dest);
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
  const type = getTypeFromFieldname(file.fieldname);
  if (!type) {
    return cb(new Error(`Unknown upload field: ${file.fieldname}`));
  }

  if (type === 'architecture') {
    if (ARCHITECTURE_MIME.includes(file.mimetype)) return cb(null, true);
    return cb(new Error(`Invalid architecture file type: ${file.mimetype}`));
  }

  if (type === 'backup') {
    if (
      BACKUP_MIME.includes(file.mimetype) ||
      file.originalname.match(/\.(zip|sql|tar|gz|bak)$/i)
    ) {
      return cb(null, true);
    }
    return cb(new Error(`Invalid backup file type: ${file.mimetype}`));
  }

  // others accept all types
  return cb(null, true);
};

const TOTAL_MAX_FILES =
  MAX_ARCHITECTURE_FILES + MAX_BACKUP_FILES + MAX_OTHERS_FILES;

// .any() accepts any fieldname - the fieldname is the clientId
export const uploadCombinedFiles = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024, files: TOTAL_MAX_FILES },
  fileFilter,
}).any();