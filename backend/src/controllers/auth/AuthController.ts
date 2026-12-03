import { Controller, Route, Tags, Post, Body, SuccessResponse, Get, Security } from "tsoa";

import { ResponseDto } from "../../dtos/common/ResponseDto";
import { AuthService } from "../../services/auth/auth.service";
import { CreateUserDto } from "../../dtos/auth/CreateUser.dto";
import { LoginDto } from "../../dtos/auth/Login.dto";
import { UserResponseDto } from "../../dtos/auth/UserResponse.dto";
import { LoginResponseDto } from "../../dtos/auth/LoginResponse.dto";
import { CreateUserWithPermissionsDto, UserOnboardingService } from "../../services/user/user-onboarding.service";

@Route("auth")
@Tags("Auth")
export class AuthController extends Controller {
  constructor(
    private readonly authService: AuthService = new AuthService(),
    private readonly userOnboardingService : UserOnboardingService =new UserOnboardingService()
  ) {
    super();
  }

  /**
   * Register a new user
   */
 @Security("jwt") 
  @Post("register")
  @SuccessResponse(201, "User registered successfully")
  public async register(
    @Body() dto: CreateUserDto
  ): Promise<ResponseDto<UserResponseDto | null>> {
    return ResponseDto.ReturnResult(() => this.authService.register(dto));
  }

  /**
   * Login user and return JWT token
   */
  @Post("login")
  @SuccessResponse(200, "Login successful")
  public async login(
    @Body() dto: LoginDto
  ): Promise<ResponseDto<LoginResponseDto | null>> {
    return ResponseDto.ReturnResult(() => this.authService.login(dto));
  }

  @SuccessResponse("201", "Created")
  @Post("register-with-permissions")
  public async registerWithPermission(
    @Body() requestBody: CreateUserWithPermissionsDto
  ): Promise<ResponseDto<UserResponseDto|null>> {

    this.setStatus(201); 
    return ResponseDto.ReturnResult(() =>
      this.userOnboardingService.registerUserWithPermissions(requestBody)
    );
  }
}