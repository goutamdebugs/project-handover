import { Router, Request as ExRequest, Response as ExResponse } from "express";
import { asyncHandler } from "../middlewares/asynchandeler";
import { verifyToken } from "../middlewares/authMiddleware";
import { checkProjectAccess } from "../middlewares/projectAccess.middleware";
import { HandoverChecklistController } from "../controllers/handover/HandoverChecklistController";

export class HandoverChecklistRouter {
  public router: Router;
  private controller: HandoverChecklistController;

  constructor() {
    this.router = Router({ mergeParams: true });
    this.controller = new HandoverChecklistController();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {

    this.router.post(
      '/generate',
      verifyToken,
      checkProjectAccess,
      asyncHandler(async (req: ExRequest, res: ExResponse) => {
        const projectId = Number(req.params.projectId);
        const response = await this.controller.generateChecklist(projectId);
        return res.status(201).json(response);
      })
    );
    this.router.post(
      "/bulk",
      verifyToken,
      checkProjectAccess,
      asyncHandler(async (req: ExRequest, res: ExResponse) => {
        const projectId = Number(req.params.projectId);
        const response = await this.controller.createChecklists(
          projectId,
          req.body
        );
        return res.status(201).json(response);
      })
    );

    this.router.get(
      "/",
      verifyToken,
      checkProjectAccess,
      asyncHandler(async (req: ExRequest, res: ExResponse) => {
        const projectId = Number(req.params.projectId);
        const response = await this.controller.getChecklistsByProject(
          projectId
        );
        return res.json(response);
      })
    );

    this.router.put(
      "/:id",
      verifyToken,
      checkProjectAccess,
      asyncHandler(async (req: ExRequest, res: ExResponse) => {
        const projectId = Number(req.params.projectId);
        const id = Number(req.params.id);
        const response = await this.controller.updateChecklist(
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
      asyncHandler(async (req: ExRequest, res: ExResponse) => {
        const projectId = Number(req.params.projectId);
        const id = Number(req.params.id);
        const response = await this.controller.deleteChecklist(projectId, id);
        return res.json(response);
      })
    );
  }
}

export default HandoverChecklistRouter;