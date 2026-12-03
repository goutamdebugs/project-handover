import { Router } from "express";
import { asyncHandler } from "../middlewares/asynchandeler";
import { verifyToken } from "../middlewares/authMiddleware";
import { permissionMiddleware } from "../middlewares/permissionMiddleware";
import { AuthController } from "../controllers/auth/AuthController";


export class AuthRouter {
  public router: Router;
  private controller: AuthController;

  constructor() {
    this.router = Router();
    this.controller = new AuthController(); 
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.router.post(
      "/register",
      verifyToken,
      permissionMiddleware("Auth.User.Create"),
      asyncHandler(async (req, res) => {
        const response = await this.controller.register(req.body);
        return res.json(response);
      })
    );

    this.router.post(
      "/login",
      asyncHandler(async (req, res) => {
        const response = await this.controller.login(req.body);
        return res.json(response);
      })
    );

    this.router.post("/register-with-permissions",
      permissionMiddleware("Auth.User.Create"),
      asyncHandler(async(req,res)=>{
        const dto = req.body;
        const response = await this.controller.registerWithPermission(dto)
        return res.status(201).json(response);
      })
    )

 
  }
}