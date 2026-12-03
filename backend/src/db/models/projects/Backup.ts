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

export interface IBackup {
  id?: number;
  projectId: number;
  description?: string;
  backupType: string;
  fileUpload?: string;
  storageLocationUrl?: string;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date;
}

@Table({
  tableName: "backups",
  timestamps: true,
  paranoid: true,
  indexes: [
    { fields: ['projectId'] }
  ]
})
class Backup extends Model<Backup, IBackup> implements IBackup {

  @AutoMap()
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true
  })
  declare id: number;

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
    type: DataType.TEXT,
    allowNull: true
  })
  declare description: string;

  @AutoMap()
  @Column({
    type: DataType.STRING,
    allowNull: false
  })
  declare backupType: string;

  @AutoMap()
  @Column({
    type: DataType.STRING,
    allowNull: true
  })
  declare fileUpload: string;

  @AutoMap()
  @Column({
    type: DataType.STRING,
    allowNull: true
  })
  declare storageLocationUrl: string;

  declare createdAt: Date;
  declare updatedAt: Date;
  declare deletedAt: Date;
}

export default Backup;