import { Controller,Get,Post, Put, Delete, Route, Security, Tags, Path, Body, SuccessResponse,} from "tsoa";
import { ResponseDto } from "../../dtos/common/ResponseDto";
import { CreateHandoverChecklistDto } from "../../dtos/handover-checklist/CreateHandoverChecklist.dto";
import { UpdateHandoverChecklistDto } from "../../dtos/handover-checklist/UpdateHandoverChecklist.dto";
import { HandoverChecklistResponseDto } from "../../dtos/handover-checklist/HandoverChecklistResponse.dto";
import handoverChecklistService from "../../services/handover/HandoverChecklist.service";

@Route("projects/{projectId}/handover-checklists")
@Tags("Handover Checklists")
export class HandoverChecklistController extends Controller {
  /**
   * 1. Get all handover checklists for a specific project
   */
  @Security("jwt")
  @Get("/")
  @SuccessResponse(200, "Checklists fetched successfully")
  public async getChecklistsByProject(
    @Path() projectId: number
  ): Promise<ResponseDto<HandoverChecklistResponseDto[] | null>> {
    return ResponseDto.ReturnResult(() =>
      handoverChecklistService.getChecklistsByProject(projectId)
    );
  }

  /**
   * 2. Bulk create handover checklists for a project
   */
  @Security("jwt")
  @Post("/bulk")
  @SuccessResponse(201, "Checklists created successfully")
  public async createChecklists(
    @Path() projectId: number,
    @Body() payload: CreateHandoverChecklistDto[]
  ): Promise<ResponseDto<HandoverChecklistResponseDto[] | null>> {
    return ResponseDto.ReturnResult(() =>
      handoverChecklistService.createChecklists(projectId, payload)
    );
  }

  /**
   * 3. Auto-generate checklist items based on existing project entities
   */
  @Security("jwt")
  @Post("/generate")
  @SuccessResponse(201, "Checklist generated successfully")
  public async generateChecklist(
    @Path() projectId: number
  ): Promise<ResponseDto<HandoverChecklistResponseDto[] | null>> {
    return ResponseDto.ReturnResult(() =>
      handoverChecklistService.generateFromProject(projectId)
    );
  }

  /**
   * 4. Update a specific handover checklist item
   */
  @Security("jwt")
  @Put("{id}")
  @SuccessResponse(200, "Checklist updated successfully")
  public async updateChecklist(
    @Path() projectId: number,
    @Path() id: number,
    @Body() payload: UpdateHandoverChecklistDto
  ): Promise<ResponseDto<HandoverChecklistResponseDto | null>> {
    return ResponseDto.ReturnResult(() =>
      handoverChecklistService.updateChecklist(id, payload)
    );
  }

  /**
   * 5. Delete a handover checklist item
   */
  @Security("jwt")
  @Delete("{id}")
  @SuccessResponse(200, "Checklist deleted successfully")
  public async deleteChecklist(
    @Path() projectId: number,
    @Path() id: number
  ): Promise<ResponseDto<boolean | null>> {
    return ResponseDto.ReturnResult(async () => {
      await handoverChecklistService.deleteChecklist(id);
      return true;
    });
  }
}

export default HandoverChecklistController;