import { Router, Request as ExRequest, Response as ExResponse } from "express";
import { asyncHandler } from "../middlewares/asynchandeler";
import { verifyToken } from "../middlewares/authMiddleware";
import { ChecklistNameController } from "../controllers/handover/ChecklistNameController";

export class ChecklistNameRouter {
  public router: Router;
  private controller: ChecklistNameController;

  constructor() {
    this.router = Router();
    this.controller = new ChecklistNameController();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    /**
     * Get all checklist categories
     */
    this.router.get(
      "/",
      verifyToken,
      asyncHandler(async (req: ExRequest, res: ExResponse) => {
        const response = await this.controller.getAllCategories();
        return res.status(200).json(response);
      })
    );

    /**
     * Create a single checklist category
     */
    this.router.post(
      "/",
      verifyToken,
      asyncHandler(async (req: ExRequest, res: ExResponse) => {
        const response = await this.controller.createCategory(req.body);
        return res.status(201).json(response);
      })
    );

    /**
     * Bulk create checklist categories
     */
    this.router.post(
      "/bulk",
      verifyToken,
      asyncHandler(async (req: ExRequest, res: ExResponse) => {
        const response = await this.controller.bulkCreateCategories(req.body);
        return res.status(201).json(response);
      })
    );

    /**
     * Update a checklist category
     */
    this.router.put(
      "/:id",
      verifyToken,
      asyncHandler(async (req: ExRequest, res: ExResponse) => {
        const id = Number(req.params.id);
        const response = await this.controller.updateCategory(id, req.body);
        return res.status(200).json(response);
      })
    );

    /**
     * Delete a checklist category
     */
    this.router.delete(
      "/:id",
      verifyToken,
      asyncHandler(async (req: ExRequest, res: ExResponse) => {
        const id = Number(req.params.id);
        const response = await this.controller.deleteCategory(id);
        return res.status(200).json(response);
      })
    );
  }
}

export default ChecklistNameRouter;