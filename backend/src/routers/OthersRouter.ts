import { Router, Request as ExRequest, Response as ExResponse } from 'express';
import { asyncHandler } from '../middlewares/asynchandeler';
import { verifyToken } from '../middlewares/authMiddleware';
import { uploadCombinedFiles } from '../middlewares/combinedUpload.middleware';
import { OthersController } from '../controllers/project/OthersController';

export class OthersRouter {
  public router: Router;
  private controller: OthersController;

  constructor() {
    this.router = Router({ mergeParams: true });
    this.controller = new OthersController();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    // GET /api/projects/:projectId/others (FETCH ALL BY PROJECT)
    this.router.get(
      '/',
      verifyToken,
      asyncHandler(async (req: ExRequest, res: ExResponse) => {
        const projectId = Number(req.params.projectId);
        const response = await this.controller.getByProject(projectId);
        return res.json(response);
      })
    );

    // GET /api/projects/:projectId/others/:id (FETCH BY ID)
    this.router.get(
      '/:id',
      verifyToken,
      asyncHandler(async (req: ExRequest, res: ExResponse) => {
        const projectId = Number(req.params.projectId);
        const id = Number(req.params.id);
        
        const response = await this.controller.getById(projectId, id);
        return res.json(response);
      })
    );

    // POST /api/projects/:projectId/others
    this.router.post(
      '/',
      verifyToken,
      uploadCombinedFiles,
      asyncHandler(async (req: ExRequest, res: ExResponse) => {
        const projectId = Number(req.params.projectId);
        const { title, description } = req.body;
        
        const response = await this.controller.create(
          projectId, 
          req, 
          title, 
          description
        );
        return res.status(201).json(response);
      })
    );

    // PATCH /api/projects/:projectId/others/:id
    this.router.patch(
      '/:id',
      verifyToken,
      uploadCombinedFiles,
      asyncHandler(async (req: ExRequest, res: ExResponse) => {
        const projectId = Number(req.params.projectId);
        const id = Number(req.params.id);
        const { title, description } = req.body;

        const response = await this.controller.update(
          projectId, 
          id, 
          req, 
          title, 
          description
        );
        return res.json(response);
      })
    );

    // DELETE /api/projects/:projectId/others/:id
    this.router.delete(
      '/:id',
      verifyToken,
      asyncHandler(async (req: ExRequest, res: ExResponse) => {
        const projectId = Number(req.params.projectId);
        const id = Number(req.params.id);
        
        const response = await this.controller.delete(projectId, id);
        return res.json(response);
      })
    );
  }
}

export default OthersRouter;