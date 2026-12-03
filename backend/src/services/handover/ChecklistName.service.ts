import { ChecklistNameRepo } from '../../repo/handover/ChecklistNameRepo';
import { UserFriendlyException } from '../../dtos/common/UserFriendlyException';
import { CreateChecklistNameDto } from '../../dtos/handover-checklist/CreateChecklistName.dto';
import { UpdateChecklistNameDto } from '../../dtos/handover-checklist/UpdateChecklistName.dto';
import { ChecklistNameResponseDto } from '../../dtos/handover-checklist/ChecklistNameResponse.dto';
import ChecklistName from '../../db/models/handover/ChecklistName';
import { mapper } from '../../mapper';

export class ChecklistNameService {
  private checklistNameRepo: ChecklistNameRepo;

  constructor() {
    this.checklistNameRepo = new ChecklistNameRepo();
  }

  /**
   * 1. Get all checklist categories
   */
  async getAllCategories(): Promise<ChecklistNameResponseDto[]> {
    const categories = await this.checklistNameRepo.findAll();
    
    return mapper.mapArray(
      categories,
      ChecklistName,
      ChecklistNameResponseDto
    );
  }

  /**
   * 2. Create a single checklist category
   */
  async createCategory(
    payload: CreateChecklistNameDto
  ): Promise<ChecklistNameResponseDto> {
    if (!payload.categoryName) {
      throw new UserFriendlyException('Category name is required', 400);
    }

    const created = await this.checklistNameRepo.create(payload);
    
    return mapper.map(
      created, 
      ChecklistName, 
      ChecklistNameResponseDto
    );
  }

  /**
   * 3. Bulk create checklist categories
   */
  async bulkCreateCategories(
    payload: CreateChecklistNameDto[]
  ): Promise<ChecklistNameResponseDto[]> {
    if (!payload || payload.length === 0) {
      throw new UserFriendlyException('Payload cannot be empty', 400);
    }

    const created = await this.checklistNameRepo.bulkCreate(payload);
    
    return mapper.mapArray(
      created,
      ChecklistName,
      ChecklistNameResponseDto
    );
  }

  /**
   * 4. Update a checklist category
   */
  async updateCategory(
    id: number,
    payload: UpdateChecklistNameDto
  ): Promise<ChecklistNameResponseDto> {
    const existingCategory = await this.checklistNameRepo.findById(id);
    if (!existingCategory) {
      throw new UserFriendlyException('Checklist category not found', 404);
    }

    const updated = await this.checklistNameRepo.updateById(id, payload);
    
    return mapper.map(
      updated, 
      ChecklistName, 
      ChecklistNameResponseDto
    );
  }

  /**
   * 5. Delete a checklist category
   */
  async deleteCategory(id: number): Promise<void> {
    const existingCategory = await this.checklistNameRepo.findById(id);
    if (!existingCategory) {
      throw new UserFriendlyException('Checklist category not found', 404);
    }

    await this.checklistNameRepo.delete(id);
  }
}

export default new ChecklistNameService();