import { Transaction } from "sequelize";
import sequelize from "../../config/database";
import PermissionAssign from "../../db/models/auth/PermissionAssign";
import { PermissionAssignResponseDto } from "../../dtos/Role&Permissions/PermissionResponce.dto";
import { UserPermissionMatrixDto } from "../../dtos/Role&Permissions/UserPermissionMatrix.dto";
import { PermissionItemDto } from "../../dtos/Role&Permissions/PermissionTree.dto";
import { UserFriendlyException } from "../../dtos/common/UserFriendlyException";
import { mapper } from "../../mapper";
import { PermissionRepo } from "../../repo/permission/permissionRepo";
import { UserRepo } from "../../repo/user/userRepo";

export class PermissionService {
  constructor(
    private permissionRepo = new PermissionRepo(),
    private userRepo = new UserRepo()
  ) {}

  async getAllPermission(): Promise<PermissionAssignResponseDto[]> {
    const result = await this.permissionRepo.getOnlyPermission();
    return mapper.mapArray(result, PermissionAssign, PermissionAssignResponseDto);
  }

  async getUserPermissionMatrix(userId: number): Promise<UserPermissionMatrixDto[]> {
    return await this.permissionRepo.getUserPermissionMatrix(userId);
  }

  async getPermissionByRole(roleName: string): Promise<PermissionAssignResponseDto[]> {
    const permission = await this.permissionRepo.getPermissionsByRoleName(roleName);
    return mapper.mapArray(permission, PermissionAssign, PermissionAssignResponseDto);
  }

  async assignPermissionsToUser(
    userId: number,
    permissions: { permissionName: string; isGranted: boolean }[],
    transaction?: Transaction
  ) {
    if (!permissions || permissions.length === 0) return;
    const dataToInsert = permissions.map((p) => ({
      userId: userId,
      roleName: null,
      permissionName: p.permissionName,
      isGranted: p.isGranted,
    }));

    await this.permissionRepo.bulkAssignUserPermissions(dataToInsert, transaction);
  }

  // Returns all unique permissions 
  async getAllFlatPermissions(): Promise<PermissionItemDto[]> {
    const names = await this.permissionRepo.getAllUniquePermissionNames();
    return names.map((permissionName) => ({ permissionName, isGranted: false }));
  }

  // Returns every permission with its effective granted status for a user
  async getUserEffectivePermissions(userId: number): Promise<PermissionItemDto[]> {
    const user = await this.userRepo.findByIdWithRole(userId);
    if (!user) {
      throw new UserFriendlyException("User not found", 404);
    }

    const allPermissionNames = await this.permissionRepo.getAllUniquePermissionNames();

    let rolePerms: PermissionAssign[] = [];
    if (user.roleId && user.role) {
      rolePerms = await this.permissionRepo.getRolePermissions(user.role.name);
    }

    const userOverrides = await this.permissionRepo.getUserOverridePermissions(userId);

    const merged = new Map<string, boolean>();
    for (const rp of rolePerms) merged.set(rp.permissionName, rp.isGranted);
    for (const up of userOverrides) merged.set(up.permissionName, up.isGranted);

    return allPermissionNames.map((permissionName) => ({
      permissionName,
      isGranted: merged.get(permissionName) ?? false,
    }));
  }

  async userPermissionForLogin(userId:number){
     const permissionName = await this.permissionRepo.getEffectivePermissionNames(userId)
     return permissionName;
  }

  // Replace all overrides of a user (transaction-safe)
  async updateUserPermissions(
    userId: number,
    permissions: PermissionItemDto[]
  ): Promise<void> {
    const user = await this.userRepo.findByIdWithRole(userId);
    if (!user) {
      throw new UserFriendlyException("User not found", 404);
    }

    let rolePermissionNames = new Set<string>();
    // console.log("Fetched User Role:", user.role?.name);
    if (user.roleId && user.role) {
      const rolePerms = await this.permissionRepo.getRolePermissions(user.role.name);
      rolePermissionNames = new Set(rolePerms.map((p) => p.permissionName));
    }else{
      throw new UserFriendlyException("Role not find")
 }

    // console.log("Role Permissions (True only):", Array.from(rolePermissionNames));
   
    const overrides = this.filterOverrides(userId, permissions, rolePermissionNames);

    // console.log("Calculated Overrides to Save to DB:", overrides);

    const transaction = await sequelize.transaction();
    try {
      await this.permissionRepo.deleteUserOverrides(userId, transaction);
      if (overrides.length > 0) {
        await this.permissionRepo.bulkAssignUserPermissions(overrides, transaction);
      }
      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  // Clear all overrides of a user
  async clearUserPermissions(userId: number): Promise<void> {
    const user = await this.userRepo.findById(userId);
    if (!user) {
      throw new UserFriendlyException("User not found", 404);
    }
    await this.permissionRepo.deleteUserOverrides(userId);
  }

  // ---------- Helpers ----------

  // Save policy:
  //   role has + incoming true  -> skip (redundant, comes from role)
  //   role has + incoming false -> save as override false
  //   role missing + incoming true  -> save as override true (extra)
  //   role missing + incoming false -> skip
  private filterOverrides(
    userId: number,
    permissions: PermissionItemDto[],
    rolePermissionNames: Set<string>
  ): any[] {
    const result: any[] = [];
    for (const p of permissions) {
      const inRole = rolePermissionNames.has(p.permissionName);
      const isGranted = p.isGranted ?? true;

      if (inRole && isGranted) continue;
      if (!inRole && !isGranted) continue;

      result.push({
        roleName: null,
        userId,
        permissionName: p.permissionName,
        isGranted,
      });
    }
    return result;
  }
}