import { Request, Response, NextFunction } from 'express';
import { ProjectRepo } from '../repo/project/projectRepo';
import { UserFriendlyException } from '../dtos/common/UserFriendlyException';

const projectRepo = new ProjectRepo();

export const checkProjectAccess = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // const projectId = Number(req.params.projectId);
    // const userId = (req as any).user?.id;

    // if (!projectId || Number.isNaN(projectId)) {
    //   throw new UserFriendlyException('Invalid projectId', 400);
    // }

    // if (!userId) {
    //   throw new UserFriendlyException('Unauthorized: User session missing', 401);
    // }

    // const hasAccess = await projectRepo.count({
    //   where: { id: projectId, ownerId: userId },
    // } as any);

    // if (!hasAccess) {
    //   throw new UserFriendlyException(
    //     'Project not found or you do not have access to it',
    //     403
    //   );
    // }
    next();
  } catch (error) {
    
    next(error);
  }
};