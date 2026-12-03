import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
  BelongsTo,
} from "sequelize-typescript";
import { AutoMap } from "@automapper/classes";
import Project from "../projects/Project";

export interface IHandoverChecklistAttribute {
  id?: number;
  projectId: number;
  category?: string;
  isChecked?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date;
}

@Table({
  tableName: "handover_checklists",
  timestamps: true,
  paranoid: true,
  indexes: [{ fields: ["projectId"] }],
})
class HandoverChecklist
  extends Model<HandoverChecklist, IHandoverChecklistAttribute>
  implements IHandoverChecklistAttribute
{
  @AutoMap()
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  })
  declare id: number;

  @AutoMap()
  @ForeignKey(() => Project)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    onDelete: "CASCADE",
  })
  declare projectId: number;

  @AutoMap(() => Project)
  @BelongsTo(() => Project, { foreignKey: "projectId", as: "project" })
  declare project: Project;

  @AutoMap()
  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  declare category: string;

  @AutoMap()
  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  })
  declare isChecked: boolean;

  declare createdAt: Date;
  declare updatedAt: Date;
  declare deletedAt: Date;
}

export default HandoverChecklist;