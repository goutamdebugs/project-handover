import { AutoMap } from '@automapper/classes';
import { ProjectResponseDto } from './ProjectResponse.dto';
import { ArchitectureResponseDto } from '../architecture/ArchitectureResponse.dto';
import { BackupResponseDto } from '../backup/BackupResponse.dto';
import { KnownIssueResponseDto } from '../knownIssue/KnownIssueResponse.dto';
import { PendingTaskResponseDto } from '../pendingTask/PendingTaskResponse.dto';
import { RepositoryResponseDto } from '../repository/RepositoryResponse.dto';
import { OthersResponseDto } from '../others/OthersResponse.dto';

export class ProjectFullResponseDto extends ProjectResponseDto {
  
  @AutoMap(() => [ArchitectureResponseDto])
  architecture?: ArchitectureResponseDto[];

  @AutoMap(() => [BackupResponseDto])
  backup?: BackupResponseDto[];


  @AutoMap(() => [KnownIssueResponseDto])
  knownIssue?: KnownIssueResponseDto[];

  @AutoMap(() => [PendingTaskResponseDto])
  pendingTask?: PendingTaskResponseDto[];

  @AutoMap(() => RepositoryResponseDto)
  repository?: RepositoryResponseDto;

  @AutoMap(() => [OthersResponseDto])
  others?: OthersResponseDto[];
}