import {Controller,Post,Get,Patch,Delete,Route,Security,Tags,Body,Path,Request, SuccessResponse, Middlewares,Res,}from "tsoa";
import { RepositoryService } from "../../services/project/repository.service";
import { CreateRepositoryDto } from "../../dtos/repository/CreateRepository.dto";
import { UpdateRepositoryDto } from "../../dtos/repository/UpdateRepository.dto";
import { RepositoryResponseDto } from "../../dtos/repository/RepositoryResponse.dto";
import { ResponseDto } from "../../dtos/common/ResponseDto";

@Route("projects/{projectId}/repository")
@Tags("Repository")
export class RepositoryController extends Controller {
  constructor(
    private readonly repositoryService: RepositoryService = new RepositoryService()
  ) {
    super();
  }

  @Security("jwt")
  @Post("")
  @SuccessResponse(201, "Repository created successfully")
  public async createRepository(
    @Path() projectId: number,
    @Body() dto: CreateRepositoryDto
  ): Promise<ResponseDto<RepositoryResponseDto | null>> {
    return ResponseDto.ReturnResult(() =>
      this.repositoryService.createRepository(projectId, dto)
    );
  }

  @Security("jwt")
  @Get("")
  @SuccessResponse(200, "Repository fetched successfully")
  public async getRepository(
    @Path() projectId: number
  ): Promise<ResponseDto<RepositoryResponseDto | null>> {
    return ResponseDto.ReturnResult(() =>
      this.repositoryService.getRepositoryByProjectId(projectId)
    );
  }

  @Security("jwt")
  @Patch("")
  @SuccessResponse(200, "Repository updated successfully")
  public async updateRepository(
    @Path() projectId: number,
    @Body() dto: UpdateRepositoryDto
  ): Promise<ResponseDto<RepositoryResponseDto | null>> {
    return ResponseDto.ReturnResult(() =>
      this.repositoryService.updateRepository(projectId, dto)
    );
  }

  @Security("jwt")
  @Delete("")
  @SuccessResponse(200, "Repository deleted successfully")
  public async deleteRepository(
    @Path() projectId: number
  ): Promise<ResponseDto<null>> {
    return ResponseDto.ReturnResult(async () => {
      await this.repositoryService.deleteRepository(projectId);
      return null;
    });
  }

  @Security("jwt")
  @Patch("restore")
  @SuccessResponse(200, "Repository restored successfully")
  public async restoreRepository(
    @Path() projectId: number
  ): Promise<ResponseDto<null>> {
    return ResponseDto.ReturnResult(async () => {
      await this.repositoryService.restoreRepository(projectId);
      return null;
    });
  }
}

export default RepositoryController;