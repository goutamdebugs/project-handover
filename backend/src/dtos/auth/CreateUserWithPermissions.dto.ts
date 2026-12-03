
import { CreateUserDto } from "./CreateUser.dto";

export interface PermissionItemDto {
  permissionName: string;
  isGranted?: boolean; 
}

export interface CreateUserWithPermissionsDto extends CreateUserDto {
  permissions?: PermissionItemDto[];
}