import { Table, Column, Model, DataType, ForeignKey, BelongsTo } from "sequelize-typescript";
import { AutoMap } from "@automapper/classes";
import User from "../auth/User";
import Project from "./Project";

export interface IProjectMemberAttribute {
  id?: number;
  userId?: number | null;
  projectId?: number | null;
  createdAt?: Date;
  updatedAt?: Date;
}

@Table({
  tableName: "project_members",
  timestamps: true
})
class ProjectMember extends Model<ProjectMember, IProjectMemberAttribute> implements IProjectMemberAttribute {
  
  @AutoMap()
  @Column({ 
    type: DataType.INTEGER, 
    autoIncrement: true, 
    primaryKey: true 
  })
  declare id: number;

  // User Foreign Key (User delete hole null hobe, project ba member row mochbe na)
  @AutoMap()
  @ForeignKey(() => User)
  @Column({ 
    type: DataType.INTEGER, 
    allowNull: true,
    onDelete: 'SET NULL' 
  })
  declare userId: number | null;

  @AutoMap()
  @BelongsTo(() => User, { foreignKey: 'userId' })
  declare user: User;

  // Project Foreign Key
  @AutoMap()
  @ForeignKey(() => Project)
  @Column({ 
    type: DataType.INTEGER, 
    allowNull: true,
    onDelete: 'SET NULL' 
  })
  declare projectId: number | null;

  @AutoMap()
  @BelongsTo(() => Project, { foreignKey: 'projectId' })
  declare project: Project;

  declare createdAt: Date;
  declare updatedAt: Date;
}

export default ProjectMember;