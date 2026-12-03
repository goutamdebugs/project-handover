import { Table, Column, Model, DataType, ForeignKey, BelongsTo, HasMany, BelongsToMany,HasOne} from "sequelize-typescript";
import { AutoMap } from "@automapper/classes";
import User from "../auth/User";
import ProjectMember from "./ProjectMember";
import Architecture from "./Architecture";
import Repository from "./Repositories";
import Environment from "./Environment";
import Deployment from "./Deployment";
import KnownIssue from "./KnownIssue";
import PendingTask from "./PendingTask";
import Backup from "./Backup";
import HandoverChecklist from "../handover/HandoverCheckList";
import Handover from "../handover/Handover";
import Others from "./Others";


export interface IProjectAttribute {
  id?: number;
  name: string;
  description?: string;
  clientName?: string;
  ownerId?: number;
  managerId?: number;
  reciverId?: number;
  currentTeam?: string; 
  status?: string;
  startDate?: Date;
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date;
}

@Table({
  tableName: "projects",
  timestamps: true,
  paranoid: true, 
  indexes: [
    { fields: ['name'] },
    { fields: ['status'] },
    { fields: ['ownerId'] },
    { fields: ['managerId'] },
    { fields: ['reciverId'] }
  ]
})

class Project extends Model<Project, IProjectAttribute> implements IProjectAttribute {
  
  @AutoMap()
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @AutoMap()
  @Column({ 
    type: DataType.STRING, 
    allowNull: false,
    validate: { notEmpty: true, len: [2, 100] }
  })
  declare name: string;

  @AutoMap()
  @Column({ type: DataType.TEXT, allowNull: true })
  declare description: string;

  @AutoMap()
  @Column({ type: DataType.STRING, allowNull: true })
  declare clientName: string;

  @AutoMap()
  @Column({ type: DataType.STRING, allowNull: true })
  declare currentTeam: string;

  @AutoMap()
  @Column({ type: DataType.STRING, allowNull: false, defaultValue: 'Active' })
  declare status: string;

  @AutoMap()
  @Column({ type: DataType.DATE, allowNull: true })
  declare startDate: Date;

  @AutoMap()
  @Column({ type: DataType.BOOLEAN, allowNull: false, defaultValue: true })
  declare isActive: boolean;

  // Relation 1: Project Owner
  @AutoMap()
  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER, allowNull: true, onDelete: 'SET NULL' })
  declare ownerId: number;

  @AutoMap(() => User)
  @BelongsTo(() => User, { foreignKey: 'ownerId', as: 'owner' })
  declare owner: User;

  // Relation 2: Project Manager
  @AutoMap(() => User)
  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER, allowNull: true, onDelete: 'SET NULL' })
  declare managerId: number;

  @AutoMap(() => User)
  @BelongsTo(() => User, { foreignKey: 'managerId', as: 'manager' })
  declare manager: User;

  // Relation 3: Project Receiver
  @AutoMap(() => User)
  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER, allowNull: true, onDelete: 'SET NULL' })
  declare reciverId: number;

  @AutoMap(() => User)
  @BelongsTo(() => User, { foreignKey: 'reciverId', as: 'reciver' })
  declare reciver: User;

  // Many-to-Many with User through ProjectMember
  @AutoMap(() => User)
  @BelongsToMany(() => User, () => ProjectMember)
  declare members: User[];

  // One-to-many with Architecture---------------------------
  
  @AutoMap(()=>Architecture)
  @HasMany(() => Architecture, { foreignKey: 'projectId', as: 'architecture' })
  declare architecture: Architecture[];

  // one-to-many with backup---------------------------

  @AutoMap(()=>Backup)
  @HasMany(()=>Backup,{foreignKey:'projectId', as:'backup'})
  declare backup : Backup[]

  // One-to-many with KnownIssue-----------------------
  @AutoMap(()=>KnownIssue)
  @HasMany(() => KnownIssue, { foreignKey: 'projectId', as: 'knownIssue' })
  declare knownIssue: KnownIssue[];

  // One-to-One with Repository------------------------
  @AutoMap(() => Repository)
  @HasOne(() => Repository, { foreignKey: 'projectId', as: 'repository' })
  declare repository: Repository;

  // one -to - many with pending task---------------------
  @AutoMap(()=>PendingTask)
  @HasMany(()=>PendingTask, {foreignKey:'projectId', as : 'pendingTask'})
  declare pendingTask : PendingTask[]

  // One-to-may with Environment
  @AutoMap()
  @HasMany(() => Environment, { foreignKey: 'projectId', as: 'environment' })
  declare environment: Environment[];

  // One-to-One with Deployment
  @AutoMap()
  @HasOne(() => Deployment, { foreignKey: 'projectId', as: 'deployment' })
  declare deployment: Deployment;

  // one to many eith handover ditils
  @AutoMap(() => Others)
  @HasMany(() => Others, { foreignKey: 'projectId', as: 'others' })
  declare others: Others[];

  // ----------------------------
  // --handover --  area---
  // one-to-many with HandoverChecklist---------------------
  @AutoMap(() => HandoverChecklist)
  @HasMany(() => HandoverChecklist, { foreignKey: 'projectId', as: 'handoverChecklists' })
  declare handoverChecklists: HandoverChecklist[];
//------
// one to one with project to handover
@HasOne(() => Handover, { foreignKey: 'projectId', as: 'handoverDetails' })
  declare handoverDetails: Handover;

  declare createdAt: Date;
  declare updatedAt: Date;
  declare deletedAt: Date;
}

export default Project;