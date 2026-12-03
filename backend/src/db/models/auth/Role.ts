import { Table, Column, Model, DataType, HasMany } from "sequelize-typescript";
import { AutoMap } from "@automapper/classes";
import User from "./User";
import PermissionAssign from "./PermissionAssign";

export interface IRoleAttribute {
  id?: number;
  name: string;
  description?: string;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date;
}

@Table({
  tableName: "roles",
  timestamps: true,
  paranoid: true,
  indexes: [{ unique: true, fields: ["name"] }]
})
class Role extends Model<Role, IRoleAttribute> implements IRoleAttribute {
  @AutoMap()
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @AutoMap()
  @Column({ type: DataType.STRING, allowNull: false, unique: true })
  declare name: string;

  @AutoMap()
  @Column({ type: DataType.STRING, allowNull: true })
  declare description: string;

  // HasMany Users (roleId linked)
  @AutoMap()
  @HasMany(() => User, { foreignKey: "roleId", as: "users" })
  declare users: User[];

  // HasMany PermissionAssign (roleName linked)
  @AutoMap()
  @HasMany(() => PermissionAssign, { foreignKey: "roleName", sourceKey: "name", as: "permissions" })
  declare permissions: PermissionAssign[];

  declare createdAt: Date;
  declare updatedAt: Date;
  declare deletedAt: Date;
}

export default Role;