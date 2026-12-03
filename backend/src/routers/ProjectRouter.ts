import { Router } from "express";
import { asyncHandler } from "../middlewares/asynchandeler";
import { verifyToken } from "../middlewares/authMiddleware";
import { permissionMiddleware } from "../middlewares/permissionMiddleware";
import { ProjectController } from "../controllers/project/ProjectController";
import { Request, Response } from "express";

export class ProjectRouter {
  public router: Router;
  private controller: ProjectController;

  constructor() {
    this.router = Router();
    this.controller = new ProjectController();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.router.post(
      "/",
      verifyToken,
      permissionMiddleware("Project.Core.Create"),
      asyncHandler(async (req, res) => {
        const response = await this.controller.createProject(req.body, req);
        return res.json(response);
      })
    );

    this.router.get(
      "/",
      verifyToken,
      permissionMiddleware("Project.Core.View"),
      asyncHandler(async (req, res) => {
        const response = await this.controller.getAllProjects();
        return res.json(response);
      })
    );

    this.router.get(
      "/paginated",
      verifyToken,
      permissionMiddleware("Project.Core.View"),
      asyncHandler(async (req, res) => {
        const response = await this.controller.getAllProjectsPaginated(
          req.query.page ? Number(req.query.page) : undefined,
          req.query.limit ? Number(req.query.limit) : undefined,
          req.query.search as string | undefined,
          req.query.sortBy as string | undefined,
          req.query.sortOrder as "ASC" | "DESC" | undefined,
          req.query.status as string | undefined
        );
        return res.json(response);
      })
    );

    this.router.get(
      "/status",
      verifyToken,
      permissionMiddleware("Project.Core.View"),
      asyncHandler(async (req, res) => {
        const response = await this.controller.getProjectsByStatus(
          req.query.status as string
        );
        return res.json(response);
      })
    );

    this.router.get(
      "/owner/:ownerId",
      verifyToken,
      permissionMiddleware("Project.Core.View"),
      asyncHandler(async (req, res) => {
        const response = await this.controller.getProjectsByOwner(
          Number(req.params.ownerId)
        );
        return res.json(response);
      })
    );

    this.router.get(
      "/:id",
      verifyToken,
      permissionMiddleware("Project.Core.View"),
      asyncHandler(async (req, res) => {
        const id = Number(req.params.id);
        if (isNaN(id)) {
          return res.status(400).json({
            success: false,
            message: "Invalid project id",
          });
        }
        const response = await this.controller.getProjectById(id);
        return res.json(response);
      })
    );

    this.router.put(
      "/:id",
      verifyToken,
      permissionMiddleware("Project.Core.Update"),
      asyncHandler(async (req, res) => {
        const id = Number(req.params.id);
        if (isNaN(id)) {
          return res.status(400).json({
            success: false,
            message: "Invalid project id",
          });
        }
        const response = await this.controller.updateProject(id, req.body);
        return res.json(response);
      })
    );

    this.router.delete(
      "/:id",
      verifyToken,
      permissionMiddleware("Project.Core.Delete"),
      asyncHandler(async (req, res) => {
        const id = Number(req.params.id);
        if (isNaN(id)) {
          return res.status(400).json({
            success: false,
            message: "Invalid project id",
          });
        }
        const response = await this.controller.deleteProject(id);
        return res.json(response);
      })
    );

    this.router.get(
      "/:projectId/full-details",
      verifyToken,
      permissionMiddleware("Project.Core.View"),
      asyncHandler(async (req, res) => {
        const projectId = Number(req.params.projectId);

        const response = await this.controller.getProjectFullDetails(projectId);
        return res.json(response);
      })
    );
  }
}