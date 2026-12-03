import { Controller, Route, Tags, Post, Body, SuccessResponse, Security, Put, Path, Delete, Get } from "tsoa";
import { ResponseDto } from "../../dtos/common/ResponseDto";
import { RoleService } from "../../services/role/roleService";
import { CreateRoleWithPermissionsDto } from "../../dtos/Role&Permissions/CreateRole.dto";
import { RoleWithPermissionsResponseDto } from "../../dtos/Role&Permissions/RoleResponce.dto";
import { RoleResponseDto } from "../../dtos/auth/UserResponse.dto";

@Route("role")
@Tags("Role")
export class RoleController extends Controller {
  constructor(private readonly roleService: RoleService = new RoleService()) {
    super();
  }
  
  @Security("jwt")
  @Get("getAllRole")
  public async getAllRoles(): Promise<
    ResponseDto<RoleResponseDto[] | null>
  > {
    return ResponseDto.ReturnResult(() =>
      this.roleService.getAllRoles()
    );
  }


  @Security("jwt")
  @Get("getAllRoleWithPermissions")
  @SuccessResponse(200, "Roles with permissions retrieved successfully")
  public async getAllRolesWithPermissions(): Promise<
    ResponseDto<RoleWithPermissionsResponseDto[] | null>
  > {
    return ResponseDto.ReturnResult(() =>
      this.roleService.getAllRolesWithPermissions()
    );
  }

  /**
   * Create a new role with permissions
   */
  @Security("jwt")
  @Post("create")
  @SuccessResponse(201, "Role created successfully")
  public async createRole(
    @Body() dto: CreateRoleWithPermissionsDto
  ): Promise<ResponseDto<any>> {
    // You can replace <any> with <RoleResponceDto> if defined in your dtos
    return ResponseDto.ReturnResult(() => this.roleService.createRoleWithPermissions(dto));
  }

  @Security("jwt")
  @Put("{roleName}/permissions")
  @SuccessResponse(200, "Role permissions updated")
  public async updateRolePermissions(
    @Path() roleName: string,
    @Body() body: { permissions: string[] }
  ): Promise<ResponseDto<null>> {
    return ResponseDto.ReturnResult(async () => {
      await this.roleService.updateRolePermissions(roleName, body.permissions);
      return null;
    });
  }

  @Security("jwt")
  @Delete("{roleName}/permissions/{permissionName}")
  @SuccessResponse(200, "Role permission removed")
  public async deleteRolePermission(
    @Path() roleName: string,
    @Path() permissionName: string
  ): Promise<ResponseDto<null>> {
    return ResponseDto.ReturnResult(async () => {
      await this.roleService.deleteRolePermission(roleName, permissionName);
      return null;
    });
  }
}