import { ProjectRepo } from "../../repo/project/projectRepo";
import { CreateProjectDto } from "../../dtos/project/CreateProject.dto";
import { UpdateProjectDto } from "../../dtos/project/UpdateProject.dto";
import { ProjectResponseDto } from "../../dtos/project/ProjectResponse.dto";
import { UserFriendlyException } from "../../dtos/common/UserFriendlyException";
import { mapper } from "../../mapper";
import Project from "../../db/models/projects/Project";
import { PaginateOptions } from "../../repo/baseRepo";
import User from "../../db/models/auth/User";
import { UserRepo } from "../../repo/user/userRepo";
import { Transaction } from "sequelize";
import { ProjectFullResponseDto } from "../../dtos/project/ProjectFullResponse.dto";

export class ProjectService {
  private projectRepo: ProjectRepo;
  private userRepo: UserRepo;

  constructor() {
    this.projectRepo = new ProjectRepo();
    this.userRepo = new UserRepo();
  }

  public async createProject(dto: CreateProjectDto, currentUserId: number, transaction?: Transaction): Promise<ProjectResponseDto> {
    if (!dto.name) {
      throw new UserFriendlyException("Project name is required", 400);
    }
    if (!currentUserId) {
      throw new UserFriendlyException("Unauthorized access", 401);
    }
    
    const currentUser = await this.userRepo.findByIdWithRole(currentUserId);
    if (!currentUser) {
      throw new UserFriendlyException("User not found", 404);
    }

    const isManagerOrAdmin = currentUser.role?.name === "Admin" || currentUser.role?.name === "Manager";
    let finalOwnerId: number;

    if (dto.ownerId) {  
      if (dto.ownerId !== currentUserId) {
        if (!isManagerOrAdmin) {
          throw new UserFriendlyException(
            "You do not have permission to assign a project to another user. Please use your own ID or leave it blank.", 
            403 
          );
        }
        const owner = await this.userRepo.findById(dto.ownerId);
        if (!owner) {
          throw new UserFriendlyException("Assigned owner not found in the system.", 404);
        }
        finalOwnerId = dto.ownerId;
      } else {
        finalOwnerId = currentUserId;
      }
    } else {
      finalOwnerId = currentUserId;
    }

    // Optional validation for managerId and reciverId can be added here if strictly required
    if (dto.managerId) {
      const managerExists = await this.userRepo.findById(dto.managerId);
      if (!managerExists) throw new UserFriendlyException("Assigned manager not found.", 404);
    }
    if (dto.reciverId) {
      const reciverExists = await this.userRepo.findById(dto.reciverId);
      if (!reciverExists) throw new UserFriendlyException("Assigned receiver not found.", 404);
    }

    const project = await this.projectRepo.createProject({
      ...dto,
      ownerId: finalOwnerId,
    },transaction);

    return mapper.map(project, Project, ProjectResponseDto);
  }

  public async getAllProjects(): Promise<ProjectResponseDto[]> {
    const projects = await this.projectRepo.findAllWithDetails();
   return mapper.mapArray(projects, Project, ProjectResponseDto);
  }

  public async getProjectById(id: number): Promise<ProjectResponseDto> {
    const project = await this.projectRepo.findByIdWithDetails(id);
    if (!project) {
      throw new UserFriendlyException("Project not found", 404);
    }
    return mapper.map(project, Project, ProjectResponseDto);
  }

  public async updateProject(id: number, dto: UpdateProjectDto): Promise<ProjectResponseDto> {
    const project = await this.projectRepo.updateProject(id, dto);
    return mapper.map(project, Project, ProjectResponseDto);
  }

  public async deleteProject(id: number): Promise<boolean> {
    return await this.projectRepo.deleteProject(id);
  }

  public async getAllProjectsPaginated(queryOptions: any) {
    const options: PaginateOptions = {
      page: queryOptions.page ? Number(queryOptions.page) : 1,
      limit: queryOptions.limit ? Number(queryOptions.limit) : 10,
      search: queryOptions.search || "",
      sortBy: queryOptions.sortBy || "id",
      sortOrder: queryOptions.sortOrder === "DESC" ? "DESC" : "ASC",
      excludeColumns: ["deletedAt"],
      filters: queryOptions.status ? { status: queryOptions.status } : {},
      include: [
        { model: User, as: "owner", attributes: ["id", "name", "email"] },
        { model: User, as: "manager", attributes: ["id", "name", "email"] },
        { model: User, as: "reciver", attributes: ["id", "name", "email"] },
      ],
    };

    const result = await this.projectRepo.paginate(options);
    const mappedData = mapper.mapArray(result.data, Project, ProjectResponseDto);
    return {
      total: result.total,
      totalPages: result.totalPages,
      page: result.page,
      limit: result.limit,
      data: mappedData,
    };
  }
  /**
   * Get projects by owner
   */
  public async getProjectsByOwner(ownerId: number): Promise<ProjectResponseDto[]> {
    const projects = await this.projectRepo.findByOwnerId(ownerId);
    return projects.map((project) =>
      mapper.map(project, Project, ProjectResponseDto)
    );
  }

  /**
   * Get projects by status
   */
  public async getProjectsByStatus(status: string): Promise<ProjectResponseDto[]> {
    const projects = await this.projectRepo.findByStatus(status);
    return projects.map((project) =>
      mapper.map(project, Project, ProjectResponseDto)
    );
  }

  public async getProjectByIdWithAllDetils(projectId:number):Promise<ProjectFullResponseDto>{
    const fullResponce = await this.projectRepo.findByIdWithAllRelations(projectId);
    return mapper.map(fullResponce,Project,ProjectFullResponseDto)
  }
}