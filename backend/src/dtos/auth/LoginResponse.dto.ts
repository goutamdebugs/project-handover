import { AutoMap } from "@automapper/classes";
import { UserResponseDto } from "./UserResponse.dto";
export class LoginResponseDto {
  @AutoMap()
  token!: string;

  @AutoMap()
  user!: UserResponseDto;
}