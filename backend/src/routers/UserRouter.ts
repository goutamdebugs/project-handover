import { Router } from "express";
import { UserController } from "../controllers/user/UserController";
import { asyncHandler } from "../middlewares/asynchandeler";
import { verifyToken } from "../middlewares/authMiddleware";
import { permissionMiddleware } from "../middlewares/permissionMiddleware";

export class UserRouter {
  public router: Router;
  private controller: UserController;

  constructor() {
    this.router = Router();
    this.controller = new UserController();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.router.get(
      "/allUserPaginate",
      // verifyToken,
      // permissionMiddleware("Auth.User.View"),
      asyncHandler(async (req, res) => {
        const response = await this.controller.getAllUsers(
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
      "/managers",
      verifyToken,
      permissionMiddleware("Auth.User.View"),
      asyncHandler(async (req, res) => {
        const response = await this.controller.getManagers();
        return res.json(response);
      })
    );

    this.router.get(
      "/users",
      // verifyToken,
      // permissionMiddleware("Auth.User.View"),
      asyncHandler(async (req, res) => {
        const response = await this.controller.getUserNoPagi();
        return res.json(response);
      })
    );

    // PUT /api/users/:userId/permissions
    this.router.put(
      "/:userId/permissions",
      verifyToken,
      permissionMiddleware("Auth.Permission.Assign"),
      asyncHandler(async (req, res) => {
        const userId = Number(req.params.userId);
        const response = await this.controller.updateUserPermissions(
          userId,
          req.body
        );
        return res.json(response);
      })
    );

    // DELETE /api/users/:userId/permissions
    this.router.delete(
      "/:userId/permissions",
      verifyToken,
      permissionMiddleware("Auth.Permission.Assign"),
      asyncHandler(async (req, res) => {
        const userId = Number(req.params.userId);
        const response = await this.controller.clearUserPermissions(userId);
        return res.json(response);
      })
    );
  }
}