// import { Router } from "express";
// import { asyncHandler } from "../middlewares/asynchandeler";
// import { verifyToken } from "../middlewares/authMiddleware";
// import { FileUploadController } from "../controllers/project/FileUploadController";

// import { uploadArchitectureFiles } from "../middlewares/upload.middleware";
// import { uploadBackupFile } from "../middlewares/backupUpload.middleware";

// export class FileUploadRouter {
//   public router: Router;
//   private controller: FileUploadController;

//   constructor() {
//     this.router = Router();
//     this.controller = new FileUploadController();
//     this.initializeRoutes();
//   }

//   private initializeRoutes(): void {
    
//     // Architecture files upload route
//     this.router.post(
//       "/architecture",
//       verifyToken,
//       uploadArchitectureFiles,
//       asyncHandler(async (req, res) => {
//         const response = await this.controller.uploadArchitectureFiles(req as any);
//         return res.json(response);
//       })
//     );

//     // Backup file upload route
//     this.router.post(
//       "/backup",
//       verifyToken,
//       uploadBackupFile,
//       asyncHandler(async (req, res) => {
//         const response = await this.controller.uploadBackupFile(req as any);
//         return res.json(response);
//       })
//     );
//   }
// }

// export default FileUploadRouter;