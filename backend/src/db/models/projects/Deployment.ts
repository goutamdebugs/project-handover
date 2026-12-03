import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
  BelongsTo
} from "sequelize-typescript";
import { AutoMap } from "@automapper/classes";
import Project from "./Project";

export interface IDeploymentAttribute {
  id?: number;
  projectId: number;
  version?: string;
  platform?: string;
  deploymentProcess?: string;
  status?: 'pending' | 'reject' | 'complete';
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date;
}

@Table({
  tableName: "deployments",
  timestamps: true,
  paranoid: true,
  indexes: [
    { fields: ['projectId'], unique: true },
    { fields: ['status'] }
  ]
})
class Deployment extends Model<Deployment, IDeploymentAttribute> implements IDeploymentAttribute {

  @AutoMap()
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true
  })
  declare id: number;

  // 1 Project -> 1 Deployment (unique)
  @AutoMap()
  @ForeignKey(() => Project)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    unique: true,
    onDelete: 'CASCADE'
  })
  declare projectId: number;

  @AutoMap()
  @Column({
    type: DataType.STRING,
    allowNull: true
  })
  declare version: string;

  @AutoMap()
  @Column({
    type: DataType.STRING,
    allowNull: true
  })
  declare platform: string;

  @AutoMap()
  @Column({
    type: DataType.TEXT,
    allowNull: true
  })
  declare deploymentProcess: string;

  @AutoMap()
  @Column({
    type: DataType.ENUM('pending', 'reject', 'complete'),
    allowNull: false,
    defaultValue: 'pending'
  })
  declare status: 'pending' | 'reject' | 'complete';

  @AutoMap()
  @BelongsTo(() => Project, { foreignKey: 'projectId', as: 'project' })
  declare project: Project;

  declare createdAt: Date;
  declare updatedAt: Date;
  declare deletedAt: Date;
}

export default Deployment;