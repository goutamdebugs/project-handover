import {
  Controller,
  Post,
  Route,
  Security,
  Tags,
  Request,
  SuccessResponse,
  Middlewares,
  FormField,
} from 'tsoa';
import { Request as ExRequest } from 'express';
import { ResponseDto } from '../../dtos/common/ResponseDto';
import { CreateProjectWithDetailsDto } from '../../dtos/project/CreateProjectWithDetails.dto';
import { ProjectOnboardingService } from '../../services/project/ProjectOnboarding.Service';
import { uploadCombinedFiles } from '../../middlewares/combinedUpload.middleware';
import { UserFriendlyException } from '../../dtos/common/UserFriendlyException';

@Route('projects')
@Tags('Project Onboarding')
export class ProjectOnboardingController extends Controller {
  constructor(private onboardingService = new ProjectOnboardingService()) {
    super();
  }

  @Security('jwt')
  @Post('onboard')
  @Middlewares(uploadCombinedFiles)
  @SuccessResponse(201, 'Project onboarded successfully')
  public async onboardProject(
    @Request() req: ExRequest,
    @FormField() payloadData: string
  ): Promise<ResponseDto<any>> {
    let dto: CreateProjectWithDetailsDto;
    try {
      dto = JSON.parse(payloadData);
    } catch (e) {
      throw new UserFriendlyException('Invalid JSON payload data', 400);
    }

    const files = (req.files as Express.Multer.File[]) || [];
    const currentUserId = (req as any).user?.id;

    return ResponseDto.ReturnResult(() =>
      this.onboardingService.onboardFullProject(dto, files, currentUserId)
    );
  }
}