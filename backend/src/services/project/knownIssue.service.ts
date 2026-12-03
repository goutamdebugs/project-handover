import { CreateKnownIssueDto } from '../../dtos/knownIssue/CreateKnownIssue.dto';
import { UpdateKnownIssueDto } from '../../dtos/knownIssue/UpdateKnownIssue.dto';
import { KnownIssueResponseDto } from '../../dtos/knownIssue/KnownIssueResponse.dto';
import { UserFriendlyException } from '../../dtos/common/UserFriendlyException';
import { mapper } from '../../mapper';
import KnownIssue from '../../db/models/projects/KnownIssue';
import { KnownIssueRepo } from '../../repo/project/knownIssuesRepo';
import { Transaction } from 'sequelize';

export class KnownIssueService {
  constructor(private knownIssueRepo = new KnownIssueRepo()) {}

  // Create a new known issue for a project
  async createKnownIssue(
    projectId: number,
    dto: CreateKnownIssueDto,
     transaction?: Transaction
  ): Promise<KnownIssueResponseDto> {
    if (!dto.title) {
      throw new UserFriendlyException('Title is required', 400);
    }

    const created = await this.knownIssueRepo.create({
      ...dto,
      projectId,
    },transaction);

    return mapper.map(created, KnownIssue, KnownIssueResponseDto);
  }


    async bulkCreateKnownIssue(
    payloads: any[],
    transaction?: Transaction
  ): Promise<KnownIssueResponseDto[]> {
    if (!payloads || payloads.length === 0) return [];
    const created = await this.knownIssueRepo.bulkCreate(payloads, transaction);
    return mapper.mapArray(created, KnownIssue, KnownIssueResponseDto);
  }

  // Get all known issues for a specific project
  async getKnownIssuesByProjectId(
    projectId: number
  ): Promise<KnownIssueResponseDto[]> {
    const issues = await this.knownIssueRepo.findByProjectId(projectId);
    return mapper.mapArray(issues, KnownIssue, KnownIssueResponseDto);
  }

  // Get a specific known issue by its ID and project ID
  async getKnownIssueById(
    id: number,
    projectId: number
  ): Promise<KnownIssueResponseDto> {
    const issue = await this.knownIssueRepo.findByIdAndProjectId(id, projectId);
    if (!issue) {
      throw new UserFriendlyException('Known issue not found', 404);
    }
    return mapper.map(issue, KnownIssue, KnownIssueResponseDto);
  }

  // Update a specific known issue
  async updateKnownIssue(
    id: number,
    projectId: number,
    dto: UpdateKnownIssueDto
  ): Promise<KnownIssueResponseDto> {
    const existing = await this.knownIssueRepo.findByIdAndProjectId(id, projectId);
    if (!existing) {
      throw new UserFriendlyException('Known issue not found', 404);
    }

    const updated = await this.knownIssueRepo.updateKnownIssue(
      id,
      projectId,
      dto as Partial<KnownIssue>
    );

    if (!updated) {
      throw new UserFriendlyException('Failed to update known issue', 500);
    }

    const refreshed = await this.knownIssueRepo.findByIdAndProjectId(id, projectId);
    return mapper.map(refreshed as KnownIssue, KnownIssue, KnownIssueResponseDto);
  }

  // Delete a specific known issue (Hard Delete)
  async deleteKnownIssue(id: number, projectId: number): Promise<boolean> {
    const deleted = await this.knownIssueRepo.deleteKnownIssue(id, projectId);
    if (!deleted) {
      throw new UserFriendlyException(
        'Known issue not found or already deleted',
        404
      );
    }
    return true;
  }
}

export default new KnownIssueService();