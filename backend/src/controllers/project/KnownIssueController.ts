import {Controller,Post,Get,Patch,Delete,Route,Security,Tags,Body,Path,SuccessResponse} from "tsoa";
import { KnownIssueService } from "../../services/project/knownIssue.service";
import { CreateKnownIssueDto } from "../../dtos/knownIssue/CreateKnownIssue.dto";
import { UpdateKnownIssueDto } from "../../dtos/knownIssue/UpdateKnownIssue.dto";
import { KnownIssueResponseDto } from "../../dtos/knownIssue/KnownIssueResponse.dto";
import { ResponseDto } from "../../dtos/common/ResponseDto";

@Route("projects/{projectId}/known-issues")
@Tags("Known Issues")
export class KnownIssueController extends Controller {
  constructor(
    private readonly knownIssueService: KnownIssueService = new KnownIssueService()
  ) {
    super();
  }

  @Security("jwt")
  @Post("")
  @SuccessResponse(201, "Known issue created successfully")
  public async createKnownIssue(
    @Path() projectId: number,
    @Body() dto: CreateKnownIssueDto
  ): Promise<ResponseDto<KnownIssueResponseDto | null>> {
    return ResponseDto.ReturnResult(() =>
      this.knownIssueService.createKnownIssue(projectId, dto)
    );
  }

  @Security("jwt")
  @Get("")
  @SuccessResponse(200, "Known issues fetched successfully")
  public async getKnownIssues(
    @Path() projectId: number
  ): Promise<ResponseDto<KnownIssueResponseDto[] | null>> {
    return ResponseDto.ReturnResult(() =>
      this.knownIssueService.getKnownIssuesByProjectId(projectId)
    );
  }

  @Security("jwt")
  @Get("{id}")
  @SuccessResponse(200, "Known issue fetched successfully")
  public async getKnownIssueById(
    @Path() projectId: number,
    @Path() id: number
  ): Promise<ResponseDto<KnownIssueResponseDto | null>> {
    return ResponseDto.ReturnResult(() =>
      this.knownIssueService.getKnownIssueById(id, projectId)
    );
  }

  @Security("jwt")
  @Patch("{id}")
  @SuccessResponse(200, "Known issue updated successfully")
  public async updateKnownIssue(
    @Path() projectId: number,
    @Path() id: number,
    @Body() dto: UpdateKnownIssueDto
  ): Promise<ResponseDto<KnownIssueResponseDto | null>> {
    return ResponseDto.ReturnResult(() =>
      this.knownIssueService.updateKnownIssue(id, projectId, dto)
    );
  }

  @Security("jwt")
  @Delete("{id}")
  @SuccessResponse(200, "Known issue deleted successfully")
  public async deleteKnownIssue(
    @Path() projectId: number,
    @Path() id: number
  ): Promise<ResponseDto<null>> {
    return ResponseDto.ReturnResult(async () => {
      await this.knownIssueService.deleteKnownIssue(id, projectId);
      return null;
    });
  }
}

export default KnownIssueController;