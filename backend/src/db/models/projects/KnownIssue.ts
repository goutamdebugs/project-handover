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

export interface IKnownIssueAttribute {
  id?: number;
  projectId: number;
  title: string;
  description?: string;
  severity?: string;
  workaround?: string;
  status?: 'open' | 'in_progress' | 'resolved' | 'closed';
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date;
}

@Table({
  tableName: "known_issues",
  timestamps: true,
  paranoid: true,
  indexes: [
    { fields: ['projectId'] } 
  ]
})
class KnownIssue extends Model<KnownIssue, IKnownIssueAttribute> implements IKnownIssueAttribute {

  @AutoMap()
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true
  })
  declare id: number;

  // 1 Project -> Many KnownIssues
  @AutoMap()
  @ForeignKey(() => Project)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    onDelete: 'CASCADE'
  })
  declare projectId: number;
  
  @AutoMap()
  @BelongsTo(() => Project, { foreignKey: 'projectId', as: 'project' })
  declare project: Project;

  @AutoMap()
  @Column({
    type: DataType.STRING,
    allowNull: false
  })
  declare title: string;

  @AutoMap()
  @Column({
    type: DataType.TEXT,
    allowNull: true
  })
  declare description: string;

  @AutoMap()
  @Column({
    type: DataType.TEXT,
    allowNull: true
  })
  declare severity: string;

  @AutoMap()
  @Column({
    type: DataType.TEXT,
    allowNull: true
  })
  declare workaround: string;
@AutoMap()
  @Column({
    type: DataType.ENUM('open', 'in_progress', 'resolved', 'closed'),
    allowNull: false,
    defaultValue: 'open'
  })
  declare status: 'open' | 'in_progress' | 'resolved' | 'closed';
  declare createdAt: Date;
  declare updatedAt: Date;
  declare deletedAt: Date;
}

export default KnownIssue;