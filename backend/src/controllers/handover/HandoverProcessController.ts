import {
  Controller,
  Route,
  Tags,
  Post,
  Patch,
  Get,
  Delete,
  Body,
  Path,
  Query,
  Request,
  Security,
  SuccessResponse,
} from 'tsoa';
import * as express from 'express';
import { ResponseDto } from '../../dtos/common/ResponseDto';
import { CreateHandoverProcessDto } from '../../dtos/handover-process/CreateHandoverProcess.dto';
import { UpdateHandoverProcessDto } from '../../dtos/handover-process/UpdateHandoverProcess.dto';
import { HandoverProcessResponseDto } from '../../dtos/handover-process/HandoverProcessResponse.dto';
import handoverProcessService from '../../services/handover/HandoverProcess.service';
import { UserFriendlyException } from '../../dtos/common/UserFriendlyException';

// ==========================================================
// 1. Project-Specific Controller (Project ID Required)
// ==========================================================
@Route('projects/{projectId}/handover')
@Tags('Handover Process (Project Level)')
export class HandoverProcessController extends Controller {

  @Security('jwt')
  @Get('/')
  @SuccessResponse(200, 'Handover fetched successfully')
  public async getByProject(
    @Path() projectId: number
  ): Promise<ResponseDto<HandoverProcessResponseDto | null>> {
    return ResponseDto.ReturnResult(() =>
      handoverProcessService.getByProject(projectId)
    );
  }

  @Security('jwt')
  @Post('/')
  @SuccessResponse(201, 'Handover created successfully')
  public async create(
    @Path() projectId: number,
    @Body() dto: CreateHandoverProcessDto
  ): Promise<ResponseDto<HandoverProcessResponseDto | null>> {
    return ResponseDto.ReturnResult(() =>
      handoverProcessService.create(projectId, dto)
    );
  }

  @Security('jwt')
  @Patch('{id}')
  @SuccessResponse(200, 'Handover updated successfully')
  public async update(
    @Path() projectId: number,
    @Path() id: number,
    @Body() dto: UpdateHandoverProcessDto
  ): Promise<ResponseDto<HandoverProcessResponseDto | null>> {
    return ResponseDto.ReturnResult(() =>
      handoverProcessService.update(id, dto)
    );
  }

  @Security('jwt')
  @Delete('{id}')
  @SuccessResponse(200, 'Handover deleted successfully')
  public async delete(
    @Path() projectId: number,
    @Path() id: number
  ): Promise<ResponseDto<boolean | null>> {
    return ResponseDto.ReturnResult(async () => {
      await handoverProcessService.delete(id);
      return true;
    });
  }
}

// ==========================================================
// 2. User-Specific Dashboard Controller (No Project ID)
// ==========================================================
@Route('handovers') 
@Tags('Handover Dashboard (User Level)')
export class UserHandoverController extends Controller {

  @Security('jwt')
  @Get('me')
  @SuccessResponse(200, 'My handovers fetched successfully')
  public async getMyHandovers(
    @Request() req: express.Request,
    @Query() role?: 'sender' | 'receiver' | 'reviewer'
  ): Promise<ResponseDto<any>> {
    const userId = (req as any).user?.id;
    if (!userId) throw new UserFriendlyException('Unauthorized', 401);

    return ResponseDto.ReturnResult(() =>
      handoverProcessService.getAllForUser(userId, role)
    );
  }

  /**
   * Get all paginated handovers with filters and sorting (No User Restriction)
   */
  @Security('jwt')
  @Get('paginated') // Changed from 'me/paginated' to 'paginated'
  @SuccessResponse(200, 'All paginated handovers fetched successfully')
  public async getAllHandoversPaginated(
    @Request() req: express.Request,
    @Query() page: number = 1,
    @Query() limit: number = 10,
    @Query() search?: string,
    @Query() status?: string,
    @Query() sortBy: string = 'updatedAt',
    @Query() sortOrder: 'ASC' | 'DESC' = 'DESC'
  ): Promise<ResponseDto<any>> {
    
    // Cap the limit to a maximum of 100
    const cappedLimit = Math.min(limit, 100);

    return ResponseDto.ReturnResult(() =>
      handoverProcessService.getAllPaginated({
        page,
        limit: cappedLimit,
        search,
        status,
        sortBy,
        sortOrder,
      })
    );
  }

  @Security('jwt')
  @Get('me/badges')
  @SuccessResponse(200, 'My badges fetched successfully')
  public async getMyBadges(
    @Request() req: express.Request
  ): Promise<ResponseDto<any>> {
    const userId = (req as any).user?.id;
    if (!userId) throw new UserFriendlyException('Unauthorized', 401);

    return ResponseDto.ReturnResult(() =>
      handoverProcessService.getMyBadgeCounts(userId)
    );
  }

  @Security('jwt')
  @Get('received')
  @SuccessResponse(200, 'Received handovers fetched successfully')
  public async getReceivedHandovers(
    @Request() req: express.Request
  ): Promise<ResponseDto<any>> {
    const userId = (req as any).user?.id;
    if (!userId) throw new UserFriendlyException('Unauthorized', 401);

    return ResponseDto.ReturnResult(() =>
      handoverProcessService.getAllForUser(userId, 'receiver')
    );
  }
}