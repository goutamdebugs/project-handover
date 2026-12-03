// import {
//   Controller,
//   Post,
//   Route,
//   Security,
//   Tags,
//   Request,
//   SuccessResponse
// } from "tsoa";
// import { Request as ExRequest } from "express";
// import { ResponseDto } from "../../dtos/common/ResponseDto";
// import { UploadedFiles, buildArchitectureFilePayload } from "../../utils/filePayload.util";

// @Route("uploads")
// @Tags("File Uploads")
// export class FileUploadController extends Controller {
  
//   @Security("jwt")
//   @Post("architecture")
//   @SuccessResponse(200, "Architecture files uploaded successfully")
//   public async uploadArchitectureFiles(
//     @Request() req: ExRequest
//   ): Promise<ResponseDto<any>> {
//     return ResponseDto.ReturnResult(async () => {
//       const files = req.files as UploadedFiles;
      
//       const filePayload = buildArchitectureFilePayload(files);
      
//       return {
//         message: "Architecture files uploaded successfully",
//         files: filePayload
//       };
//     });
//   }

//   @Security("jwt")
//   @Post("backup")
//   @SuccessResponse(200, "Backup file uploaded successfully")
//   public async uploadBackupFile(
//     @Request() req: ExRequest
//   ): Promise<ResponseDto<any>> {
//     return ResponseDto.ReturnResult(async () => {
//       const file = req.file;
      
//       if (!file) {
//         throw new Error("No file uploaded");
//       }

//       return {
//         message: "Backup file uploaded successfully",
//         fileName: file.filename
//       };
//     });
//   }
// }

// export default FileUploadController;