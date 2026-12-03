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

export interface IPendingTask {
  id?: number;
  task: string;
  description?: string;
  priority: 'High' | 'Medium' | 'Low' | string;
  dueDate?: Date;
  notes?: string;
  projectId: number;
  assignee?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

@Table({
  tableName: "pending_tasks",
  timestamps: true,
  paranoid: true,
  indexes: [
    { fields: ['projectId'] },
    { fields: ['priority'] },
    { fields: ['dueDate'] }
  ]
})
class PendingTask 
  extends Model<PendingTask, IPendingTask> 
  implements IPendingTask {

  @AutoMap()
  @Column({ 
    type: DataType.INTEGER, 
    autoIncrement: true, 
    primaryKey: true 
  })
  declare id: number;

  @AutoMap()
  @Column({ 
    type: DataType.STRING, 
    allowNull: false 
  })
  declare task: string;

  @AutoMap()
  @Column({ 
    type: DataType.TEXT, 
    allowNull: true 
  })
  declare description: string;

  @AutoMap()
  @Column({ 
    type: DataType.STRING, 
    allowNull: false,
    defaultValue: 'Medium'
  })
  declare priority: string;

  @AutoMap()
  @Column({ 
    type: DataType.DATE, 
    allowNull: true 
  })
  declare dueDate: Date;

  @AutoMap()
  @Column({ 
    type: DataType.TEXT, 
    allowNull: true 
  })
  declare notes: string;

  @AutoMap()
  @ForeignKey(() => Project)
  @Column({ 
    type: DataType.INTEGER, 
    allowNull: false,
    onDelete: 'CASCADE'
  })
  declare projectId: number;

  @AutoMap()
  @Column({ 
    type: DataType.STRING, 
    allowNull: true 
  })
  declare assignee: string | null;

  @AutoMap()
  @BelongsTo(() => Project, { foreignKey: 'projectId' })
  declare project: Project;

  declare createdAt: Date;
  declare updatedAt: Date;
  declare deletedAt: Date;
}

export default PendingTask;