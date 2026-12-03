import { Router, Request as ExRequest, Response as ExResponse } from "express";
import { asyncHandler } from "../middlewares/asynchandeler";
import { verifyToken } from "../middlewares/authMiddleware";
import { checkProjectAccess } from "../middlewares/projectAccess.middleware";
import { uploadArchitectureFiles } from "../middlewares/upload.middleware";
import { ArchitectureController } from "../controllers/project/ArchitectureController";

export class ArchitectureRouter {
  public router: Router;
  private controller: ArchitectureController;

  constructor() {
    this.router = Router({ mergeParams: true });
    this.controller = new ArchitectureController();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    
    this.router.post(
      "/",
      verifyToken,
      checkProjectAccess,
      uploadArchitectureFiles,
      asyncHandler(async (req, res) => {
        const projectId = Number(req.params.projectId);
        
        const response = await this.controller.createArchitecture(
          projectId,
          req.body.architectureName,
          req.file as Express.Multer.File,
          req as ExRequest
        );
        return res.status(201).json(response);
      })
    );
    
    this.router.get(
      "/",
      verifyToken,
      checkProjectAccess,
      asyncHandler(async (req, res) => {
        const projectId = Number(req.params.projectId);
        const response = await this.controller.getArchitectures(projectId);
        return res.json(response);
      })
    );

    this.router.patch(
      "/:id",
      verifyToken,
      checkProjectAccess,
      uploadArchitectureFiles,
      asyncHandler(async (req, res) => {
        const projectId = Number(req.params.projectId);
        const id = Number(req.params.id);
        
        const response = await this.controller.updateArchitecture(
          projectId,
          id,
          req as ExRequest,
          req.body.architectureName,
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
        const response = await this.controller.deleteArchitecture(projectId, id);
        return res.json(response);
      })
    );

    this.router.patch(
      "/:id/restore",
      verifyToken,
      checkProjectAccess,
      asyncHandler(async (req, res) => {
        const projectId = Number(req.params.projectId);
        const id = Number(req.params.id);
        const response = await this.controller.restoreArchitecture(projectId, id);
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
        
        await this.controller.downloadFile(
          projectId,
          id,
          req as ExRequest 
        );
      })
    );
  }
}

export default ArchitectureRouter;