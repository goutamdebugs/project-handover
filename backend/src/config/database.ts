import { Sequelize } from "sequelize-typescript";
import dotenv from "dotenv";
import User from "../db/models/auth/User";
import Role from "../db/models/auth/Role";
import Project from "../db/models/projects/Project";
import PermissionAssign from "../db/models/auth/PermissionAssign";
import ProjectMember from "../db/models/projects/ProjectMember";
import Architecture from "../db/models/projects/Architecture";
import Repositories from "../db/models/projects/Repositories";
import Environment from "../db/models/projects/Environment";
import Deployment from "../db/models/projects/Deployment";
import KnownIssue from "../db/models/projects/KnownIssue";
import PendingTask from "../db/models/projects/PendingTask";
import Backup from "../db/models/projects/Backup";
import HandoverChecklist from "../db/models/handover/HandoverCheckList";
import Handover from "../db/models/handover/Handover";
import ChecklistName from "../db/models/handover/ChecklistName";
import Others from "../db/models/projects/Others";


dotenv.config();

const {
  DB_NAME,
  DB_USER,
  DB_PASSWORD,
  DB_HOST,
  DB_PORT,
} = process.env;

if (
  !DB_NAME ||
  !DB_USER ||
  !DB_PASSWORD ||
  !DB_HOST ||
  !DB_PORT
) {
  throw new Error("Missing database environment variables");
}

const sequelize = new Sequelize({
  database: DB_NAME,
  username: DB_USER,
  password: DB_PASSWORD,
  host: DB_HOST,
  port: Number(DB_PORT),
  dialect: "postgres",
  logging: false,
  models: [
    Role,
    PermissionAssign, 
    User,
    Project,
    ProjectMember,
    Architecture,
    Repositories,
    Environment,     
    Deployment,      
    KnownIssue,
    PendingTask,
    Backup,
    HandoverChecklist,
    Handover,
    ChecklistName,
    Others
  ],
});

export const connectDB = async (): Promise<void> => {
  try {
    await sequelize.authenticate();
    console.log("Database connection has been established successfully.");
    await sequelize.sync({ alter: true });
    console.log("Database sync completed.");
  } catch (err) {
    console.error("Unable to connect to the database:", err);
    process.exit(1);
  }
};

export default sequelize;