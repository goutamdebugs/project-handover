import { AutoMap } from "@automapper/classes";

export class UpdateEmployeeDto {
  @AutoMap()
  name?: string;

  @AutoMap()
  email?: string;
  @AutoMap()
  password?: string;

  @AutoMap()
  role?: string;

}