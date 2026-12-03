import { Table, Column, Model, DataType, ForeignKey, BelongsTo } from "sequelize-typescript";
import { AutoMap } from "@automapper/classes";
import Role from "./Role";
import User from "./User";

export interface IPermissionAssignAttribute {
  id?: number;
  roleName: string|null;
  permissionName: string;
  userId:number|null;
  isGranted?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

@Table({
  tableName: "permissionsAssign",
  timestamps: true,
  paranoid: false,
  indexes: [
    {
      name: "perm_assign_role_unique",
      unique: true,
      fields: ["roleName", "permissionName"],
    },
    {
      name: "perm_assign_user_unique",
      unique: true,
      fields: ["userId", "permissionName"],
    },
  ],
})
class PermissionAssign extends Model<PermissionAssign, IPermissionAssignAttribute> implements IPermissionAssignAttribute {
  @AutoMap()
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @AutoMap()
  @ForeignKey(() => Role)
  @Column({ type: DataType.STRING, allowNull: true })
  declare roleName: string;

  @AutoMap()
  @Column({ type: DataType.STRING, allowNull: false })
  declare permissionName: string;

  @AutoMap()
  @Column({ type: DataType.BOOLEAN, allowNull: false, defaultValue: true })
  declare isGranted: boolean;
// joining using user-----------------------
  @AutoMap()
  @ForeignKey(()=>User)
   @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  declare userId: number | null;
  
   @AutoMap()
  @BelongsTo(() => User, {
    foreignKey: "userId",
    as: "user",
  })
  declare user: User;

  //-----------------------------------------

  @AutoMap()
  @BelongsTo(() => Role, { foreignKey: "roleName", targetKey: "name", as: "role" })
  declare role: Role;

  declare createdAt: Date;
  declare updatedAt: Date;
}

export default PermissionAssign;