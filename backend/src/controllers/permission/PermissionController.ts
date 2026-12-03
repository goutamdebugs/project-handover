import { Controller, Get, Path, Route, Security, Tags,Request } from "tsoa";
import { PermissionService } from "../../services/permission/permission.service";
import { ResponseDto } from "../../dtos/common/ResponseDto";
import { PermissionAssignResponseDto } from "../../dtos/Role&Permissions/PermissionResponce.dto";
import { UserPermissionMatrixDto } from "../../dtos/Role&Permissions/UserPermissionMatrix.dto";
import { PermissionItemDto } from "../../dtos/Role&Permissions/PermissionTree.dto";
import { Request as ExRequest } from "express";

@Tags("Permissions")
@Route("permissions")
export class PermissionController extends Controller {
  constructor(
    private readonly permissionService: PermissionService = new PermissionService()
  ) {
    super();
  }

  @Security("jwt")
  @Get("getAllPermission")
  public async getAllPermission(): Promise<ResponseDto<PermissionAssignResponseDto[] | null>> {
    return ResponseDto.ReturnResult(() => this.permissionService.getAllPermission());
  }

  @Security("jwt")
  @Get("getAllPermissionForLogin")
  public async userPermissionForLogin(
    @Request() request : ExRequest
  ): Promise<ResponseDto<any[] | null>> {
    
    const userId = request.user?.id;
    return ResponseDto.ReturnResult(() => this.permissionService.userPermissionForLogin(userId));
  }

  

  // GET /api/permissions/getUserPermissionMatrix/{userId}
  @Security("jwt")
  @Get("getUserPermissionMatrix/{userId}")
  public async getUserPermissionMatrix(
    @Path() userId: number
  ): Promise<ResponseDto<UserPermissionMatrixDto[] | null>> {
    return ResponseDto.ReturnResult(() =>
      this.permissionService.getUserPermissionMatrix(userId)
    );
  }

  @Security("jwt")
  @Get("getRoleNameWithPermission/{RoleName}/permissions")
  public async getRoleWithPermission(
    @Path() RoleName: string
  ): Promise<ResponseDto<PermissionAssignResponseDto[] | null>> {
    return ResponseDto.ReturnResult(() =>
      this.permissionService.getPermissionByRole(RoleName)
    );
  }

  // Flat list of all unique permissions (no tree). Frontend builds tree.
  @Security("jwt")
  @Get("flat")
  public async getFlatPermissions(): Promise<ResponseDto<PermissionItemDto[] | null>> {
    return ResponseDto.ReturnResult(() => this.permissionService.getAllFlatPermissions());
  }

  // Effective permissions of a user (all unique permissions + granted flag)
  @Security("jwt")
  @Get("user-effective/{userId}")
  public async getUserEffectivePermissions(
    @Path() userId: number
  ): Promise<ResponseDto<PermissionItemDto[] | null>> {
    return ResponseDto.ReturnResult(() =>
      this.permissionService.getUserEffectivePermissions(userId)
    );
  }
}