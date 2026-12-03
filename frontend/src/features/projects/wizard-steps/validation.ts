import { z } from "zod";
import type { IProjectRequest } from "../../../types/project/project.type";
import type { IArchitectureOnboard, IBackupOnboard, IOthersOnboard } from "../../../types/project/onboard.type";
import type { ICreateKnownIssueRequest } from "../../../types/project/known-issues.type";
import type { ICreatePendingTaskRequest } from "../../../types/project/pending-tasks.type";
import type { IRepositoriesRequest } from "../../../types/project/repositories.type";

export interface ValidationResult {
  error: string;
  field?: string; // HTML name attribute → focus target
}

const ok: ValidationResult = { error: "" };
const fail = (field: string, error: string): ValidationResult => ({ error, field });

// ─────────────────────────────────────────────
// Step 1: Project Info
// ─────────────────────────────────────────────
const projectInfoSchema = z.object({
  name: z.string().trim().min(2, "Project name must be at least 2 characters").max(100, "Project name must be at most 100 characters"),
  clientName: z.string().trim().min(2, "Client name must be at least 2 characters").max(100, "Client name must be at most 100 characters"),
  description: z.string().max(500, "Description must be at most 500 characters").optional().or(z.literal("")),
  status: z.enum(["Processing", "Completed", "Handover", "On Hold", "Cancelled"], { message: "Please select a valid status" }),
  startDate: z.string().optional(),
  currentTeam: z.string().max(100, "Current team must be at most 100 characters").optional().or(z.literal("")),
  isActive: z.boolean().optional(),
  ownerId: z.number({ message: "Owner is required" }).int().positive("Owner is required"),
});

export function validateProjectInfo(data: IProjectRequest): ValidationResult {
  const res = projectInfoSchema.safeParse(data);
  if (res.success) return ok;
  const issue = res.error.issues[0];
  const field = String(issue.path[0] ?? "name");
  return fail(field, issue.message);
}

// ─────────────────────────────────────────────
// Step 2: Architecture
// ─────────────────────────────────────────────
const ALLOWED_ARCH_MIME = ["application/pdf", "image/png", "image/jpeg"];
const MAX_ARCH_SIZE_MB = 5;

export function validateArchitecture(data: IArchitectureOnboard[]): ValidationResult {
  for (let i = 0; i < data.length; i++) {
    const a = data[i];
    const n = i + 1;
    if (!a.architectureName.trim() || a.architectureName.trim().length < 2)
      return fail(`architectureName-${i}`, `Architecture #${n}: name must be at least 2 characters.`);
    if (a.architectureName.trim().length > 100)
      return fail(`architectureName-${i}`, `Architecture #${n}: name must be at most 100 characters.`);
    if (!a.file && !a.existingFileUrl)
      return fail(`architectureFile-${i}`, `Architecture #${n}: file is required.`);
    if (a.file) {
      if (!ALLOWED_ARCH_MIME.includes(a.file.type))
        return fail(`architectureFile-${i}`, `Architecture #${n}: only PDF/PNG/JPG allowed.`);
      if (a.file.size > MAX_ARCH_SIZE_MB * 1024 * 1024)
        return fail(`architectureFile-${i}`, `Architecture #${n}: file must be ≤ ${MAX_ARCH_SIZE_MB} MB.`);
    }
  }
  return ok;
}

// ─────────────────────────────────────────────
// Step 3: Backups
// ─────────────────────────────────────────────
const MAX_BACKUP_SIZE_MB = 20;

export function validateBackups(data: IBackupOnboard[]): ValidationResult {
  for (let i = 0; i < data.length; i++) {
    const b = data[i];
    const n = i + 1;
    if (!b.backupType.trim() || b.backupType.trim().length < 2)
      return fail(`backupType-${i}`, `Backup #${n}: type must be at least 2 characters.`);
    if (b.backupType.trim().length > 100)
      return fail(`backupType-${i}`, `Backup #${n}: type must be at most 100 characters.`);
    if (!b.file && !b.existingFileUrl)
      return fail(`backupFile-${i}`, `Backup #${n}: file is required.`);
    if (b.storageLocationUrl && b.storageLocationUrl.trim()) {
      const u = z.string().url().safeParse(b.storageLocationUrl);
      if (!u.success) return fail(`storageLocationUrl-${i}`, `Backup #${n}: storage location must be a valid URL.`);
    }
    if (b.file && b.file.size > MAX_BACKUP_SIZE_MB * 1024 * 1024)
      return fail(`backupFile-${i}`, `Backup #${n}: file must be ≤ ${MAX_BACKUP_SIZE_MB} MB.`);
  }
  return ok;
}

// ─────────────────────────────────────────────
// Step 4: Known Issues
// ─────────────────────────────────────────────
export function validateKnownIssues(data: ICreateKnownIssueRequest[]): ValidationResult {
  for (let i = 0; i < data.length; i++) {
    const k = data[i];
    const n = i + 1;
    if (!k.title.trim() || k.title.trim().length < 3)
      return fail(`title-${i}`, `Known issue #${n}: title must be at least 3 characters.`);
    if (k.title.trim().length > 150)
      return fail(`title-${i}`, `Known issue #${n}: title must be at most 150 characters.`);
    if (!["Low", "Medium", "High", "Critical"].includes(k.severity || ""))
      return fail(`severity-${i}`, `Known issue #${n}: invalid severity.`);
    if (!["open", "in_progress", "resolved", "closed"].includes(k.status || ""))
      return fail(`status-${i}`, `Known issue #${n}: invalid status.`);
    if ((k.description || "").length > 1000)
      return fail(`description-${i}`, `Known issue #${n}: description max 1000 chars.`);
    if ((k.workaround || "").length > 500)
      return fail(`workaround-${i}`, `Known issue #${n}: workaround max 500 chars.`);
  }
  return ok;
}

// ─────────────────────────────────────────────
// Step 5: Pending Tasks
// ─────────────────────────────────────────────
export function validatePendingTasks(data: ICreatePendingTaskRequest[]): ValidationResult {
  for (let i = 0; i < data.length; i++) {
    const t = data[i];
    const n = i + 1;
    if (!t.task.trim() || t.task.trim().length < 3)
      return fail(`task-${i}`, `Pending task #${n}: task must be at least 3 characters.`);
    if (t.task.trim().length > 150)
      return fail(`task-${i}`, `Pending task #${n}: task must be at most 150 characters.`);
    if (!["High", "Medium", "Low"].includes(t.priority || ""))
      return fail(`priority-${i}`, `Pending task #${n}: invalid priority.`);
    if (t.dueDate) {
      const d = new Date(t.dueDate);
      if (isNaN(d.getTime())) return fail(`dueDate-${i}`, `Pending task #${n}: invalid due date.`);
      const today = new Date(); today.setHours(0, 0, 0, 0);
      if (d < today) return fail(`dueDate-${i}`, `Pending task #${n}: due date cannot be in the past.`);
    }
    if ((t.description || "").length > 1000)
      return fail(`description-${i}`, `Pending task #${n}: description max 1000 chars.`);
    if ((t.notes || "").length > 1000)
      return fail(`notes-${i}`, `Pending task #${n}: notes max 1000 chars.`);
  }
  return ok;
}

// ─────────────────────────────────────────────
// Step 6: Repository
// ─────────────────────────────────────────────
const BRANCH_REGEX = /^[A-Za-z0-9._/-]+$/;
const REPO_HOSTS = ["github.com", "gitlab.com", "bitbucket.org", "dev.azure.com"];

export function validateRepository(data: IRepositoriesRequest): ValidationResult {
  const filled = data.name.trim().length > 0;
  if (!filled) return ok;

  if (data.name.trim().length < 2)
    return fail("name", "Repository name must be at least 2 characters.");
  if (data.name.trim().length > 100)
    return fail("name", "Repository name must be at most 100 characters.");
  if (!data.url.trim())
    return fail("url", "Repository URL is required.");

  const u = z.string().url().safeParse(data.url.trim());
  if (!u.success) return fail("url", "Repository URL must be a valid URL (http/https).");

  try {
    const host = new URL(data.url).hostname.replace(/^www\./, "");
    if (!REPO_HOSTS.includes(host))
      return fail("url", `Repository URL must point to one of: ${REPO_HOSTS.join(", ")}`);
  } catch {
    return fail("url", "Repository URL is invalid.");
  }

  if (!data.provider.trim()) return fail("provider", "Repository provider is required.");

  const branches: Array<[string, string, string | undefined]> = [
    ["mainBranch", "Main branch", data.mainBranch],
    ["developmentBranch", "Development branch", data.developmentBranch],
    ["releaseBranch", "Release branch", data.releaseBranch],
  ];
  for (const [field, label, val] of branches) {
    if (val && val.trim() && !BRANCH_REGEX.test(val.trim()))
      return fail(field, `${label} may only contain letters, digits, -, _, ., /`);
  }

  if ((data.branchingStrategy || "").length > 200) return fail("branchingStrategy", "Branching strategy max 200 chars.");
  if ((data.monorepoStructure || "").length > 200) return fail("monorepoStructure", "Monorepo structure max 200 chars.");
  if ((data.buildCommands || "").length > 1000) return fail("buildCommands", "Build commands max 1000 chars.");
  if ((data.testCommands || "").length > 1000) return fail("testCommands", "Test commands max 1000 chars.");
  if ((data.importants || "").length > 2000) return fail("importants", "Important notes max 2000 chars.");

  return ok;
} // <-- ADDED MISSING CLOSING BRACE HERE

// ─────────────────────────────────────────────
// Step 7: Others
// ─────────────────────────────────────────────
const MAX_OTHERS_SIZE_MB = 20;

export function validateOthers(data: IOthersOnboard[]): ValidationResult {
  for (let i = 0; i < data.length; i++) {
    const o = data[i];
    const n = i + 1;
    
    if (!o.title.trim() || o.title.trim().length < 2)
      return fail(`othersTitle-${i}`, `Others #${n}: title must be at least 2 characters.`);
    
    if (!o.description.trim() || o.description.trim().length < 2)
      return fail(`othersDescription-${i}`, `Others #${n}: description must be at least 2 characters.`);
    
    if (o.file && o.file.size > MAX_OTHERS_SIZE_MB * 1024 * 1024)
      return fail(`othersFile-${i}`, `Others #${n}: file must be ≤ ${MAX_OTHERS_SIZE_MB} MB.`);
  }
  return ok;
}
