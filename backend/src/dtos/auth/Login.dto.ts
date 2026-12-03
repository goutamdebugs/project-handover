import { AutoMap } from "@automapper/classes";

export class LoginDto {
  @AutoMap()
  email!: string;

  @AutoMap()
  password!: string;
}