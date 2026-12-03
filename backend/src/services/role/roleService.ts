import { CreateRoleWithPermissionsDto } from "../../dtos/Role&Permissions/CreateRole.dto";
import { RoleRepo } from "../../repo/role/roleRepo";
import { PermissionRepo } from "../../repo/permission/permissionRepo";
import { UserFriendlyException } from "../../dtos/common/UserFriendlyException";
import sequelize from "../../config/database";
import {RoleWithPermissionsResponseDto } from "../../dtos/Role&Permissions/RoleResponce.dto";
import { mapper } from "../../mapper";
import Role from "../../db/models/auth/Role";
import { RoleResponseDto } from "../../dtos/auth/UserResponse.dto";

export class RoleService {
  private roleRepo: RoleRepo;
  private permissionRepo: PermissionRepo;

  constructor() {
    this.roleRepo = new RoleRepo();
    this.permissionRepo = new PermissionRepo();
  }

async getAllRoles():Promise<RoleResponseDto[]>{
  const allRoles =  await this.roleRepo.findAll()
  return mapper.mapArray(allRoles,Role,RoleResponseDto)
}

  async createRoleWithPermissions(data: CreateRoleWithPermissionsDto) {
    const transaction = await sequelize.transaction();
    try {
      const newRole = await this.roleRepo.create(
        { name: data.name, description: data.description },
        transaction
      );

      if (data.permissions && data.permissions.length > 0) {
        const permissionDataToInsert = data.permissions.map((permName) => ({
          roleName: newRole.name,
          permissionName: permName,
          isGranted: true,
          userId: null,
        }));
        await this.permissionRepo.bulkAssignRolePermissions(
          permissionDataToInsert,
          transaction
        );
      }

      await transaction.commit();
      return newRole;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  // Replace all permissions of a role with new list (transaction-safe)
  async updateRolePermissions(roleName: string, permissions: string[]): Promise<void> {
    const role = await this.roleRepo.findByName(roleName);
    if (!role) {
      throw new UserFriendlyException("Role not found", 404);
    }

    const transaction = await sequelize.transaction();
    try {
      await this.permissionRepo.deleteRolePermissions(roleName, transaction);

      if (permissions.length > 0) {
        const data = permissions.map((p) => ({
          roleName,
          permissionName: p,
          isGranted: true,
          userId: null,
        }));
        await this.permissionRepo.bulkAssignRolePermissions(data, transaction);
      }

      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  // Remove a single permission from role
  async deleteRolePermission(roleName: string, permissionName: string): Promise<void> {
    const role = await this.roleRepo.findByName(roleName);
    if (!role) {
      throw new UserFriendlyException("Role not found", 404);
    }

    const count = await this.permissionRepo.deleteOneRolePermission(roleName, permissionName);
    if (count === 0) {
      throw new UserFriendlyException("Role permission not found", 404);
    }
  }
   async getAllRolesWithPermissions(): Promise<RoleWithPermissionsResponseDto[]> {
    const roles = await this.roleRepo.getAllRolesWithPermissions();

    return roles.map((role) => ({
      id: role.id,
      name: role.name,
      description: role.description,
      permissions: (role.permissions ?? []).map((p) => ({
        permissionName: p.permissionName,
        isGranted: p.isGranted,
      })),
    }));
  }
}