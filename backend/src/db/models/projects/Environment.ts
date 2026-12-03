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

export interface IEnvironmentAttribute {
  id?: number;
  projectId: number;
  environmentType: 'Development' | 'Staging' | 'Production' | 'QA'; // ENUM
  url?: string;
  serverDetails?: string;
  databaseDetails?: string;
  envVarsLocation?: string;
  deploymentMethod?: string;
  monitoring?: string;
  logs?: string;
  importantConfig?: string;
}

@Table({
  tableName: "environments",
  timestamps: true,
  paranoid: true, 
  indexes: [
    { fields: ['projectId'] }
  ]
})
class Environment extends Model<Environment, IEnvironmentAttribute> implements IEnvironmentAttribute {
  
  @AutoMap()
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @AutoMap()
  @ForeignKey(() => Project)
  @Column({ type: DataType.INTEGER, allowNull: false, onDelete: 'CASCADE' })
  declare projectId: number;

  @AutoMap()
  @Column({ 
    type: DataType.ENUM('Development', 'Staging', 'Production', 'QA'), 
    allowNull: false 
  })
  declare environmentType: 'Development' | 'Staging' | 'Production' | 'QA';

  @AutoMap()
  @Column({ type: DataType.STRING, allowNull: true })
  declare url: string;

  @AutoMap()
  @Column({ type: DataType.STRING, allowNull: true })
  declare serverDetails: string;

  @AutoMap()
  @Column({ type: DataType.STRING, allowNull: true })
  declare databaseDetails: string;

  @AutoMap()
  @Column({ type: DataType.STRING, allowNull: true })
  declare envVarsLocation: string;

  @AutoMap()
  @Column({ type: DataType.STRING, allowNull: true })
  declare deploymentMethod: string;

  @AutoMap()
  @Column({ type: DataType.STRING, allowNull: true })
  declare monitoring: string;

  @AutoMap()
  @Column({ type: DataType.TEXT, allowNull: true })
  declare logs: string;

  @AutoMap()
  @Column({ type: DataType.TEXT, allowNull: true })
  declare importantConfig: string;

  @AutoMap()
  @BelongsTo(() => Project, { foreignKey: 'projectId' })
  declare project: Project;
}

export default Environment;