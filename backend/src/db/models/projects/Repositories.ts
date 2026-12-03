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

export interface IRepositoryAttribute {
  id?: number;
  projectId: number;
  name: string;
  url: string;
  provider?: string;
  mainBranch?: string;
  developmentBranch?: string;
  releaseBranch?: string;
  branchingStrategy?: string;
  monorepoStructure?: string;
  buildCommands?: string;
  testCommands?: string;
  importants?: string;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date;
}

@Table({
  tableName: "repositories",
  timestamps: true,
  paranoid: true,
  indexes: [
    { fields: ['projectId'] },
  ]
})
class Repository 
  extends Model<Repository, IRepositoryAttribute> 
  implements IRepositoryAttribute {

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
  @Column({ 
    type: DataType.STRING, 
    allowNull: false 
  })
  declare name: string;

  @AutoMap()
  @Column({ 
    type: DataType.STRING, 
    allowNull: false 
  })
  declare url: string;

  @AutoMap()
  @Column({ 
    type: DataType.STRING, 
    allowNull: true 
  })
  declare provider: string;

  @AutoMap()
  @Column({ 
    type: DataType.STRING, 
    allowNull: true 
  })
  declare mainBranch: string;

  @AutoMap()
  @Column({ 
    type: DataType.STRING, 
    allowNull: true 
  })
  declare developmentBranch: string;

  @AutoMap()
  @Column({ 
    type: DataType.STRING, 
    allowNull: true 
  })
  declare releaseBranch: string;

  @AutoMap()
  @Column({ 
    type: DataType.STRING, 
    allowNull: true 
  })
  declare branchingStrategy: string;

  @AutoMap()
  @Column({ 
    type: DataType.STRING, 
    allowNull: true 
  })
  declare monorepoStructure: string;

  @AutoMap()
  @Column({ 
    type: DataType.TEXT, 
    allowNull: true 
  })
  declare buildCommands: string;

  @AutoMap()
  @Column({ 
    type: DataType.TEXT, 
    allowNull: true 
  })
  declare testCommands: string;

  @AutoMap()
  @Column({ 
    type: DataType.TEXT, 
    allowNull: true 
  })
  declare importants: string;

  @AutoMap()
  @BelongsTo(() => Project, { foreignKey: 'projectId' })
  declare project: Project;

  declare createdAt: Date;
  declare updatedAt: Date;
  declare deletedAt: Date;
}

export default Repository;