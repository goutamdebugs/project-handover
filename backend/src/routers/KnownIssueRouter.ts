import { Router } from "express";
import { asyncHandler } from "../middlewares/asynchandeler";
import { verifyToken } from "../middlewares/authMiddleware";
import { checkProjectAccess } from "../middlewares/projectAccess.middleware";
import { KnownIssueController } from "../controllers/project/KnownIssueController";

export class KnownIssueRouter {
  public router: Router;
  private controller: KnownIssueController;

  constructor() {
    // mergeParams: true -> parent router theke :projectId access korte parbe
    this.router = Router({ mergeParams: true });
    this.controller = new KnownIssueController();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    // 1. Create Known Issue
    this.router.post(
      "/",
      verifyToken,
      checkProjectAccess,
      asyncHandler(async (req, res) => {
        const projectId = Number(req.params.projectId);
        const response = await this.controller.createKnownIssue(
          projectId,
          req.body
        );
        return res.json(response);
      })
    );

    // 2. List Known Issues for a project
    this.router.get(
      "/",
      verifyToken,
      checkProjectAccess,
      asyncHandler(async (req, res) => {
        const projectId = Number(req.params.projectId);
        const response = await this.controller.getKnownIssues(projectId);
        return res.json(response);
      })
    );

    // 3. Get single Known Issue by id
    this.router.get(
      "/:id",
      verifyToken,
      checkProjectAccess,
      asyncHandler(async (req, res) => {
        const projectId = Number(req.params.projectId);
        const id = Number(req.params.id);
        const response = await this.controller.getKnownIssueById(
          projectId,
          id
        );
        return res.json(response);
      })
    );

    // 4. Update Known Issue
    this.router.patch(
      "/:id",
      verifyToken,
      checkProjectAccess,
      asyncHandler(async (req, res) => {
        const projectId = Number(req.params.projectId);
        const id = Number(req.params.id);
        const response = await this.controller.updateKnownIssue(
          projectId,
          id,
          req.body
        );
        return res.json(response);
      })
    );

    // 5. Soft Delete Known Issue
    this.router.delete(
      "/:id",
      verifyToken,
      checkProjectAccess,
      asyncHandler(async (req, res) => {
        const projectId = Number(req.params.projectId);
        const id = Number(req.params.id);
        const response = await this.controller.deleteKnownIssue(projectId, id);
        return res.json(response);
      })
    );
  }
}

export default KnownIssueRouter;