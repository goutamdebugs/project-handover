import {
  Controller,
  Get,
  Route,
  Tags,
  Security,
  Query,
  SuccessResponse,
  Put,
  Path,
  Body,
  Delete,
} from "tsoa";
import { UserService } from "../../services/user/UserService";
import { ResponseDto } from "../../dtos/common/ResponseDto";
import { UserResponseDto } from "../../dtos/auth/UserResponse.dto";
import { UpdateUserPermissionsDto } from "../../dtos/Role&Permissions/UpdateUserPermissions.dto";

@Route("users")
@Tags("Users")
export class UserController extends Controller {
  constructor(private readonly userService: UserService = new UserService()) {
    super();
  }

  // @Security("jwt")
  @Get("allUserPaginate")
  @SuccessResponse(200, "Users retrieved successfully")
  public async getAllUsers(
    @Query() page?: number,
    @Query() limit?: number,
    @Query() search?: string,
    @Query() sortBy?: string,
    @Query() sortOrder?: "ASC" | "DESC",
    @Query() status?: string
  ): Promise<ResponseDto<any>> {
    const queryOptions = {
      page,
      limit,
      search,
      sortBy,
      sortOrder,
      status,
    };

    return ResponseDto.ReturnResult(() =>
      this.userService.getAllUsers(queryOptions)
    );
  }
   @Get("managers")
  @Security("jwt")
  @SuccessResponse(200, "Managers retrieved successfully")
  public async getManagers(): Promise<ResponseDto<UserResponseDto[] | null>> {
    return ResponseDto.ReturnResult(() => this.userService.getManagers());
  }

  // @Get("users")
  @Security("jwt")
  @SuccessResponse(200, "Managers retrieved successfully")
  public async getUserNoPagi(): Promise<ResponseDto<UserResponseDto[] | null>> {
    return ResponseDto.ReturnResult(() => this.userService.getAlluser());
  }

  @Security("jwt")
  @Put("{userId}/permissions")
  @SuccessResponse(200, "User permissions updated")
  public async updateUserPermissions(
    @Path() userId: number,
    @Body() body: UpdateUserPermissionsDto
  ): Promise<ResponseDto<null>> {
    return ResponseDto.ReturnResult(async () => {
      await this.userService.updateUserPermissions(userId, body.permissions);
      return null;
    });
  }

  @Security("jwt")
  @Delete("{userId}/permissions")
  @SuccessResponse(200, "User permissions cleared")
  public async clearUserPermissions(
    @Path() userId: number
  ): Promise<ResponseDto<null>> {
    return ResponseDto.ReturnResult(async () => {
      await this.userService.clearUserPermissions(userId);
      return null;
    });
  }
}