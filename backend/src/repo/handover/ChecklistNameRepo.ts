import { BaseRepo } from '../baseRepo';
import ChecklistName from '../../db/models/handover/ChecklistName';

export class ChecklistNameRepo extends BaseRepo<ChecklistName> {
  constructor() {
    super(ChecklistName);
  }
}