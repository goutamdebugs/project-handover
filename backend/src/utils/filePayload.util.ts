import fs from 'fs';
import path from 'path';
import { UPLOAD_DIR } from '../middlewares/upload.middleware'; 

export const buildArchitectureFilePayload = (file?: Express.Multer.File) => {
  if (!file) return null;

  return {
    architectureFile: file.filename, 
  };
};

export const generateDownloadFileName = (architectureName: string, physicalFileName: string) => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const formattedDate = `${year}-${month}-${day}`;
  
  const extension = path.extname(physicalFileName);
  
  const cleanName = architectureName.replace(/\s+/g, '_').toLowerCase();
  const v = "architecture"
  return `${cleanName}_${v}_${formattedDate}${extension}`;
 
};

export const deletePhysicalFile = (filename: string) => {
  if (!filename) return;
  const filePath = path.join(UPLOAD_DIR, filename);
  if (fs.existsSync(filePath)) {
    try {
      fs.unlinkSync(filePath);
    } catch (error) {
      console.error(`Failed to delete file: ${filePath}`, error);
    }
  }
};