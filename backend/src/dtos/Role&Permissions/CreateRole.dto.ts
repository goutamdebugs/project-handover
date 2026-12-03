export class CreateRoleWithPermissionsDto {
  name!: string;
  description?: string;
  permissions!: string[]; 
}