import { RepositoryRepo } from '../../repo/project/repositorieRepo';
import { CreateRepositoryDto } from '../../dtos/repository/CreateRepository.dto';
import { UpdateRepositoryDto } from '../../dtos/repository/UpdateRepository.dto';
import { RepositoryResponseDto } from '../../dtos/repository/RepositoryResponse.dto';
import { UserFriendlyException } from '../../dtos/common/UserFriendlyException';
import { mapper } from '../../mapper';
import Repository from '../../db/models/projects/Repositories';
import { Transaction } from 'sequelize';

export class RepositoryService {
  constructor(private repositoryRepo = new RepositoryRepo()) {}

  async createRepository(
    projectId: number,
    dto: CreateRepositoryDto,
    transaction?: Transaction
  ): Promise<RepositoryResponseDto> {
    // if (!dto.name || !dto.url) {
    //   throw new UserFriendlyException('Name and URL are required', 400);
    // }

    const exists = await this.repositoryRepo.existsByProjectId(projectId);
    if (exists) {
      throw new UserFriendlyException(
        'Repository already exists for this project',
        409
      );
    }

    const created = await this.repositoryRepo.create({
      ...dto,
      projectId,
    },transaction);

    return mapper.map(created, Repository, RepositoryResponseDto);
  }

  async getRepositoryByProjectId(
    projectId: number
  ): Promise<RepositoryResponseDto> {
    const repository = await this.repositoryRepo.findByProjectId(projectId);
    if (!repository) {
      throw new UserFriendlyException(
        'Repository not found for this project',
        404
      );
    }
    return mapper.map(repository, Repository, RepositoryResponseDto);
  }

  async updateRepository(
    projectId: number,
    dto: UpdateRepositoryDto
  ): Promise<RepositoryResponseDto> {
    const existing = await this.repositoryRepo.findByProjectId(projectId);
    if (!existing) {
      throw new UserFriendlyException(
        'Repository not found for this project',
        404
      );
    }

    const updated = await this.repositoryRepo.updateByProjectId(
      projectId,
      dto as Partial<Repository>
    );
    if (!updated) {
      throw new UserFriendlyException('Failed to update repository', 500);
    }

    const refreshed = await this.repositoryRepo.findByProjectId(projectId);
    return mapper.map(
      refreshed as Repository,
      Repository,
      RepositoryResponseDto
    );
  }

  async deleteRepository(projectId: number): Promise<boolean> {
    const deleted = await this.repositoryRepo.deleteByProjectId(projectId);
    if (!deleted) {
      throw new UserFriendlyException(
        'Repository not found or already deleted',
        404
      );
    }
    return true;
  }

  async restoreRepository(projectId: number): Promise<boolean> {
    await this.repositoryRepo.restoreByProjectId(projectId);
    return true;
  }
}

export default new RepositoryService();