import { Model, ModelCtor } from "sequelize-typescript"
import { WhereOptions,Op, Includeable, Transaction } from "sequelize";

export interface PaginateOptions {
  page?: number;
  limit?: number;
  search?: string;
  filters?: Record<string, any>;
  excludeColumns?: string[];
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
  include?:Includeable | Includeable[];
   searchableAssociations?: string[];
}

export abstract class BaseRepo<T extends Model> {
  protected model: ModelCtor<T>;

  constructor(model: ModelCtor<T>) {
    this.model = model;
  }

  async findAll(): Promise<T[]> {
    try {
      return await this.model.findAll({
        order: [['createdAt', 'DESC']]
      });
    } catch (error) {
      throw new Error("Failed to get data in repo");
    }
  }

  async findById(id: number): Promise<T | null> {
    return await this.model.findByPk(id);
  }

  async create(data: any, transaction?:Transaction): Promise<T> {
    return await this.model.create(data, {transaction});
  }

  async update(id: number, data: any): Promise<boolean> {
    const [affectedCount] = await this.model.update(data, { where: { id } as any });
    return affectedCount > 0;
  }

  async delete(id: number): Promise<boolean> {
    const affectedCount = await this.model.destroy({ where: { id } as any });
    return affectedCount > 0;
  }

  async bulkCreate(data: Partial<T>[], transaction?: Transaction): Promise<T[]> {
  return await this.model.bulkCreate(data as any, { transaction });
}

async updateById(id: number, data: Partial<any>, transaction?: Transaction): Promise<T> {
    const record = await this.model.findByPk(id, { transaction });
    
    if (!record) {
      throw new Error(`Record with ID ${id} not found`);
    }
    return await record.update(data, { transaction });
  }

async paginate(options: PaginateOptions) {
  const {
    page = 1,
    limit = 10,
    search,
    filters = {},
    excludeColumns = [],
    sortBy = "id",
    sortOrder = "ASC",
    include = [],
    searchableAssociations = [], 
  } = options;

  const offset = (page - 1) * limit;
  const whereClause: any = { ...filters };

  if (search) {
    const attributes = this.model.getAttributes();
    const searchableColumns = Object.keys(attributes).filter((key) => {
      if (excludeColumns.includes(key)) return false;
      const dataType = attributes[key]?.type?.constructor?.name;
      return dataType
        ? ["STRING", "TEXT", "CHAR", "INTEGER", "UUID"].includes(dataType)
        : false;
    });

    const orConditions: any[] = [];

    // 1. Main model columns search (existing logic)
    if (searchableColumns.length > 0) {
      const isNumericSearch = !isNaN(Number(search));
      searchableColumns.forEach((col) => {
        const dataType = attributes[col]?.type?.constructor?.name;
        if (dataType === "INTEGER" && isNumericSearch) {
          orConditions.push({ [col]: Number(search) });
        } else if (dataType && ["STRING", "TEXT", "CHAR"].includes(dataType)) {
          orConditions.push({ [col]: { [Op.iLike]: `%${search}%` } });
        } else if (dataType === "UUID" && search.length === 36) {
          orConditions.push({ [col]: search });
        }
      });
    }

    // 2. Associated model columns search (only if provided)
    if (searchableAssociations.length > 0) {
      searchableAssociations.forEach((assocField) => {
        // assocField format: "project.name" or "sender.name"
        orConditions.push({
          [`$${assocField}$`]: { [Op.iLike]: `%${search}%` },
        });
      });
    }

    if (orConditions.length > 0) {
      whereClause[Op.or] = orConditions;
    }
  }

  const { count, rows } = await this.model.findAndCountAll({
    where: whereClause,
    limit,
    offset,
    order: [[sortBy, sortOrder]],
    include,
    distinct: true,
    // subQuery: false is required when searching on associated columns
    subQuery: searchableAssociations.length > 0 ? false : undefined,
    attributes: excludeColumns.length
      ? { exclude: excludeColumns }
      : undefined,
  });

  return {
    data: rows,
    page,
    limit,
    total: count,
    totalPages: Math.ceil(count / limit),
  };
}
  
}