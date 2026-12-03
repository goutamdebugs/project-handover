import { Router, Request as ExRequest } from "express";
import { asyncHandler } from "../middlewares/asynchandeler";
import { verifyToken } from "../middlewares/authMiddleware";
import { uploadCombinedFiles } from "../middlewares/combinedUpload.middleware";
import { ProjectOnboardingController } from "../controllers/project/ProjectOnboardingController";
import { permissionMiddleware } from "../middlewares/permissionMiddleware";

export class ProjectOnboardingRouter {
  public router: Router;
  private controller: ProjectOnboardingController;

  constructor() {
    this.router = Router({ mergeParams: true });
    this.controller = new ProjectOnboardingController();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.router.post(
      "/onboard",
      verifyToken,
      permissionMiddleware("Auth.User.Create"),
      uploadCombinedFiles,
      asyncHandler(async (req, res) => {
        // req.body.payloadData backend e text/string hisebe asbe
        const response = await this.controller.onboardProject(
          req as ExRequest,
          req.body.payloadData
        );
        
        return res.status(201).json(response);
      })
    );
  }
}

export default ProjectOnboardingRouter;