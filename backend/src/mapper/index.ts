import { createMapper, createMap, forMember, mapFrom } from "@automapper/core";
import { sequelize } from "@automapper/sequelize";
import User from "../db/models/auth/User";
import Role from "../db/models/auth/Role";
import {
  ManagerResponseDto,
  UserResponseDto,
  RoleResponseDto
} from "../dtos/auth/UserResponse.dto";

import Project from "../db/models/projects/Project";
import { ProjectResponseDto, UserShortResponse } from "../dtos/project/ProjectResponse.dto";
import Architecture from "../db/models/projects/Architecture";
import { ArchitectureResponseDto } from "../dtos/architecture/ArchitectureResponse.dto";
import Repository from "../db/models/projects/Repositories";
import { RepositoryResponseDto } from "../dtos/repository/RepositoryResponse.dto";
import KnownIssue from "../db/models/projects/KnownIssue";
import { KnownIssueResponseDto } from "../dtos/knownIssue/KnownIssueResponse.dto";
import PendingTask from "../db/models/projects/PendingTask";
import { PendingTaskResponseDto } from "../dtos/pendingTask/PendingTaskResponse.dto";
import Backup from "../db/models/projects/Backup";
import { BackupResponseDto } from "../dtos/backup/BackupResponse.dto";
import { ProjectFullResponseDto } from "../dtos/project/ProjectFullResponse.dto";
import HandoverChecklist from "../db/models/handover/HandoverCheckList";
import { HandoverChecklistResponseDto } from "../dtos/handover-checklist/HandoverChecklistResponse.dto";
import ChecklistName from "../db/models/handover/ChecklistName";
import { ChecklistNameResponseDto } from "../dtos/handover-checklist/ChecklistNameResponse.dto";
import Handover from "../db/models/handover/Handover";
import { HandoverProcessResponseDto, HandoverProjectSummaryDto, HandoverUserSummaryDto } from "../dtos/handover-process/HandoverProcessResponse.dto";
import { PermissionAssignResponseDto } from "../dtos/Role&Permissions/PermissionResponce.dto";
import PermissionAssign from "../db/models/auth/PermissionAssign";
import Others from "../db/models/projects/Others";
import { OthersResponseDto } from "../dtos/others/OthersResponse.dto";

export const mapper = createMapper({
  strategyInitializer: sequelize(),
});


createMap(mapper, User, ManagerResponseDto);

createMap(mapper, User, UserResponseDto);
createMap(mapper, User, UserShortResponse);
createMap(mapper, Project, ProjectResponseDto);

createMap(mapper, Architecture, ArchitectureResponseDto);
createMap(mapper, KnownIssue, KnownIssueResponseDto);
createMap(mapper, PendingTask, PendingTaskResponseDto);
createMap(mapper,Backup,BackupResponseDto)
createMap(mapper, Repository, RepositoryResponseDto);
createMap(mapper, Project, ProjectFullResponseDto,);
createMap(mapper,Others,OthersResponseDto)

createMap(mapper,HandoverChecklist,HandoverChecklistResponseDto)

createMap(mapper,ChecklistName,ChecklistNameResponseDto)
createMap(mapper, User, HandoverUserSummaryDto);
createMap(mapper, Project, HandoverProjectSummaryDto);
createMap(mapper,Handover,HandoverProcessResponseDto)
createMap(mapper, Project, HandoverProjectSummaryDto);


createMap(mapper,PermissionAssign,PermissionAssignResponseDto)
createMap(mapper,Role,RoleResponseDto)