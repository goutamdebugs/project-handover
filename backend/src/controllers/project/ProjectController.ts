import {Controller,Post,Get,Put,Delete,Route,Security,Tags,Body,Path,Query,SuccessResponse,Request
} from "tsoa";
import { ProjectService } from "../../services/project/project.service";
import { CreateProjectDto } from "../../dtos/project/CreateProject.dto";
import { UpdateProjectDto } from "../../dtos/project/UpdateProject.dto";
import { ProjectResponseDto } from "../../dtos/project/ProjectResponse.dto";
import { ResponseDto } from "../../dtos/common/ResponseDto";
import { Request as ExRequest } from "express";
import { ProjectFullResponseDto } from "../../dtos/project/ProjectFullResponse.dto";
@Route("project")
@Tags("Project")
export class ProjectController extends Controller {
  constructor(private readonly projectService: ProjectService = new ProjectService()) {
    super();
  }
  
 @Security("jwt")
  @Post("")
  @SuccessResponse(201, "Project created successfully")
  public async createProject(
    @Body() dto: CreateProjectDto,
    @Request() req: ExRequest
  ): Promise<ResponseDto<ProjectResponseDto | null>> {
    const currentUserId = (req.user as any)?.id;
    if (!currentUserId) {
      throw new Error("Unauthorized: User ID is missing in token");
    }

    return ResponseDto.ReturnResult(() => 
      this.projectService.createProject(dto, currentUserId as number)
    );
  }

  @Security("jwt")
  @Get("")
  @SuccessResponse(200, "Projects retrieved successfully")
  public async getAllProjects(): Promise<ResponseDto<ProjectResponseDto[] | null>> {

    return ResponseDto.ReturnResult(() => this.projectService.getAllProjects());
  }

  @Security("jwt")
  @Get("{id}")
  @SuccessResponse(200, "Project retrieved successfully")
  public async getProjectById(
    @Path() id: number
  ): Promise<ResponseDto<ProjectResponseDto | null>> {
    return ResponseDto.ReturnResult(() => this.projectService.getProjectById(id));
  }

  @Security("jwt")
  @Get("owner/{ownerId}")
  @SuccessResponse(200, "Projects retrieved successfully")
  public async getProjectsByOwner(
    @Path() ownerId: number
  ): Promise<ResponseDto<ProjectResponseDto[] | null>> {
    return ResponseDto.ReturnResult(() =>
      this.projectService.getProjectsByOwner(ownerId)
    );
  }

  @Security("jwt")
  @Get("status")
  @SuccessResponse(200, "Projects retrieved successfully")
  public async getProjectsByStatus(
    @Query() status: string
  ): Promise<ResponseDto<ProjectResponseDto[] | null>> {
    return ResponseDto.ReturnResult(() =>
      this.projectService.getProjectsByStatus(status)
    );
  }

  @Security("jwt")
  @Put("{id}")
  @SuccessResponse(200, "Project updated successfully")
  public async updateProject(
    @Path() id: number,
    @Body() dto: UpdateProjectDto
  ): Promise<ResponseDto<ProjectResponseDto | null>> {
    return ResponseDto.ReturnResult(() =>
      this.projectService.updateProject(id, dto)
    );
  }

  @Security("jwt")
  @Delete("{id}")
  @SuccessResponse(200, "Project deleted successfully")
  public async deleteProject(
    @Path() id: number
  ): Promise<ResponseDto<boolean | null>> {
    return ResponseDto.ReturnResult(() => this.projectService.deleteProject(id));
  }


  @Security("jwt")
@Get("paginated")
@SuccessResponse(200, "Projects retrieved successfully")
public async getAllProjectsPaginated(
  @Query() page?: number,
  @Query() limit?: number,
  @Query() search?: string,
  @Query() sortBy?: string,
  @Query() sortOrder?: "ASC" | "DESC",
  @Query() status?: string
): Promise<ResponseDto<any>> {
  const queryOptions = { page, limit, search, sortBy, sortOrder, status };
  return ResponseDto.ReturnResult(() =>
    this.projectService.getAllProjectsPaginated(queryOptions)
  );
}

@Security("jwt")
  @Get("{projectId}/full-details")
  @SuccessResponse(200, "Project full details fetched successfully")
  public async getProjectFullDetails(
    @Path() projectId: number
  ): Promise<ResponseDto<ProjectFullResponseDto | null>> {
    
    return ResponseDto.ReturnResult(() =>
      this.projectService.getProjectByIdWithAllDetils(projectId)
    );
    
  }

}