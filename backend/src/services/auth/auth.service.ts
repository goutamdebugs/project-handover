import bcrypt from "bcrypt";
import { UserRepo } from "../../repo/user/userRepo";
import { CreateUserDto } from "../../dtos/auth/CreateUser.dto";
import { LoginDto } from "../../dtos/auth/Login.dto";
import { UserResponseDto } from "../../dtos/auth/UserResponse.dto";
import { LoginResponseDto } from "../../dtos/auth/LoginResponse.dto";
import { UserFriendlyException } from "../../dtos/common/UserFriendlyException";
import { mapper } from "../../mapper";
import User from "../../db/models/auth/User";
import { generateToken } from "../../utils/jwt.util";
import { CreateUserSchema, LoginSchema } from "../../validator/auth.schema";
import { Transaction } from "sequelize";

export class AuthService {
  private userRepo: UserRepo;

  constructor() {
    this.userRepo = new UserRepo();
  }

  public async register(dto: CreateUserDto, transaction?: Transaction): Promise<UserResponseDto> {
    // Validate with Zod using safeParse
    const validation = CreateUserSchema.safeParse(dto);
    if (!validation.success) {
      const message = validation.error.issues
        .map((issue) => issue.message)
        .join(", ");
      throw new UserFriendlyException(message, 400);
    }

    // Check if email already exists
    const existingUser = await this.userRepo.findByEmail(dto.email);
    if (existingUser) {
      throw new UserFriendlyException("Email is already in use", 409);
    }

    // Hash password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(dto.password, saltRounds);

    const userData: CreateUserDto = {
      ...dto,
      password: hashedPassword,
      managerId: dto.managerId ?? null,
    };

    const createdUser = await this.userRepo.createUser(userData,transaction);
    return mapper.map(createdUser, User, UserResponseDto);
  }

  public async login(dto: LoginDto): Promise<LoginResponseDto> {
    // Validate with Zod using safeParse
    const validation = LoginSchema.safeParse(dto);
    if (!validation.success) {
      const message = validation.error.issues
        .map((issue) => issue.message)
        .join(", ");
      throw new UserFriendlyException(message, 400);
    }

    // Find user with role
    const user = await this.userRepo.findByEmailWithRoles(dto.email);
    if (!user) {
      throw new UserFriendlyException("Invalid email or password", 401);
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(dto.password, user.password);
    if (!isPasswordValid) {
      throw new UserFriendlyException("Invalid email or password", 401);
    }

    const mappedUser = mapper.map(user, User, UserResponseDto);
    
    // Updated logic: Since a user now belongs to a single role, we check user.role instead of user.roles array
    const roles = user.role ? [user.role.name] : [];

    // Note: If you want to include permissions in the JWT, you can use the newly suggested 
    // findUserWithRoleAndPermissions method from the Repo layer here.
    const token = generateToken({
      id: user.id,
      email: user.email,
      roles,
    });

    return {
      token,
      user: mappedUser,
    };
  }
}