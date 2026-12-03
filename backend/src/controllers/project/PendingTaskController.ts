import {Controller,Post,Get,Patch,Delete,Route,Security,Tags,Body,Path,SuccessResponse} from "tsoa";
import { PendingTaskService } from "../../services/project/pendingTask.service";
import { CreatePendingTaskDto } from "../../dtos/pendingTask/CreatePendingTask.dto";
import { UpdatePendingTaskDto } from "../../dtos/pendingTask/UpdatePendingTask.dto";
import { PendingTaskResponseDto } from "../../dtos/pendingTask/PendingTaskResponse.dto";
import { ResponseDto } from "../../dtos/common/ResponseDto";

@Route("projects/{projectId}/pending-tasks")
@Tags("Pending Tasks")
export class PendingTaskController extends Controller {
  constructor(
    private readonly pendingTaskService: PendingTaskService = new PendingTaskService()
  ) {
    super();
  }

  @Security("jwt")
  @Post("")
  @SuccessResponse(201, "Pending task created successfully")
  public async createPendingTask(
    @Path() projectId: number,
    @Body() dto: CreatePendingTaskDto
  ): Promise<ResponseDto<PendingTaskResponseDto | null>> {
    return ResponseDto.ReturnResult(() =>
      this.pendingTaskService.createPendingTask(projectId, dto)
    );
  }

  @Security("jwt")
  @Get("")
  @SuccessResponse(200, "Pending tasks fetched successfully")
  public async getPendingTasks(
    @Path() projectId: number
  ): Promise<ResponseDto<PendingTaskResponseDto[] | null>> {
    return ResponseDto.ReturnResult(() =>
      this.pendingTaskService.getPendingTasksByProjectId(projectId)
    );
  }

  @Security("jwt")
  @Get("{id}")
  @SuccessResponse(200, "Pending task fetched successfully")
  public async getPendingTaskById(
    @Path() projectId: number,
    @Path() id: number
  ): Promise<ResponseDto<PendingTaskResponseDto | null>> {
    return ResponseDto.ReturnResult(() =>
      this.pendingTaskService.getPendingTaskById(id, projectId)
    );
  }

  @Security("jwt")
  @Patch("{id}")
  @SuccessResponse(200, "Pending task updated successfully")
  public async updatePendingTask(
    @Path() projectId: number,
    @Path() id: number,
    @Body() dto: UpdatePendingTaskDto
  ): Promise<ResponseDto<PendingTaskResponseDto | null>> {
    return ResponseDto.ReturnResult(() =>
      this.pendingTaskService.updatePendingTask(id, projectId, dto)
    );
  }

  @Security("jwt")
  @Delete("{id}")
  @SuccessResponse(200, "Pending task deleted successfully")
  public async deletePendingTask(
    @Path() projectId: number,
    @Path() id: number
  ): Promise<ResponseDto<null>> {
    return ResponseDto.ReturnResult(async () => {
      await this.pendingTaskService.deletePendingTask(id, projectId);
      return null;
    });
  }
}

export default PendingTaskController;