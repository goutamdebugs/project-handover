import { QueryTypes, Transaction } from "sequelize";
import User from "../../db/models/auth/User";
import Role from "../../db/models/auth/Role";
import PermissionAssign from "../../db/models/auth/PermissionAssign";
import { BaseRepo } from "../baseRepo";

export interface IUserPermissionMatrixRow {
  Id: number | null;
  RoleName: string | null;
  PermissionName: string;
  EmployeeCode: number | null;
  IsGranted: boolean;
  createdAt: Date | null;
  updatedAt: Date | null;
}

// used for permission check only provide true permission role will be override
export class PermissionRepo extends BaseRepo<PermissionAssign> {
  constructor() {
    super(PermissionAssign);
  }

  // Returns effective granted permission names for a user in ONE query.
// Role permissions act as base, user-specific overrides win.
async getEffectivePermissionNames(userId: number): Promise<string[]> {
  const sequelize = PermissionAssign.sequelize!;

  const rows = (await sequelize.query(
    `
    SELECT ap."permissionName"
    FROM (
      SELECT DISTINCT "permissionName"
      FROM "permissionsAssign"
    ) ap
    LEFT JOIN users u
      ON u.id = :userId
    LEFT JOIN roles r
      ON r.id = u."roleId"
    LEFT JOIN "permissionsAssign" rp
      ON rp."permissionName" = ap."permissionName"
      AND rp."roleName" = r.name
      AND rp."userId" IS NULL
    LEFT JOIN "permissionsAssign" up
      ON up."permissionName" = ap."permissionName"
      AND up."userId" = :userId
      AND up."roleName" IS NULL
    WHERE COALESCE(up."isGranted", rp."isGranted", false) = true
    ORDER BY ap."permissionName"
    `,
    {
      replacements: { userId },
      type: QueryTypes.SELECT,
    }
  )) as Array<{ permissionName: string }>;

  return rows.map((r) => r.permissionName);
}

  // ---------- full permission for apis ----------
  async getUserPermissionsForFrontend(userId: number): Promise<string[]> {
    const user = await User.findByPk(userId, {
      include: [
        {
          model: Role,
          as: "role",
          include: [
            {
              model: PermissionAssign,
              as: "permissions",
              where: { isGranted: true },
              required: false,
            },
          ],
        },
      ],
    });

    if (!user || !user.role || !user.role.permissions) {
      return [];
    }
    return user.role.permissions.map((p) => p.permissionName);
  }

  // ---------- new ----------  it provide true and false permission
  async getUserPermissionMatrix(
    userId: number,
  ): Promise<IUserPermissionMatrixRow[]> {
    const sequelize = PermissionAssign.sequelize!;

    const vvv = (await sequelize.query(
      `
      SELECT
        COALESCE(up.id, rp.id)                               AS "Id",
        COALESCE(up."roleName", rp."roleName")               AS "RoleName",
        ap."permissionName"                                  AS "PermissionName",
        COALESCE(up."userId", rp."userId")                   AS "EmployeeCode",
        COALESCE(up."isGranted", rp."isGranted", false)      AS "IsGranted",
        COALESCE(up."createdAt", rp."createdAt")             AS "createdAt",
        COALESCE(up."updatedAt", rp."updatedAt")             AS "updatedAt"
      FROM (
        SELECT DISTINCT "permissionName"
        FROM "permissionsAssign"
      ) ap
      LEFT JOIN users u
        ON u.id = :userId
      LEFT JOIN roles r
        ON r.id = u."roleId"
      LEFT JOIN "permissionsAssign" rp
        ON rp."permissionName" = ap."permissionName"
        AND rp."roleName" = r.name
        AND rp."userId" IS NULL
      LEFT JOIN "permissionsAssign" up
        ON up."permissionName" = ap."permissionName"
        AND up."userId" = :userId
        AND up."roleName" IS NULL
      ORDER BY ap."permissionName"
      `,
      {
        replacements: { userId },
        type: QueryTypes.SELECT,
      },
    )) as IUserPermissionMatrixRow[]; 
    console.log(vvv)
    return vvv;
  }

  // get only permission
  async getOnlyPermission(){
    const permissionName = await PermissionAssign.findAll({
      attributes:["permissionName"],
      group:["permissionName"],
      order:[["permissionName","ASC"]]
    })
    return permissionName;
  }

  // Fetch permissions assigned to a specific role by role name
  async getPermissionsByRoleName(roleName: string){
    return await this.model.findAll({
      where:{roleName} as any,
      attributes:["permissionName","isGranted"]
    })
  }
// for create extra user permissions ---
  async bulkAssignUserPermissions(
    dataToInsert: any[],
    transaction?: Transaction
  ) {
    return await PermissionAssign.bulkCreate(dataToInsert, {
      updateOnDuplicate: ["isGranted", "updatedAt"], 
      conflictAttributes: ["userId", "permissionName"],
      transaction
    });
  }


    // ---------- New methods ----------

  // Returns flat unique permission names
  async getAllUniquePermissionNames(): Promise<string[]> {
    const rows = await this.model.findAll({
      attributes: ["permissionName"],
      group: ["permissionName"],
      order: [["permissionName", "ASC"]],
      raw: true,
    });
    return rows.map((r: any) => r.permissionName);
  }

  // Permissions belonging to a role (roleName set, userId null)
  async getRolePermissions(
    roleName: string,
    transaction?: Transaction
  ): Promise<PermissionAssign[]> {
    return await this.model.findAll({
      where: { roleName, userId: null } as any,
      transaction,
    });
  }

  // User-specific override permissions (userId set, roleName null)
  async getUserOverridePermissions(
    userId: number,
    transaction?: Transaction
  ): Promise<PermissionAssign[]> {
    return await this.model.findAll({
      where: { userId, roleName: null } as any,
      transaction,
    });
  }

  // Delete all user overrides
  async deleteUserOverrides(
    userId: number,
    transaction?: Transaction
  ): Promise<number> {
    return await this.model.destroy({
      where: { userId } as any,
      transaction,
      force: true,
    });
  }

  // Delete all permissions of a role
  async deleteRolePermissions(
    roleName: string,
    transaction?: Transaction
  ): Promise<number> {
    return await this.model.destroy({
      where: { roleName } as any,
      transaction,
      force: true,
    });
  }

  // Delete a single role permission
  async deleteOneRolePermission(
    roleName: string,
    permissionName: string
  ): Promise<number> {
    return await this.model.destroy({
      where: { roleName, permissionName } as any,
      force: true,
    });
  }

  // Bulk insert role permissions
  async bulkAssignRolePermissions(
    dataToInsert: any[],
    transaction?: Transaction
  ) {
    return await this.model.bulkCreate(dataToInsert, {
      updateOnDuplicate: ["isGranted", "updatedAt"],
      conflictAttributes: ["roleName", "permissionName"],
      transaction,
    });
  }
}