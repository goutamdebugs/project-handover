import { WhereOptions, Op, Transaction } from "sequelize";
import { BaseRepo } from "../baseRepo";
import User from "../../db/models/auth/User";
import Role from "../../db/models/auth/Role";
import PermissionAssign from "../../db/models/auth/PermissionAssign";
import { CreateUserDto } from "../../dtos/auth/CreateUser.dto";
import { UserFriendlyException } from "../../dtos/common/UserFriendlyException";

export class UserRepo extends BaseRepo<User> {
  constructor() {
    super(User);
  }

  async findByEmail(email: string): Promise<User | null> {
    return await this.model.findOne({
      where: { email } as WhereOptions<User>,
    });
  }

async createUser(createUserDto: CreateUserDto, transaction?: Transaction): Promise<User> {
    const { role, managerId, ...userData } = createUserDto;

    if (!role) {
      throw new UserFriendlyException("Role is required", 400);
    }
    
    const roleRecord = await Role.findOne({
      where: { name: { [Op.iLike]: role } },
      transaction
    });

    if (!roleRecord) {
      throw new UserFriendlyException(`Role "${role}" not found`, 404);
    }

    const validManagerId = managerId && Number(managerId) > 0 ? managerId : null;
    if (validManagerId) {
      const managerExists = await this.model.findByPk(validManagerId, { transaction });
      if (!managerExists) {
        throw new UserFriendlyException(`Manager not found`, 404);
      }
    }

    const user = await this.model.create({
      ...userData,
      managerId: validManagerId,
      roleId: roleRecord.id,
    }, { transaction }); 
    await user.reload({
      include: [
        {
          model: Role,
          as: "role", 
          attributes: ["id", "name"],
        },
      ],
      transaction
    });

    return user;
}

  async findByEmailWithRoles(email: string): Promise<User | null> {
    return await this.model.findOne({
      where: { email } as WhereOptions<User>,
      include: [
        { 
          model: Role, 
          as: "role"
        }
      ],
    });
  }

  async findManagers(): Promise<User[]> {
    const managerRole = await Role.findOne({
      where: { name: { [Op.iLike]: "Manager" } },
    });

    if (!managerRole) {
      throw new UserFriendlyException("Manager role not found in system", 404);
    }

    return await this.model.findAll({
      where: { roleId: managerRole.id } as WhereOptions<User>, 
      include: [
        {
          model: Role,
          as: "role", 
        },
      ],
    });
  }

  async findUserWithRoleAndPermissions(id: number): Promise<User | null> {
    return await this.model.findByPk(id, {
      include: [
        {
          model: Role,
          as: "role",
          include: [
            {
              model: PermissionAssign,
              as: "permissions",
              where: { isGranted: true },
              required: false
            }
          ]
        }
      ]
    });
  }
  async findByIdWithRole(id: number): Promise<User | null> {
  return await this.model.findByPk(id, {
    include: ["role"]
  });
}
}