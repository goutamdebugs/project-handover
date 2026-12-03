import { Router } from "express";
import { asyncHandler } from "../middlewares/asynchandeler";
import { verifyToken } from "../middlewares/authMiddleware";
import { checkProjectAccess } from "../middlewares/projectAccess.middleware";
import { RepositoryController } from "../controllers/project/RepositoryController";

export class RepositoryRouter {
  public router: Router;
  private controller: RepositoryController;

  constructor() {
    this.router = Router({ mergeParams: true });
    this.controller = new RepositoryController();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    // 1. Create Repository
    this.router.post(
      "/",
      verifyToken,
      checkProjectAccess,
      asyncHandler(async (req, res) => {
        const projectId = Number(req.params.projectId);
        const response = await this.controller.createRepository(
          projectId,
          req.body
        );
        return res.status(201).json(response);
      })
    );

    // 2. Get Repository
    this.router.get(
      "/",
      verifyToken,
      checkProjectAccess,
      asyncHandler(async (req, res) => {
        const projectId = Number(req.params.projectId);
        const response = await this.controller.getRepository(projectId);
        return res.json(response);
      })
    );

    // 3. Update Repository
    this.router.patch(
      "/",
      verifyToken,
      checkProjectAccess,
      asyncHandler(async (req, res) => {
        const projectId = Number(req.params.projectId);
        const response = await this.controller.updateRepository(
          projectId,
          req.body
        );
        return res.json(response);
      })
    );

    // 4. Soft Delete Repository
    this.router.delete(
      "/",
      verifyToken,
      checkProjectAccess,
      asyncHandler(async (req, res) => {
        const projectId = Number(req.params.projectId);
        const response = await this.controller.deleteRepository(projectId);
        return res.json(response);
      })
    );

    // 5. Restore Soft-deleted Repository
    this.router.patch(
      "/restore",
      verifyToken,
      checkProjectAccess,
      asyncHandler(async (req, res) => {
        const projectId = Number(req.params.projectId);
        const response = await this.controller.restoreRepository(projectId);
        return res.json(response);
      })
    );
  }
}