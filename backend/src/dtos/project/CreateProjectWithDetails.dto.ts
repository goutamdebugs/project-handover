import { AutoMap } from '@automapper/classes';
import { CreateProjectDto } from './CreateProject.dto';
import { CreateArchitectureDto } from '../architecture/CreateArchitecture.dto';
import { CreateBackupDto } from '../backup/CreateBackup.dto';
import { CreateKnownIssueDto } from '../knownIssue/CreateKnownIssue.dto';
import { CreatePendingTaskDto } from '../pendingTask/CreatePendingTask.dto';
import { CreateRepositoryDto } from '../repository/CreateRepository.dto';
import { CreateOthersDto } from '../others/CreateOthers.dto';

export class CreateProjectWithDetailsDto {
  @AutoMap()
  project!: CreateProjectDto;

  @AutoMap()
  architecture?: CreateArchitectureDto[];

  @AutoMap()
  backups?: CreateBackupDto[];

  @AutoMap()
  knownIssues?: CreateKnownIssueDto[];

  @AutoMap()
  pendingTasks?: CreatePendingTaskDto[];

  @AutoMap()
  repositories?: CreateRepositoryDto;

  @AutoMap()
  others?: CreateOthersDto[];
}