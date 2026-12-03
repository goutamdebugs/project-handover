import { UserRepo } from "../../repo/user/userRepo";
import { PaginateOptions } from "../../repo/baseRepo";
import { PaginatedUserResponseDto, UserResponseDto } from "../../dtos/auth/UserResponse.dto";
import { mapper } from "../../mapper";
import User from "../../db/models/auth/User";
import Role from "../../db/models/auth/Role";
import { PermissionItemDto } from "../../dtos/Role&Permissions/PermissionTree.dto";
import { PermissionService } from "../permission/permission.service";
// Removed import UserRole from "../../db/models/UserRole" as it's no longer needed

export class UserService {
  private userRepo: UserRepo;
   private permissionService: PermissionService;

  constructor() {
    this.userRepo = new UserRepo();
     this.permissionService = new PermissionService();
  }

  async getAllUsers(queryOptions: any): Promise<PaginatedUserResponseDto> {
    const options: PaginateOptions = {
      page: queryOptions.page ? Number(queryOptions.page) : 1,
      limit: queryOptions.limit ? Number(queryOptions.limit) : 10,
      search: queryOptions.search || "",
      sortBy: queryOptions.sortBy || "id",
      sortOrder: queryOptions.sortOrder === "DESC" ? "DESC" : "ASC",
      excludeColumns: ["password"], 
      filters: queryOptions.status ? { status: queryOptions.status } : {},
      include: [
        {
          model: Role,
          as: "role",
          required: false,
        },
        {
          model: User,
          as: "manager", 
          required: false,
          attributes: ["id", "name", "email"],
        },
      ],
    };

    const paginated = await this.userRepo.paginate(options);

    const mappedUsers = mapper.mapArray(
      paginated.data as User[],
      User,
      UserResponseDto
    );

    return {
      data: mappedUsers,
      page: paginated.page,
      limit: paginated.limit,
      total: paginated.total,
      totalPages: paginated.totalPages,
    };
  }

  public async getManagers(): Promise<UserResponseDto[]> {
    const managers = await this.userRepo.findManagers();
    return mapper.mapArray(managers as User[], User, UserResponseDto);
  }

  public async getAlluser():Promise<UserResponseDto[]>{
    const users = await this.userRepo.findAll()
    return mapper.mapArray(users,User,UserResponseDto)
  }


  async updateUserPermissions(userId: number, permissions: PermissionItemDto[]): Promise<void> {
    await this.permissionService.updateUserPermissions(userId, permissions);
  }

  // NEW
  async clearUserPermissions(userId: number): Promise<void> {
    await this.permissionService.clearUserPermissions(userId);
  }

}