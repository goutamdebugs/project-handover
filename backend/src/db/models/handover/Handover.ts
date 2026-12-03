import { Table,  Column, Model, DataType, ForeignKey, BelongsTo } from "sequelize-typescript";
import { AutoMap } from "@automapper/classes";
import Project from "../projects/Project";
import User from "../auth/User"; 

export interface IHandoverAttribute {
  id?: number;
  projectId: number;
  status?: string; // 'Submitted', 'In Review', 'Approved', 'Accepted', 'Rejected'
  readinessScore?: number;
  
  senderId?: number;
  receiverId?: number;
  reviewerId?: number|null;
  
  meetingDate?: Date;
  meeting?: string;
  
  submissionNotes?: string;
  reviewNotes?: string;
  acceptanceNotes?: string;
  
  submittedAt?: Date;
  approvedAt?: Date;
  completedAt?: Date;
  

  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date;
}

@Table({
  tableName: "handovers",
  timestamps: true,
  paranoid: true,
  indexes: [
    { fields: ['projectId'] },
    { fields: ['status'] },
    { fields: ['senderId'] },
    { fields: ['receiverId'] }
  ]
})
class Handover 
  extends Model<Handover, IHandoverAttribute> 
  implements IHandoverAttribute {

  @AutoMap()
  @Column({ 
    type: DataType.INTEGER, 
    autoIncrement: true, 
    primaryKey: true 
  })
  declare id: number;

  // --- Project Relation ---
  @AutoMap()
  @ForeignKey(() => Project) 
  //-----------------------one to one with handover---------------------

  @Column({ 
    type: DataType.INTEGER, 
    allowNull: false,
    onDelete: 'CASCADE'
  })
  declare projectId: number;

  @AutoMap(() => Project)
  @BelongsTo(() => Project, { foreignKey: 'projectId', as: 'project' })
  declare project: Project;

  // --- Status & Score ---
  @AutoMap()
  @Column({ 
    type: DataType.ENUM('Submitted', 'In Review', 'Approved', 'Accepted', 'Rejected'), 
    allowNull: false,
    defaultValue: 'Submitted'
  })
  declare status: string;

  @AutoMap()
  @Column({ 
    type: DataType.FLOAT, 
    allowNull: true 
  })
  declare readinessScore: number;

  // --- Users Relations (Sender, Receiver, Reviewer) ---
  @AutoMap()
  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER, allowNull: true, onDelete: 'SET NULL' })
  declare senderId: number;       //----------------------------sender id

  @AutoMap(() => User)
  @BelongsTo(() => User, { foreignKey: 'senderId', as: 'sender' })
  declare sender: User;     

  @AutoMap(() => User)
  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER, allowNull: true, onDelete: 'SET NULL' })
  declare receiverId: number;   //---------------------------reciver id

  @AutoMap(() => User)
  @BelongsTo(() => User, { foreignKey: 'receiverId', as: 'receiver' })
  declare receiver: User;

  @AutoMap(() => User)
  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER, allowNull: true, onDelete: 'SET NULL' })
  declare reviewerId: number|null;   //--------------------reviewers id

  @AutoMap(() => User)
  @BelongsTo(() => User, { foreignKey: 'reviewerId', as: 'reviewer' })
  declare reviewer: User;

  // --- Meeting Info ---
  @AutoMap()
  @Column({ type: DataType.DATE, allowNull: true })
  declare meetingDate: Date;

  @AutoMap()
  @Column({ type: DataType.STRING, allowNull: true })
  declare meeting: string; // Meeting link or location

  // --- Notes ---
  @AutoMap()
  @Column({ type: DataType.TEXT, allowNull: true })
  declare submissionNotes: string;

  @AutoMap()
  @Column({ type: DataType.TEXT, allowNull: true })
  declare reviewNotes: string;

  @AutoMap()
  @Column({ type: DataType.TEXT, allowNull: true })
  declare acceptanceNotes: string;

  // --- Timestamps ---
  @AutoMap()
  @Column({ type: DataType.DATE, allowNull: true })
  declare submittedAt: Date;

  @AutoMap()
  @Column({ type: DataType.DATE, allowNull: true })
  declare approvedAt: Date;

  @AutoMap()
  @Column({ type: DataType.DATE, allowNull: true })
  declare completedAt: Date;

  declare createdAt: Date;
  declare updatedAt: Date;
  declare deletedAt: Date;
}

export default Handover;