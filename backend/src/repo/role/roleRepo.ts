import { WhereOptions } from "sequelize";
import Role from "../../db/models/auth/Role";
import PermissionAssign from "../../db/models/auth/PermissionAssign";
import User from "../../db/models/auth/User";
import { BaseRepo } from "../baseRepo";
import { UserFriendlyException } from "../../dtos/common/UserFriendlyException";

export class RoleRepo extends BaseRepo<Role> {
  constructor() {
    super(Role);
  }

  async findByName(name: string): Promise<Role | null> {
    return await this.model.findOne({ 
      where: { name } as WhereOptions<Role> 
    });
  }

  async getAllRoles(): Promise<Role[]> {
    return await this.model.findAll({
      order: [["id", "ASC"]],
    });
  }

  async deleteRole(id: number): Promise<boolean> {
    const role = await this.model.findByPk(id, {
      include: [{ model: User, as: "users" }] 
    });

    if (!role) {
      throw new UserFriendlyException("Role not found", 404);
    }
    const deleted = await this.model.destroy({ 
      where: { id } as WhereOptions<Role> 
    });
    return deleted > 0;
  }
  
  async getRoleWithPermissions(roleId: number): Promise<Role | null> {
    return await this.model.findByPk(roleId, {
      include: [
        {
          model: PermissionAssign,
          as: "permissions",
        }
      ]
    });
  }

    async getAllRolesWithPermissions(): Promise<Role[]> {
    return await this.model.findAll({
      order: [["id", "ASC"]],
      include: [
        {
          model: PermissionAssign,
          as: "permissions",
          required: false,
          where: { userId: null },
        },
      ],
    });
  }
}