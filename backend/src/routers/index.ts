import express from "express";
import { AuthRouter } from "./AuthRouter";
import { RoleRouter } from "./RoleRouter";
import { UserRouter } from "./UserRouter";
import { ProjectRouter } from "./ProjectRouter";
import { ArchitectureRouter } from "./ArchitectureRouter";
import { RepositoryRouter } from "./RepositoryRouter";
import KnownIssueRouter from "./KnownIssueRouter";
import PendingTaskRouter from "./PendingTaskRouter";
import { BackupRouter } from "./BackupRouter";
import ProjectOnboardingRouter from "./ProjectOnboardingRouter";
import HandoverChecklistRouter from "./HandoverChecklistRouter";
import ChecklistNameRouter from "./ChecklistNameRouter";
import { UserHandoverRouter,HandoverProcessRouter } from "./HandoverProcessRouter";
import  PermissionRouter  from "./PermissionRouter";
import OthersRouter from "./OthersRouter";




const router = express.Router();

const authRouter = new AuthRouter();
router.use("/auth", authRouter.router);

const roleRouter = new RoleRouter();
router.use("/role", roleRouter.router);

const userRouter = new UserRouter();
router.use("/users", userRouter.router);

const projectReoter = new ProjectRouter();
router.use("/project",projectReoter.router)

const architectureRouter = new ArchitectureRouter();
router.use("/projects/:projectId/architecture", architectureRouter.router);

const repositoryRouter = new RepositoryRouter();  
router.use("/projects/:projectId/repository", repositoryRouter.router);

const knownIssueRouter = new KnownIssueRouter();
router.use("/projects/:projectId/known-issues", knownIssueRouter.router);

const pendingTaskRouter = new PendingTaskRouter();
router.use("/projects/:projectId/pending-tasks", pendingTaskRouter.router);

const backupRouter = new BackupRouter();
router.use("/projects/:projectId/backups", backupRouter.router);

const othersRouter = new OthersRouter();
router.use("/projects/:projectId/others", othersRouter.router);

const projectOnboardingRouter = new ProjectOnboardingRouter();
router.use("/projects", projectOnboardingRouter.router);


const handoverChecklistRouter = new HandoverChecklistRouter()
router.use("/projects/:projectId/handover-checklists",handoverChecklistRouter.router)


const checklistNameRouter = new ChecklistNameRouter();
router.use("/checklist-names", checklistNameRouter.router);

const userHandoverRouter = new UserHandoverRouter();
router.use("/handovers", userHandoverRouter.router);


const handoverProcessRouter = new HandoverProcessRouter();
router.use('/projects/:projectId/handover', handoverProcessRouter.router);


const permissionRouter = new PermissionRouter();
router.use("/permissions", permissionRouter.router);

export default router;