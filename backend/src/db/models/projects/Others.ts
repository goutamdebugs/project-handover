import {Table,Column,Model,DataType,ForeignKey,BelongsTo}from "sequelize-typescript";
import { AutoMap } from "@automapper/classes";
import Project from "./Project";

export interface IOtherAttributes {
  id?: number;
  projectId: number;
  title: string;
  description?: string;
  fileLocations?:string;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date;
}

@Table({
  tableName: "others",
  timestamps: true,
  paranoid: true,
  indexes: [
    { fields: ['projectId'] } 
  ]
})
class Others extends Model<Others, IOtherAttributes> implements IOtherAttributes {

  @AutoMap()
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true
  })
  declare id: number;

  // 1 Project -> Many 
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
    allowNull: false
  })
  declare description: string;
   
  @AutoMap()
  @Column({
    type: DataType.TEXT,
    allowNull: true
  })
  declare fileLocations: string;
  @AutoMap()
  declare createdAt: Date;
  declare updatedAt: Date;
  declare deletedAt: Date;
}

export default Others;