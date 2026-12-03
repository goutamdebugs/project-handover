import { Table, Column, Model, DataType } from 'sequelize-typescript';
import { AutoMap } from '@automapper/classes';

export interface IChecklistNameAttribute {
  id?: number;
  categoryName: string;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date;
}

@Table({
  tableName: 'checklist_names',
  timestamps: true,
  paranoid: true,
})
export default class ChecklistName 
  extends Model<ChecklistName, IChecklistNameAttribute> 
  implements IChecklistNameAttribute {
    
  @AutoMap()
  @Column({
    type: DataType.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  })
  declare id: number;

  @AutoMap()
  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  declare categoryName: string;
}