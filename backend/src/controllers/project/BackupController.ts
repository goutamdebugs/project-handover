import {Controller,Post,
  Get,
  Patch,
  Delete,
  Route,
  Security,
  Tags,
  Path,
  SuccessResponse,
  FormField,
  UploadedFile,
  Request
} from "tsoa";
import { Request as ExRequest, Response as ExResponse } from "express";
import path from "path";
import { BackupService } from "../../services/project/backup.service";
import { BackupResponseDto } from "../../dtos/backup/BackupResponse.dto";
import { ResponseDto } from "../../dtos/common/ResponseDto";
import { CreateBackupDto } from "../../dtos/backup/CreateBackup.dto";
import { UpdateBackupDto } from "../../dtos/backup/UpdateBackup.dto";
import { BACKUP_UPLOAD_DIR } from "../../middlewares/backupUpload.middleware";

@Route("projects/{projectId}/backups")
@Tags("Backups")
export class BackupController extends Controller {
  constructor(
    private readonly backupService: BackupService = new BackupService()
  ) {
    super();
  }

  @Security("jwt")
  @Post("")
  @SuccessResponse(201, "Backup created successfully")
  public async createBackup(
    @Path() projectId: number,
    @FormField() backupType: string,
    @FormField() description?: string,
    @FormField() storageLocationUrl?: string,
    @UploadedFile() fileUpload?: Express.Multer.File
  ): Promise<ResponseDto<BackupResponseDto | null>> {
    
    const dto: CreateBackupDto = {
      backupType,
      description,
      storageLocationUrl,
      fileUpload: fileUpload ? fileUpload.filename : undefined,
    };

    return ResponseDto.ReturnResult(() =>
      this.backupService.createBackup(projectId, dto)
    );
  }

  @Security("jwt")
  @Get("")
  @SuccessResponse(200, "Backups fetched successfully")
  public async getBackups(
    @Path() projectId: number
  ): Promise<ResponseDto<BackupResponseDto[] | null>> {
    return ResponseDto.ReturnResult(() =>
      this.backupService.getBackupsByProjectId(projectId)
    );
  }

  @Security("jwt")
  @Get("{id}")
  @SuccessResponse(200, "Backup fetched successfully")
  public async getBackupById(
    @Path() projectId: number,
    @Path() id: number
  ): Promise<ResponseDto<BackupResponseDto | null>> {
    return ResponseDto.ReturnResult(() =>
      this.backupService.getBackupById(id, projectId)
    );
  }

  @Security("jwt")
  @Patch("{id}")
  @SuccessResponse(200, "Backup updated successfully")
  public async updateBackup(
    @Path() projectId: number,
    @Path() id: number,
    @FormField() backupType?: string,
    @FormField() description?: string,
    @FormField() storageLocationUrl?: string,
    @UploadedFile() fileUpload?: Express.Multer.File
  ): Promise<ResponseDto<BackupResponseDto | null>> {
    
    const dto: UpdateBackupDto = {
      backupType,
      description,
      storageLocationUrl,
      fileUpload: fileUpload ? fileUpload.filename : undefined,
    };

    return ResponseDto.ReturnResult(() =>
      this.backupService.updateBackup(id, projectId, dto)
    );
  }

  @Security("jwt")
  @Delete("{id}")
  @SuccessResponse(200, "Backup deleted successfully")
  public async deleteBackup(
    @Path() projectId: number,
    @Path() id: number
  ): Promise<ResponseDto<null>> {
    return ResponseDto.ReturnResult(async () => {
      await this.backupService.deleteBackup(id, projectId);
      return null;
    });
  }

  @Security("jwt")
  @Get("{id}/download")
  public async downloadFile(
    @Path() projectId: number,
    @Path() id: number,
    @Request() req: ExRequest
  ): Promise<void> {
    const file = await this.backupService.getBackupFile(id, projectId);

    const absolutePath = path.join(BACKUP_UPLOAD_DIR, file.fileName);
    const res = req.res as ExResponse; 

    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${encodeURIComponent(file.fileName)}"`
    );
    
    res.sendFile(absolutePath, (err) => {
      if (err) {
        res.status(404).json({ message: "File not found on disk" });
      }
    });
  }
}

export default BackupController;