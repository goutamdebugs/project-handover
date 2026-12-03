import { Router } from "express";
import { asyncHandler } from "../middlewares/asynchandeler";
import { verifyToken } from "../middlewares/authMiddleware";
import { checkProjectAccess } from "../middlewares/projectAccess.middleware";
import { PendingTaskController } from "../controllers/project/PendingTaskController";

export class PendingTaskRouter {
  public router: Router;
  private controller: PendingTaskController;

  constructor() {
    this.router = Router({ mergeParams: true });
    this.controller = new PendingTaskController();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    
    this.router.post(
      "/",
      verifyToken,
      checkProjectAccess,
      asyncHandler(async (req, res) => {
        const projectId = Number(req.params.projectId);
        const response = await this.controller.createPendingTask(
          projectId,
          req.body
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
        const response = await this.controller.getPendingTasks(projectId);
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
        const response = await this.controller.getPendingTaskById(projectId, id);
        return res.json(response);
      })
    );

    this.router.patch(
      "/:id",
      verifyToken,
      checkProjectAccess,
      asyncHandler(async (req, res) => {
        const projectId = Number(req.params.projectId);
        const id = Number(req.params.id);
        const response = await this.controller.updatePendingTask(
          projectId,
          id,
          req.body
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
        const response = await this.controller.deletePendingTask(projectId, id);
        return res.json(response);
      })
    );
  }
}

export default PendingTaskRouter;