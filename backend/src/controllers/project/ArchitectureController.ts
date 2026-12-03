import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Route,
  Security,
  Tags,
  Path,
  Request,
  SuccessResponse,
  Middlewares,
  FormField,
  UploadedFile,
} from "tsoa";
import { Request as ExRequest, Response as ExResponse } from "express";
import path from "path";

import { ArchitectureService } from "../../services/project/architecture.service";
import { ArchitectureResponseDto } from "../../dtos/architecture/ArchitectureResponse.dto";
import { ResponseDto } from "../../dtos/common/ResponseDto";
import { uploadArchitectureFiles, UPLOAD_DIR } from "../../middlewares/upload.middleware";
import { checkProjectAccess } from "../../middlewares/projectAccess.middleware";
import {
  buildArchitectureFilePayload,
  generateDownloadFileName
} from "../../utils/filePayload.util";

@Route("projects/{projectId}/architecture")
@Tags("Architecture")
export class ArchitectureController extends Controller {
  constructor(
    private readonly architectureService: ArchitectureService = new ArchitectureService()
  ) {
    super();
  }

  @Security("jwt")
  @Middlewares(checkProjectAccess, uploadArchitectureFiles)
  @Post("")
  @SuccessResponse(201, "Architecture created successfully")
  public async createArchitecture(
    @Path() projectId: number,
    @FormField() architectureName: string,
    @UploadedFile() fileUpload: Express.Multer.File,
    @Request() req: ExRequest
  ): Promise<ResponseDto<ArchitectureResponseDto | null>> {
    const file = req.file; 
    const filePayload = buildArchitectureFilePayload(file) || {};

    return ResponseDto.ReturnResult(() =>
      this.architectureService.createArchitecture(projectId, {
        architectureName,
        ...filePayload,
      })
    );
  }

  @Security("jwt")
  @Middlewares(checkProjectAccess)
  @Get("")
  @SuccessResponse(200, "Architectures fetched successfully")
  public async getArchitectures(
    @Path() projectId: number
  ): Promise<ResponseDto<ArchitectureResponseDto[] | null>> {
    return ResponseDto.ReturnResult(() =>
      this.architectureService.getArchitectureByProjectId(projectId)
    );
  }

  @Security("jwt")
  @Middlewares(checkProjectAccess, uploadArchitectureFiles)
  @Patch("{id}")
  @SuccessResponse(200, "Architecture updated successfully")
  public async updateArchitecture(
    @Path() projectId: number,
    @Path() id: number,
    @Request() req: ExRequest,
    @FormField() architectureName?: string,
    @UploadedFile() fileUpload?: Express.Multer.File
  ): Promise<ResponseDto<ArchitectureResponseDto | null>> {
    const file = req.file;
    const filePayload = buildArchitectureFilePayload(file) || {};

    return ResponseDto.ReturnResult(() =>
      this.architectureService.updateArchitecture(id, {
        architectureName,
        ...filePayload,
      })
    );
  }

  @Security("jwt")
  @Middlewares(checkProjectAccess)
  @Delete("{id}")
  @SuccessResponse(200, "Architecture deleted successfully")
  public async deleteArchitecture(
    @Path() projectId: number,
    @Path() id: number
  ): Promise<ResponseDto<null>> {
    return ResponseDto.ReturnResult(async () => {
      await this.architectureService.deleteArchitecture(id);
      return null;
    });
  }

  @Security("jwt")
  @Middlewares(checkProjectAccess)
  @Patch("{id}/restore")
  @SuccessResponse(200, "Architecture restored successfully")
  public async restoreArchitecture(
    @Path() projectId: number,
    @Path() id: number
  ): Promise<ResponseDto<null>> {
    return ResponseDto.ReturnResult(async () => {
      await this.architectureService.restoreArchitecture(id);
      return null;
    });
  }

  @Security("jwt")
  @Middlewares(checkProjectAccess)
  @Get("{id}/download")
  public async downloadFile(
    @Path() projectId: number,
    @Path() id: number,
    @Request() req: ExRequest
  ): Promise<void> {
    
    const fileInfo = await this.architectureService.getArchitectureFile(id);

    const absolutePath = path.join(UPLOAD_DIR, fileInfo.physicalFileName);
    const res = req.res as ExResponse;

    const downloadName = generateDownloadFileName(fileInfo.architectureName, fileInfo.physicalFileName);

    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${encodeURIComponent(downloadName)}"`
    );
    
    res.sendFile(absolutePath, (err) => {
      if (err) {
        if (!res.headersSent) {
          res.status(404).json({ message: "File not found on disk" });
        }
      }
    });
  }
}

export default ArchitectureController;