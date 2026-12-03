import { Table, Column, Model, DataType, HasMany, BelongsTo, ForeignKey } from "sequelize-typescript";
import { AutoMap } from "@automapper/classes";
import Role from "./Role";
import Project from "../projects/Repositories";
import Handover from "../handover/Handover";
import PermissionAssign from "./PermissionAssign";

export interface IEmployeeAttribute {
  id?: number;
  name: string;
  email: string;
  password?: string;
  roleId?: number | null;
  managerId?: number | null;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date;
}

@Table({
  tableName: "users",
  timestamps: true,
  paranoid: true,
})
class User extends Model<User, IEmployeeAttribute> implements IEmployeeAttribute {

  @AutoMap()
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @AutoMap()
  @Column({ type: DataType.STRING, allowNull: false })
  declare name: string;

  @AutoMap()
  @Column({ type: DataType.STRING, unique: true, allowNull: false })
  declare email: string;

  @Column({ type: DataType.STRING, allowNull: false })
  declare password: string;

  // Self-referencing relationship (Manager-Employee)
  @AutoMap()
  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER, allowNull: true })
  declare managerId: number | null;

  @AutoMap()
  @BelongsTo(() => User, { as: 'manager', foreignKey: 'managerId' })
  declare manager: User;

  @AutoMap()
  @HasMany(() => User, { as: 'subordinates', foreignKey: 'managerId' })
  declare subordinates: User[];

  // Role Relationship (ForeignKey & BelongsTo)
  @AutoMap()
  @ForeignKey(() => Role)
  @Column({ type: DataType.INTEGER, allowNull: true })
  declare roleId: number | null;

  @AutoMap()
  @BelongsTo(() => Role, { as: 'role', foreignKey: 'roleId' })
  declare role: Role;

  // Project Relationship
  @AutoMap()
  @HasMany(() => Project, { foreignKey: 'ownerId' })
  declare ownedProjects: Project[];
  //------------------------------------------
  //Handover many to one relatio with 
  //-------------------------------------------
  @HasMany(() => Handover, { foreignKey: 'senderId', as: 'sentHandovers' })
  declare sentHandovers: Handover[];

  @HasMany(() => Handover, { foreignKey: 'receiverId', as: 'receivedHandovers' })
  declare receivedHandovers: Handover[];

  @HasMany(() => Handover, { foreignKey: 'reviewerId', as: 'reviewedHandovers' })
  declare reviewedHandovers: Handover[];
  //----------------------------------------------------------
  // permission_assign table many to one
  //-------------------
  @AutoMap()
  @HasMany(() => PermissionAssign, {
    foreignKey: "userId",
    as: "permissions",
  })
  declare permissions: PermissionAssign[];
  declare createdAt: Date;
  declare updatedAt: Date;
  declare deletedAt: Date;
}

export default User;