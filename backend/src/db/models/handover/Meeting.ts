// import { 
//   Table, 
//   Column, 
//   Model, 
//   DataType, 
//   ForeignKey, 
//   BelongsTo, 
//   AllowNull
// } from "sequelize-typescript";
// import { AutoMap } from "@automapper/classes";
// import Project from "../projects/Project";
// import User from "../auth/User"; 
// import Handover from "./Handover";

// export interface IMeetingAttribute {
//   id?: number;
//   handoverId:number,
//   url:string;
//   time:string;
//   platfrom:string;
//   createdAt?: Date;
//   updatedAt?: Date;
//   deletedAt?: Date;
// }

// @Table({
//   tableName: "meeting",
//   timestamps: true,
//   paranoid: true,
//   indexes: [
//     { fields: ['projectId'] },
//     { fields: ['status'] },
//     { fields: ['senderId'] },
//     { fields: ['receiverId'] }
//   ]
// })
// class Meeting 
//   extends Model<Meeting, IMeetingAttribute> 
//   implements IMeetingAttribute {

//   @AutoMap()
//   @Column({ 
//     type: DataType.INTEGER, 
//     autoIncrement: true, 
//     primaryKey: true 
//   })
//   declare id: number;

  
//   @AutoMap()
//   @Column({ 
//     type: DataType.STRING, allowNull:false
//   })
//   declare url: string;

//    @AutoMap()
//   @Column({ 
//     type: DataType.STRING, allowNull:true
//   })
//   declare time: string;

//   @AutoMap()
//   @Column({ 
//     type: DataType.STRING, allowNull:true
//   })
//   declare platfrom: string;

//   // many to one with handover 
//   @ForeignKey(()=>Handover)  
//   @Column({
//    type: DataType.INTEGER, allowNull:false
//   })
//   handoverId : number;

//   @BelongsTo(()=>Handover)
//   handover:Handover[]

//   declare createdAt: Date;
//   declare updatedAt: Date;
//   declare deletedAt: Date;
// }

// export default Meeting;