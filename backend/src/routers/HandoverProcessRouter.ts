import { Router, Request as ExRequest, Response as ExResponse } from 'express';
import { asyncHandler } from '../middlewares/asynchandeler';
import { verifyToken } from '../middlewares/authMiddleware';
import { 
  HandoverProcessController, 
  UserHandoverController 
} from '../controllers/handover/HandoverProcessController';

// ========================================================
// 1. User Level Dashboard Router (No Project ID Required)
// ========================================================
export class UserHandoverRouter {
  public router: Router;
  private controller: UserHandoverController;

  constructor() {
    this.router = Router();
    this.controller = new UserHandoverController();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    // GET /api/handovers/me/badges
    this.router.get(
      '/me/badges',
      verifyToken,
      asyncHandler(async (req: ExRequest, res: ExResponse) => {
        const response = await this.controller.getMyBadges(req);
        return res.json(response);
      })
    );

    // GET /api/handovers/me/paginated
   this.router.get(
      '/paginated', // route name if you changed it in controller
      verifyToken,
      asyncHandler(async (req: ExRequest, res: ExResponse) => {
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;
        const search = req.query.search as string | undefined;
        const status = req.query.status as string | undefined;
        
        // Removed the 'role' variable from here
        const sortBy = (req.query.sortBy as string) || 'updatedAt';
        const sortOrder = (req.query.sortOrder as 'ASC' | 'DESC') || 'DESC';

        // Call the controller with exactly 7 arguments
        const response = await this.controller.getAllHandoversPaginated(
          req,
          page,
          limit,
          search,
          status,
          sortBy,
          sortOrder
        );
        
        return res.json(response);
      })
    );
  
    // GET /api/handovers/me?role=...
    this.router.get(
      '/me',
      verifyToken,
      asyncHandler(async (req: ExRequest, res: ExResponse) => {
        const role = req.query.role as 'sender' | 'receiver' | 'reviewer' | undefined;
        const response = await this.controller.getMyHandovers(req, role);
        return res.json(response);
      })
    );

    // GET /api/handovers/received
    this.router.get(
      '/received',
      verifyToken,
      asyncHandler(async (req: ExRequest, res: ExResponse) => {
        const response = await this.controller.getReceivedHandovers(req);
        return res.json(response);
      })
    );
  }
}

// ========================================================
// 2. Project Level Router (Project ID Required)
// ========================================================
export class HandoverProcessRouter {
  public router: Router;
  private controller: HandoverProcessController;

  constructor() {
    this.router = Router({ mergeParams: true });
    this.controller = new HandoverProcessController();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    // GET /api/projects/:projectId/handover
    this.router.get(
      '/',
      verifyToken,
      asyncHandler(async (req: ExRequest, res: ExResponse) => {
        const projectId = Number(req.params.projectId);
        const response = await this.controller.getByProject(projectId);
        return res.json(response);
      })
    );

    // POST /api/projects/:projectId/handover
    this.router.post(
      '/',
      verifyToken,
      asyncHandler(async (req: ExRequest, res: ExResponse) => {
        const projectId = Number(req.params.projectId);
        const response = await this.controller.create(projectId, req.body);
        return res.status(201).json(response);
      })
    );

    // PATCH /api/projects/:projectId/handover/:id
    this.router.patch(
      '/:id',
      verifyToken,
      asyncHandler(async (req: ExRequest, res: ExResponse) => {
        const projectId = Number(req.params.projectId);
        const id = Number(req.params.id);
        const response = await this.controller.update(projectId, id, req.body);
        return res.json(response);
      })
    );

    // DELETE /api/projects/:projectId/handover/:id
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