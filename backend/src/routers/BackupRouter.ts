import { Router } from "express";
import { asyncHandler } from "../middlewares/asynchandeler";
import { verifyToken } from "../middlewares/authMiddleware";
import { checkProjectAccess } from "../middlewares/projectAccess.middleware";
import { BackupController } from "../controllers/project/BackupController";
import { uploadBackupFile } from "../middlewares/backupUpload.middleware";

export class BackupRouter {
  public router: Router;
  private controller: BackupController;

  constructor() {
    this.router = Router({ mergeParams: true });
    this.controller = new BackupController();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    
    this.router.post(
      "/",
      verifyToken,
      checkProjectAccess,
      uploadBackupFile,
      asyncHandler(async (req, res) => {
        const projectId = Number(req.params.projectId);
        
        const response = await this.controller.createBackup(
          projectId,
          req.body.backupType,
          req.body.description,
          req.body.storageLocationUrl,
          req.file as Express.Multer.File
        );
        return res.json(response);
      })
    );

    this.router.get(
      "/",
      verifyToken,
      checkProjectAccess,
      asyncHandler(async (req, res) => {
        const projectId = Number(req.params.projectId);
        const response = await this.controller.getBackups(projectId);
        return res.json(response);
      })
    );

    this.router.get(
      "/:id",
      verifyToken,
      checkProjectAccess,
      asyncHandler(async (req, res) => {
        const projectId = Number(req.params.projectId);
        const id = Number(req.params.id);
        const response = await this.controller.getBackupById(projectId, id);
        return res.json(response);
      })
    );

    this.router.patch(
      "/:id",
      verifyToken,
      checkProjectAccess,
      uploadBackupFile,
      asyncHandler(async (req, res) => {
        const projectId = Number(req.params.projectId);
        const id = Number(req.params.id);
        
        const response = await this.controller.updateBackup(
          projectId,
          id,
          req.body.backupType,
          req.body.description,
          req.body.storageLocationUrl,
          req.file as Express.Multer.File
        );
        return res.json(response);
      })
    );

    this.router.delete(
      "/:id",
      verifyToken,
      checkProjectAccess,
      asyncHandler(async (req, res) => {
        const projectId = Number(req.params.projectId);
        const id = Number(req.params.id);
        const response = await this.controller.deleteBackup(projectId, id);
        return res.json(response);
      })
    );

    this.router.get(
      "/:id/download",
      verifyToken,
      checkProjectAccess,
      asyncHandler(async (req, res) => {
        const projectId = Number(req.params.projectId);
        const id = Number(req.params.id);
        await this.controller.downloadFile(projectId, id, req as any);
    
      })
    );
  }
  
}

export default BackupRouter;