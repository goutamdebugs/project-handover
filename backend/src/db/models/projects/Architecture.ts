import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
  BelongsTo,
  AllowNull,
} from 'sequelize-typescript';
import { AutoMap } from '@automapper/classes';
import Project from './Project';

export interface IArchitectureAttribute {
  id?: number;
  projectId: number;
  architectureName?:string; 
  architectureFile?:string;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date;
}

@Table({
  tableName: 'architectures',
  timestamps: true,
  paranoid: true,
})
export default class Architecture
  extends Model<IArchitectureAttribute>
  implements IArchitectureAttribute
{
  @AutoMap()
  @Column({ type: DataType.INTEGER, primaryKey: true, autoIncrement: true })
  declare id: number;

  @AutoMap()
  @ForeignKey(() => Project)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare projectId: number;

  @BelongsTo(() => Project, { foreignKey: 'projectId', as: 'project' })
  declare project: Project;
  
  @AutoMap()
  @Column({type : DataType.STRING, allowNull:false})
  declare architectureName: string;

  @AutoMap()
  @Column({type:DataType.STRING, allowNull:true})
  declare architectureFile: string;


  declare createdAt: Date;
  declare updatedAt: Date;
  declare deletedAt: Date;
}