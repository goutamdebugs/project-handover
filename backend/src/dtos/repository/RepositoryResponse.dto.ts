import { AutoMap } from '@automapper/classes';

export class RepositoryResponseDto {
  @AutoMap()
  id!: number;

  @AutoMap()
  projectId!: number;

  @AutoMap()
  name!: string;

  @AutoMap()
  url!: string;

  @AutoMap()
  provider?: string;

  @AutoMap()
  mainBranch?: string;

  @AutoMap()
  developmentBranch?: string;

  @AutoMap()
  releaseBranch?: string;

  @AutoMap()
  branchingStrategy?: string;

  @AutoMap()
  monorepoStructure?: string;

  @AutoMap()
  buildCommands?: string;

  @AutoMap()
  testCommands?: string;

  @AutoMap()
  importants?: string;

  @AutoMap()
  createdAt!: Date;

  @AutoMap()
  updatedAt!: Date;
}