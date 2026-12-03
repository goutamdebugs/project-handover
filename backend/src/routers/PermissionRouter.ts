import { Router, Request as ExRequest, Response as ExResponse } from "express";
import { asyncHandler } from "../middlewares/asynchandeler";
import { verifyToken } from "../middlewares/authMiddleware";
import { PermissionController } from "../controllers/permission/PermissionController";
import { UserFriendlyException } from "../dtos/common/UserFriendlyException";
import { permissionMiddleware } from "../middlewares/permissionMiddleware";

export class PermissionRouter {
  public router: Router;
  private controller: PermissionController;

  constructor() {
    this.router = Router();
    this.controller = new PermissionController();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    // GET /api/permissions/getAllPermssion
    this.router.get(
      "/getAllPermission",
      verifyToken,
      permissionMiddleware("Auth.Permission.View"),
      asyncHandler(async (req: ExRequest, res: ExResponse) => {
        const response = await this.controller.getAllPermission();
        return res.json(response);
      }),
    );

    // ---------- new ----------
    // GET /api/permissions/getUserPermissionMatrix/:userId
    this.router.get(
      "/getUserPermissionMatrix/:userId",
      verifyToken,
       permissionMiddleware("Auth.Permission.View"),
      asyncHandler(async (req: ExRequest, res: ExResponse) => {
        const userId = Number(req.params.userId);
        const response =
          await this.controller.getUserPermissionMatrix(userId);
        return res.json(response);
      }),
    );


    this.router.get(
      "/getAllPermissionForLogin",
      verifyToken,
      //  permissionMiddleware("Auth.Permission.View"),
      asyncHandler(async (req: ExRequest, res: ExResponse) => {
       
        const response = await this.controller.userPermissionForLogin(req);
        return res.json(response);
      }),
    );

    

    // GET /api/permissions/getRoleNameWithPermission/:RoleName/permissions
    this.router.get(
      "/getRoleNameWithPermission/:RoleName/permissions",
      verifyToken,
      asyncHandler(async (req: ExRequest, res: ExResponse) => {
        const roleName = req.params.RoleName;
        if (!roleName) {
          throw new UserFriendlyException("rolename not found", 400);
        }
        const response = await this.controller.getRoleWithPermission(roleName);
        return res.json(response);
      })
    );

        // GET /api/permissions/tree
    // this.router.get(
    //   "/tree",
    //   verifyToken,
    //   asyncHandler(async (req: ExRequest, res: ExResponse) => {
    //     const response = await this.controller.getPermissionTree();
    //     return res.json(response);
    //   })
    // );

    // GET /api/permissions/user-effective/:userId
    this.router.get(
      "/user-effective/:userId",
      verifyToken,
          permissionMiddleware("Auth.Permission.View"),
      asyncHandler(async (req: ExRequest, res: ExResponse) => {
        const userId = Number(req.params.userId);
        const response = await this.controller.getUserEffectivePermissions(userId);
        return res.json(response);
      })
    );
  }

  
}

export default PermissionRouter;