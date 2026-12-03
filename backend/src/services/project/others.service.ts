import { Transaction } from 'sequelize';
import fs from 'fs';
import path from 'path';
import Others from '../../db/models/projects/Others';
import { OthersResponseDto } from '../../dtos/others/OthersResponse.dto';
import { CreateOthersDto } from '../../dtos/others/CreateOthers.dto';
import { UpdateOtherDto } from '../../dtos/others/UpdateOther.dto';
import { mapper } from '../../mapper';
import { OthersRepo } from '../../repo/project/othersRepo';
import { UserFriendlyException } from '../../dtos/common/UserFriendlyException';
import { OTHERS_DIR } from '../../middlewares/combinedUpload.middleware';

export class OthersService {
  constructor(private othersRepo = new OthersRepo()) {}

  async bulkCreateOthers(
    payloads: Partial<Others>[],
    transaction?: Transaction
  ): Promise<OthersResponseDto[]> {
    if (!payloads || payloads.length === 0) return [];
    const created = await this.othersRepo.bulkCreate(payloads as any, transaction);
    return mapper.mapArray(created, Others, OthersResponseDto);
  }

  /**
   * Create a new record with a single file
   */
  async create(
    projectId: number,
    dto: CreateOthersDto,
    file?: Express.Multer.File
  ): Promise<OthersResponseDto> {
    const payload = {
      projectId,
      title: dto.title,
      description: dto.description,
      fileLocations: file ? file.filename : null,
    };

    const created = await this.othersRepo.create(payload as any);
    return mapper.map(created, Others, OthersResponseDto);
  }

  /**
   * Get records by Project ID
   */
  async getOthersByProjectId(projectId: number): Promise<OthersResponseDto[]> {
    const list = await this.othersRepo.findByProjectId(projectId);
    return mapper.mapArray(list, Others, OthersResponseDto);
  }

  /**
   * Fetch a single record by ID with Project ID validation
   */
  async getById(id: number, projectId: number): Promise<OthersResponseDto> {
    const record = await this.othersRepo.findById(id);
    
    if (!record || record.projectId !== projectId) {
      throw new UserFriendlyException('Record not found or access denied', 404);
    }
    
    return mapper.map(record, Others, OthersResponseDto);
  }

  /**
   * Update an existing record, validating project access, and replace file if uploaded
   */
  async update(
    id: number,
    projectId: number,
    dto: UpdateOtherDto,
    file?: Express.Multer.File
  ): Promise<OthersResponseDto> {
    const existingRecord = await this.othersRepo.findById(id);
    
    if (!existingRecord || existingRecord.projectId !== projectId) {
      throw new UserFriendlyException('Record not found or access denied', 404);
    }

    const payload: Partial<Others> = {
      title: dto.title,
      description: dto.description,
    };

    if (file) {
      if (existingRecord.fileLocations) {
        const oldFilePath = path.join(OTHERS_DIR, existingRecord.fileLocations);
        if (fs.existsSync(oldFilePath)) {
          fs.unlinkSync(oldFilePath);
        }
      }
      payload.fileLocations = file.filename; 
    }

    await this.othersRepo.update(id, payload);
    const updatedRecord = await this.othersRepo.findById(id);
    return mapper.map(updatedRecord, Others, OthersResponseDto);
  }

  /**
   * Delete a record, validating project access, and remove the file from storage
   */
  async delete(id: number, projectId: number): Promise<boolean> {
    const existingRecord = await this.othersRepo.findById(id);
    
    if (!existingRecord) {
      throw new UserFriendlyException('Record not found', 404);
    }

    if (existingRecord.projectId !== projectId) {
      throw new UserFriendlyException('Access denied. This record does not belong to the specified project.', 403);
    }

    if (existingRecord.fileLocations) {
      const filePath = path.join(OTHERS_DIR, existingRecord.fileLocations);
      if (fs.existsSync(filePath)) {
        try {
          fs.unlinkSync(filePath);
        } catch (error) {
          console.error('Failed to delete physical file:', error);
        }
      }
    }

    await this.othersRepo.delete(id);
    return true;
  }
}

export default new OthersService();