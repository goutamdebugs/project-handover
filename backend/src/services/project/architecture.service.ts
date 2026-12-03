import { Transaction } from "sequelize";
import Architecture from "../../db/models/projects/Architecture";
import { ArchitectureResponseDto } from "../../dtos/architecture/ArchitectureResponse.dto";
import { CreateArchitectureDto } from "../../dtos/architecture/CreateArchitecture.dto";
import { UpdateArchitectureDto } from "../../dtos/architecture/UpdateArchitecture.dto";
import { UserFriendlyException } from "../../dtos/common/UserFriendlyException";
import { mapper } from "../../mapper";
import { ArchitectureRepo } from "../../repo/project/architectureRepo";
import { deletePhysicalFile } from "../../utils/filePayload.util";

export class ArchitectureService {
  constructor(private architectureRepo = new ArchitectureRepo()) {}

  async createArchitecture(
    projectId: number,
    payload: CreateArchitectureDto,
    transaction?: Transaction
  ): Promise<ArchitectureResponseDto> {
    
    if (!payload.architectureName) {
      throw new UserFriendlyException('Architecture name is required', 400);
    }

    const created = await this.architectureRepo.create({
      ...payload,
      projectId,
    },transaction);

    return mapper.map(created, Architecture, ArchitectureResponseDto);
  }


  async bulkCreateArchitectures(
  payloads: any[],
  transaction?: Transaction
): Promise<ArchitectureResponseDto[]> {
  if (!payloads || payloads.length === 0) return [];
  const created = await this.architectureRepo.bulkCreate(payloads, transaction);
  return mapper.mapArray(created, Architecture, ArchitectureResponseDto);
}


  async getArchitectureByProjectId(
    projectId: number
  ): Promise<ArchitectureResponseDto[]> {
    const architecture = await this.architectureRepo.findByProjectId(projectId);
    if (!architecture) {
      return [];
    }
    return mapper.mapArray(architecture, Architecture, ArchitectureResponseDto);
  }

  async updateArchitecture(
    id: number,
    updatePayload: UpdateArchitectureDto
  ): Promise<ArchitectureResponseDto> {
    const existing = await this.architectureRepo.findById(id); 
    if (!existing) {
      throw new UserFriendlyException('Architecture not found', 404);
    }
    
    if (
      updatePayload.architectureFile && 
      existing.architectureFile && 
      updatePayload.architectureFile !== existing.architectureFile
    ) {
      deletePhysicalFile(existing.architectureFile);
    }

    const updated = await this.architectureRepo.updateById(id, updatePayload);
    if (!updated) {
      throw new UserFriendlyException('Failed to update architecture', 500);
    }

    const refreshed = await this.architectureRepo.findById(id);
    return mapper.map(refreshed as Architecture, Architecture, ArchitectureResponseDto);
  }

  async deleteArchitecture(id: number): Promise<boolean> {
    const existing = await this.architectureRepo.findById(id);

    if (!existing) {
      throw new UserFriendlyException('Architecture not found or already deleted', 404);
    }
    if (existing.architectureFile) {
      deletePhysicalFile(existing.architectureFile);
    }
    const deleted = await this.architectureRepo.deleteById(id);
    if (!deleted) {
      throw new UserFriendlyException('Failed to delete architecture', 500);
    }
    return true;
  }

  async restoreArchitecture(id: number): Promise<boolean> {
    const restored = await this.architectureRepo.restoreById(id);
    if (!restored) {
      throw new UserFriendlyException('Failed to restore architecture', 500);
    }
    return true;
  }

  async getArchitectureFile(
    id: number
  ): Promise<{ architectureName: string; physicalFileName: string }> {
    const fileInfo = await this.architectureRepo.getFileInfoById(id);
    
    if (!fileInfo) {
      throw new UserFriendlyException('Requested file not found', 404);
    }
    return fileInfo;
  }
}