import { Request, Response, NextFunction } from "express";
import { UserFriendlyException } from "../dtos/common/UserFriendlyException";
import { PermissionRepo } from "../repo/permission/permissionRepo";

const permissionRepo = new PermissionRepo();

export const permissionMiddleware = (...requiredPermissions: string[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user || !req.user.id) {
        throw new UserFriendlyException("Unauthorized: User context is missing", 401);
      }

      const userId = req.user.id;
      const userPermissions = await permissionRepo.getEffectivePermissionNames(userId);
      (req.user as any).permissions = userPermissions;

      // Debug log
      console.log(`[Permission Check] User ID: ${userId}`);
      console.log(`[Permission Check] Required:`, requiredPermissions);
      console.log(`[Permission Check] User has:`, userPermissions);
      console.log(`[Permission Check] Route: ${req.method} ${req.originalUrl}`);

      // Early return if no specific permissions required
      if (requiredPermissions.length === 0) {
        return next();
      }

      // Find missing permissions
      const permissionSet = new Set(userPermissions);
      const missingPermissions = requiredPermissions.filter(
        (p) => !permissionSet.has(p)
      );

      if (missingPermissions.length > 0) {
        console.log(` Missing:`, missingPermissions);
        throw new UserFriendlyException(
          `Forbidden: Missing permission(s): ${missingPermissions.join(", ")}`,
          403
        );
      }

      console.log(`Access granted`);
      next();
    } catch (error) {
      next(error);
    }
  };
};