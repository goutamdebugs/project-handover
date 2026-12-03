import { Controller, Route, Tags, Post, Patch, Get, Delete, Path, Request, Security, SuccessResponse, Middlewares, FormField } from 'tsoa';
import { Request as ExRequest } from 'express';
import { ResponseDto } from '../../dtos/common/ResponseDto';
import { OthersResponseDto } from '../../dtos/others/OthersResponse.dto';
import othersService from '../../services/project/others.service';
import { uploadCombinedFiles } from '../../middlewares/combinedUpload.middleware';

@Route('projects/{projectId}/others')
@Tags('Project Others')
export class OthersController extends Controller {

  @Security('jwt')
  @Get('/')
  @SuccessResponse(200, 'Records fetched successfully')
  public async getByProject(
    @Path() projectId: number
  ): Promise<ResponseDto<OthersResponseDto[]|null>> {
    return ResponseDto.ReturnResult(() =>
      othersService.getOthersByProjectId(projectId)
    );
  }

  @Security('jwt')
  @Get('{id}')
  @SuccessResponse(200, 'Record fetched successfully')
  public async getById(
    @Path() projectId: number,
    @Path() id: number
  ): Promise<ResponseDto<OthersResponseDto|null>> {
    // Passed projectId for security validation
    return ResponseDto.ReturnResult(() => othersService.getById(id, projectId));
  }

  @Security('jwt')
  @Post('/')
  @Middlewares(uploadCombinedFiles)
  @SuccessResponse(201, 'Record created successfully')
  public async create(
    @Path() projectId: number,
    @Request() req: ExRequest,
    @FormField() title: string,
    @FormField() description: string
  ): Promise<ResponseDto<OthersResponseDto|null>> {
    const files = (req.files as Express.Multer.File[]) || [];
    const singleFile = files.length > 0 ? files[0] : undefined;
    const dto = { title, description };

    return ResponseDto.ReturnResult(() =>
      othersService.create(projectId, dto, singleFile)
    );
  }

  @Security('jwt')
  @Patch('{id}')
  @Middlewares(uploadCombinedFiles)
  @SuccessResponse(200, 'Record updated successfully')
  public async update(
    @Path() projectId: number,
    @Path() id: number,
    @Request() req: ExRequest,
    @FormField() title: string,
    @FormField() description: string
  ): Promise<ResponseDto<OthersResponseDto|null>> {
    const files = (req.files as Express.Multer.File[]) || [];
    const singleFile = files.length > 0 ? files[0] : undefined;
    const dto = { title, description };

    // Passed projectId for security validation
    return ResponseDto.ReturnResult(() =>
      othersService.update(id, projectId, dto, singleFile)
    );
  }

  @Security('jwt')
  @Delete('{id}')
  @SuccessResponse(200, 'Record deleted successfully')
  public async delete(
    @Path() projectId: number,
    @Path() id: number
  ): Promise<ResponseDto<boolean|null>> {
    // Passed projectId for security validation
    return ResponseDto.ReturnResult(() => othersService.delete(id, projectId));
  }
}