import { CountOptions, Transaction, WhereOptions } from "sequelize";
import { BaseRepo } from "../baseRepo";
import Project from "../../db/models/projects/Project";
import User from "../../db/models/auth/User";
import { UserFriendlyException } from "../../dtos/common/UserFriendlyException";
import { CreateProjectDto } from "../../dtos/project/CreateProject.dto";
import { UpdateProjectDto } from "../../dtos/project/UpdateProject.dto";
import Architecture from "../../db/models/projects/Architecture";
import Backup from "../../db/models/projects/Backup";
import KnownIssue from "../../db/models/projects/KnownIssue";
import PendingTask from "../../db/models/projects/PendingTask";
import Repository from "../../db/models/projects/Repositories";
import Role from "../../db/models/auth/Role";
import Others from "../../db/models/projects/Others";

export class ProjectRepo extends BaseRepo<Project> {
  constructor() {
    super(Project);
  }

  async findByName(name: string): Promise<Project | null> {
    return await this.model.findOne({
      where: { name } as WhereOptions<Project>,
    });
  }
 async count(options: CountOptions): Promise<number> {
    return (await this.model.count(options)) as number;
  }
  async findByIdWithOwner(id: number): Promise<Project | null> {
    return await this.model.findByPk(id, {
      include: [
        {
          model: User,
          as: "owner",
          attributes: ["id", "name", "email"],
        },
      ],
    });
  }

  async findAllWithOwner(): Promise<Project[]> {
    return await this.model.findAll({
      include: [
        {
          model: User,
          as: "owner",
          attributes: ["id", "name", "email"],
        },
      ],
      order: [["createdAt", "DESC"]],
    });
  }

  async findByOwnerId(ownerId: number): Promise<Project[]> {
    return await this.model.findAll({
      where: { ownerId } as WhereOptions<Project>,
      order: [["createdAt", "DESC"]],
    });
  }

  async findByStatus(status: string): Promise<Project[]> {
    return await this.model.findAll({
      where: { status } as WhereOptions<Project>,
      order: [["createdAt", "DESC"]],
    });
  }

  async createProject(dto: CreateProjectDto, transaction?: Transaction): Promise<Project> {
    const existing = await this.findByName(dto.name);
    if (existing) {
      throw new UserFriendlyException("Project name already exists", 409);
    }

    if (dto.ownerId) {
      const owner = await User.findByPk(dto.ownerId);
      if (!owner) {
        throw new UserFriendlyException("Owner not found", 404);
      }
    }

    return await this.create(dto,transaction);
  }

  async updateProject(id: number, dto: UpdateProjectDto): Promise<Project> {
    const project = await this.model.findByPk(id);
    if (!project) {
      throw new UserFriendlyException("Project not found", 404);
    }

    if (dto.name && dto.name !== project.name) {
      const existing = await this.findByName(dto.name);
      if (existing) {
        throw new UserFriendlyException("Project name already exists", 409);
      }
    }

    if (dto.ownerId) {
      const owner = await User.findByPk(dto.ownerId);
      if (!owner) {
        throw new UserFriendlyException("Owner not found", 404);
      }
    }

    await project.update(dto);
    return project;
  }

  async deleteProject(id: number): Promise<boolean> {
    const project = await this.model.findByPk(id);
    if (!project) {
      throw new UserFriendlyException("Project not found", 404);
    }

    const deleted = await this.model.destroy({
      where: { id } as WhereOptions<Project>,
    });
    return deleted > 0;
  }
  async findByIdWithDetails(id: number): Promise<Project | null> {
    return await this.model.findByPk(id, {
      include: [
        { model: User, as: "owner", attributes: ["id", "name", "email"] },
        { model: User, as: "manager", attributes: ["id", "name", "email"] },
        { model: User, as: "reciver", attributes: ["id", "name", "email"] },
      ],
    });
  }

  async findAllWithDetails(): Promise<Project[]> {
    return await this.model.findAll({
      include: [
        { model: User, as: "owner", attributes: ["id", "name", "email"] },
        { model: User, as: "manager", attributes: ["id", "name", "email"] },
        { model: User, as: "reciver", attributes: ["id", "name", "email"] },
      ],
      order: [["createdAt", "DESC"]],
    });
  }

  async findByIdWithAllRelations(id: number): Promise<Project | null> {
    return await this.model.findByPk(id, {
      include: [
    {
      model: User,
      as: "owner",
      include: [
        { model: Role, as: "role" },
        { model: User, as: "manager" }
      ]
    },
    {
      model: User,
      as: "manager",
      include: [{ model: Role, as: "role" }]
    },
    {
      model: User,
      as: "reciver",
      include: [{ model: Role, as: "role" }]
    },
    { model: Architecture, as: "architecture" },
    { model: Backup, as: "backup" },
    { model: KnownIssue, as: "knownIssue" },
    { model: PendingTask, as: "pendingTask" },
    { model: Repository, as: "repository" },
    { model: Others, as: "others" }
  ]
    });
  }

  
}