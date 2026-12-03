import sequelize from "../../config/database";
import { AuthService } from "../auth/auth.service";
import { PermissionService } from "../permission/permission.service";
import { PermissionRepo } from "../../repo/permission/permissionRepo";
import { UserRepo } from "../../repo/user/userRepo";
import { CreateUserDto } from "../../dtos/auth/CreateUser.dto";
import { PermissionItemDto } from "../../dtos/Role&Permissions/PermissionTree.dto";

export interface CreateUserWithPermissionsDto extends CreateUserDto {
  permissions?: PermissionItemDto[];
}

export class UserOnboardingService {
  constructor(
    private authService = new AuthService(),
    private permissionService = new PermissionService(),
    private permissionRepo = new PermissionRepo(),
    private userRepo = new UserRepo()
  ) {}

  public async registerUserWithPermissions(dto: CreateUserWithPermissionsDto) {
    const transaction = await sequelize.transaction();
    try {
      // 1. Create user (role set through dto.role)
      const newUser = await this.authService.register(dto, transaction);

      // 2. Fetch user's role + role permissions for filtering
      const createdUser = await this.userRepo.findByIdWithRole(newUser.id);
      let rolePermissionNames = new Set<string>();
      if (createdUser?.role) {
        const rolePerms = await this.permissionRepo.getRolePermissions(
          createdUser.role.name,
          transaction
        );
        rolePermissionNames = new Set(rolePerms.map((p) => p.permissionName));
      }

      // 3. Apply save policy + filter
      const incoming = dto.permissions ?? [];
      const overrides: any[] = [];
      for (const p of incoming) {
        const inRole = rolePermissionNames.has(p.permissionName);
        const isGranted = p.isGranted ?? true;
        if (inRole && isGranted) continue;
        if (!inRole && !isGranted) continue;
        overrides.push({
          roleName: null,
          userId: newUser.id,
          permissionName: p.permissionName,
          isGranted,
        });
      }

      // 4. Bulk insert (single query, no loop)
      if (overrides.length > 0) {
        await this.permissionRepo.bulkAssignUserPermissions(overrides, transaction);
      }

      await transaction.commit();
      return newUser;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
}