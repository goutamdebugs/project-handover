import { Router } from "express";
import { asyncHandler } from "../middlewares/asynchandeler";
import { verifyToken } from "../middlewares/authMiddleware";
import { RoleController } from "../controllers/role/roleController";
import { permissionMiddleware } from "../middlewares/permissionMiddleware";

export class RoleRouter {
  public router: Router;
  private controller: RoleController;

  constructor() {
    this.router = Router();
    this.controller = new RoleController();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
     
    this.router.get(
      "/getAllRole",
      verifyToken,
      permissionMiddleware("Auth.Role.View"),
      asyncHandler(async (req, res) => {
        const response = await this.controller.getAllRoles();
        return res.json(response);
      })
    );

       // GET /api/role/getAllRoleWithPermissions
    this.router.get(
      "/getAllRoleWithPermissions",
      verifyToken,
      asyncHandler(async (req, res) => {
        const response = await this.controller.getAllRolesWithPermissions();
        return res.json(response);
      })
    );
    this.router.post(
      "/create",
      verifyToken,
      asyncHandler(async (req, res) => {
        const response = await this.controller.createRole(req.body);
        return res.json(response);
      })
    );
    // PUT /api/role/:roleName/permissions
    this.router.put(
      "/:roleName/permissions",
      verifyToken,
      asyncHandler(async (req, res) => {
        const roleName = req.params.roleName as string;
        if (!roleName) {
          throw new Error("Role name is required");
        }
        const response = await this.controller.updateRolePermissions(
          roleName,
          req.body
        );
        return res.json(response);
      })
    );

    // DELETE /api/role/:roleName/permissions/:permissionName
    this.router.delete(
      "/:roleName/permissions/:permissionName",
      verifyToken,
      asyncHandler(async (req, res) => {
        const roleName = req.params.roleName as string;
        const permissionName = req.params.permissionName as string;
        if (!roleName || !permissionName) {
          throw new Error("Role name & permissionNameis required");
        }
        const response = await this.controller.deleteRolePermission(
          roleName,
          permissionName
        );
        return res.json(response);
      })
    );


  }
}