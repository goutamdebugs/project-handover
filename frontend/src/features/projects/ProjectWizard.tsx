import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Dialog } from "primereact/dialog";

import Button from "../../components/ui/Button";
import Alert from "../../components/ui/Alert";

import {
  validateProjectInfo,
  validateArchitecture,
  validateBackups,
  validateOthers,
  validateKnownIssues,
  validatePendingTasks,
  validateRepository,
  type ValidationResult,
} from "./wizard-steps/validation";

import {
  onboardProjectService,
  updateProjectService,
  getProjectFullDetailsService,
} from "../../api/services/project.service";
import {
  createArchitectureService,
  updateArchitectureService,
  deleteArchitectureService,
} from "../../api/services/architecture.service";
import {
  createBackupService,
  updateBackupService,
  deleteBackupService,
} from "../../api/services/backup.service";
import {
  createOthersService,
  updateOthersService,
  deleteOthersService,
} from "../../api/services/others.service";
import {
  createKnownIssueService,
  updateKnownIssueService,
  deleteKnownIssueService,
} from "../../api/services/known-issues.service";
import {
  createPendingTaskService,
  updatePendingTaskService,
  deletePendingTaskService,
} from "../../api/services/pending-tasks.service";
import {
  createRepositoryService,
  updateRepositoryService,
} from "../../api/services/repository.service";

import type { RootState } from "../../redux/store";
import type { IProjectOnboardState } from "../../types/project/onboard.type";
import type {
  IProjectRequest,
  IProjectResponse,
  IProjectFullDetailsResponse,
} from "../../types/project/project.type";

import ProjectInfoStep from "./wizard-steps/ProjectInfoStep";
import ArchitectureStep from "./wizard-steps/ArchitectureStep";
import BackupsStep from "./wizard-steps/BackupsStep";
import OthersStep from "./wizard-steps/OthersStep";
import KnownIssuesStep from "./wizard-steps/KnownIssuesStep";
import PendingTasksStep from "./wizard-steps/PendingTasksStep";
import RepositoriesStep, {
  INITIAL_REPOSITORY,
} from "./wizard-steps/RepositoriesStep";

const INITIAL_STATE: IProjectOnboardState = {
  project: {
    name: "",
    clientName: "",
    status: "Processing",
    description: "",
    isActive: true,
  },
  architecture: [],
  backups: [],
  others: [],
  knownIssues: [],
  pendingTasks: [],
  repository: { ...INITIAL_REPOSITORY },
};

const STEPS = [
  "General Info",
  "Architecture",
  "Backups",
  "Known Issues",
  "Pending Tasks",
  "Repositories",
  "Others"
];

interface Props {
  open: boolean;
  project: IProjectResponse | null;
  onClose: () => void;
  onChanged: () => void;
}

interface OriginalIds {
  architecture: number[];
  backups: number[];
  others: number[];
  knownIssues: number[];
  pendingTasks: number[];
  hasRepository: boolean;
}

const EMPTY_ORIGINAL_IDS: OriginalIds = {
  architecture: [],
  backups: [],
  others: [],
  knownIssues: [],
  pendingTasks: [],
  hasRepository: false,
};

// Maps backend payload into the frontend wizard state format
const mapFullDetailsToState = (
  data: IProjectFullDetailsResponse
): IProjectOnboardState => ({
  project: {
    name: data.name,
    clientName: data.clientName ?? "",
    description: data.description ?? "",
    status: data.status,
    startDate: data.startDate,
    currentTeam: data.currentTeam,
    isActive: data.isActive,
    ownerId: data.ownerId,
  },
  architecture: (data.architecture ?? []).map((archItem) => ({
    id: archItem.id,
    architectureName: archItem.architectureName,
    file: null,
    existingFileUrl: archItem.architectureFile,
  })),
  backups: (data.backup ?? []).map((backupItem) => ({
    id: backupItem.id,
    backupType: backupItem.backupType,
    description: backupItem.description ?? "",
    storageLocationUrl: backupItem.storageLocationUrl ?? "",
    file: null,
    existingFileUrl: backupItem.fileUpload,
  })),
  others: (data.others ?? []).map((otherItem) => ({
    id: otherItem.id,
    title: otherItem.title,
    description: otherItem.description,
    file: null,
    existingFileUrl: otherItem.fileLocations,
  })),
  knownIssues: (data.knownIssue ?? []).map((issue) => ({
    id: issue.id,
    title: issue.title,
    description: issue.description ?? "",
    severity: issue.severity ?? "",
    workaround: issue.workaround ?? "",
    status: issue.status as any,
  })),
  pendingTasks: (data.pendingTask ?? []).map((task) => ({
    id: task.id,
    task: task.task,
    description: task.description ?? "",
    priority: task.priority,
    dueDate: task.dueDate ? task.dueDate.split("T")[0] : "",
    notes: task.notes ?? "",
    assignee: task.assignee ?? "",
  })),
  repository: data.repository
    ? {
        id: data.repository.id,
        name: data.repository.name,
        url: data.repository.url,
        provider: data.repository.provider,
        mainBranch: data.repository.mainBranch ?? "",
        developmentBranch: data.repository.developmentBranch ?? "",
        releaseBranch: data.repository.releaseBranch ?? "",
        branchingStrategy: data.repository.branchingStrategy ?? "",
        monorepoStructure: data.repository.monorepoStructure ?? "",
        buildCommands: data.repository.buildCommands ?? "",
        testCommands: data.repository.testCommands ?? "",
        importants: data.repository.importants ?? "",
      }
    : { ...INITIAL_REPOSITORY },
});

const ProjectWizard: React.FC<Props> = ({
  open,
  project,
  onClose,
  onChanged,
}) => {
  const dispatch = useDispatch();
  const user = useSelector((s: RootState) => s.auth.user);

  // Check if we are editing an existing project or creating a new one
  const isEdit = project !== null;

  // --- Wizard Navigation and Form States ---
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<IProjectOnboardState>(INITIAL_STATE);
  const [originalIds, setOriginalIds] = useState<OriginalIds>(EMPTY_ORIGINAL_IDS);
  
  // --- Loading and Error States ---
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [errorField, setErrorField] = useState<string | null>(null);

  // Clear red field highlights when the user starts typing to correct an error
  useEffect(() => {
    if (!errorField) return;

    const clear = (e: Event) => {
      const target = e.target as HTMLElement | null;
      if (target && target.getAttribute?.("name") === errorField) {
        target.removeAttribute("data-field-error");
        setErrorField(null);
      }
    };

    document.addEventListener("input", clear, true);
    document.addEventListener("change", clear, true);
    return () => {
      document.removeEventListener("input", clear, true);
      document.removeEventListener("change", clear, true);
    };
  }, [errorField]);

  // Reset all states when the modal is closed or a new project is targeted
  useEffect(() => {
    if (!open) return;
    setCurrentStep(1);
    setError("");
    if (!project) {
      setFormData(INITIAL_STATE);
      setOriginalIds(EMPTY_ORIGINAL_IDS);
    }
  }, [open, project?.id]);

  // Fetch full details if we are in "Edit" mode
  useEffect(() => {
    if (!open || !project) return;
    const projectId = project.id;
    let cancelled = false;

    setLoading(true);
    setError("");

    (async () => {
      try {
        const res = await getProjectFullDetailsService(dispatch, projectId);
        if (cancelled) return;

        if (res.Success && res.Result) {
          const mapped = mapFullDetailsToState(res.Result);
          setFormData(mapped);
          
          // Store the original IDs so we know what needs to be deleted if the user removes them
          setOriginalIds({
            architecture: mapped.architecture
              .map((archItem) => archItem.id)
              .filter((x): x is number => typeof x === "number"),
            backups: mapped.backups
              .map((backupItem) => backupItem.id)
              .filter((x): x is number => typeof x === "number"),
            others: mapped.others
              .map((otherItem) => otherItem.id)
              .filter((x): x is number => typeof x === "number"),
            knownIssues: mapped.knownIssues
              .map((issue) => issue.id)
              .filter((x): x is number => typeof x === "number"),
            pendingTasks: mapped.pendingTasks
              .map((task) => task.id)
              .filter((x): x is number => typeof x === "number"),
            hasRepository: typeof mapped.repository.id === "number",
          });
        } else {
          setError(res.Error || "Failed to load project details.");
        }
      } catch {
        if (!cancelled) setError("Failed to load project details.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [open, project?.id, dispatch]);

  // Utility function to update the main state payload
  const updateFormData = <K extends keyof IProjectOnboardState>(
    key: K,
    data: IProjectOnboardState[K]
  ) => {
    setFormData((prev) => ({ ...prev, [key]: data }));
  };

  // Switch statement to validate fields depending on the active step
  const validateStep = (step: number): ValidationResult => {
    switch (step) {
      case 1: return validateProjectInfo(formData.project);
      case 2: return validateArchitecture(formData.architecture);
      case 3: return validateBackups(formData.backups);
      case 4: return validateKnownIssues(formData.knownIssues);
      case 5: return validatePendingTasks(formData.pendingTasks);
      case 6: return validateRepository(formData.repository);
      case 7: return validateOthers(formData.others); 
      default: return { error: "" };
    }
  };

  // Scrolls to and highlights the field that triggered the validation error
  const focusField = (name: string) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const el = document.querySelector<HTMLElement>(`[name="${name}"]`);
        if (!el) return;
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        el.focus({ preventScroll: true });
        el.setAttribute("data-field-error", "true");
        setErrorField(name);
      });
    });
  };

  // Advance to the next step, but block if validation fails
  const handleNext = () => {
    const { error, field } = validateStep(currentStep);
    if (error) {
      setError(error);
      if (field) focusField(field);
      return;
    }
    setError("");
    if (currentStep < STEPS.length) setCurrentStep((p) => p + 1);
  };

  // Go back to the previous step
  const handlePrev = () => {
    setError("");
    if (currentStep > 1) setCurrentStep((p) => p - 1);
  };

  // Submits the new project payload to the backend onboard service
  const submitCreate = async () => {
    const repoFilled = formData.repository.name.trim().length > 0;

    const payloadData = {
      project: {
        ...formData.project,
        ownerId:
          formData.project.ownerId ??
          (user?.id ? Number(user.id) : undefined),
      },
      architecture: formData.architecture.map((archItem, i) => ({
        architectureName: archItem.architectureName,
        clientId: `archi-${i}`, // Match multer setup in backend
      })),
      backups: formData.backups.map((backupItem, i) => ({
        backupType: backupItem.backupType,
        description: backupItem.description,
        storageLocationUrl: backupItem.storageLocationUrl,
        clientId: `backup-${i}`, // Match multer setup in backend
      })),
      others: formData.others.map((otherItem, i) => ({
        title: otherItem.title,
        description: otherItem.description,
        clientId: `other-${i}`, // Match multer setup in backend
      })),
      knownIssues: formData.knownIssues.map((issue) => ({
        title: issue.title,
        description: issue.description,
        severity: issue.severity,
        workaround: issue.workaround,
        status: issue.status,
      })),
      pendingTasks: formData.pendingTasks.map((task) => ({
        task: task.task,
        description: task.description,
        priority: task.priority,
        dueDate: task.dueDate,
        notes: task.notes,
        assignee: task.assignee || user?.email || "",
      })),
      repositories: repoFilled
        ? {
            name: formData.repository.name,
            url: formData.repository.url,
            provider: formData.repository.provider,
            mainBranch: formData.repository.mainBranch,
            developmentBranch: formData.repository.developmentBranch,
            releaseBranch: formData.repository.releaseBranch,
            branchingStrategy: formData.repository.branchingStrategy,
            monorepoStructure: formData.repository.monorepoStructure,
            buildCommands: formData.repository.buildCommands,
            testCommands: formData.repository.testCommands,
            importants: formData.repository.importants,
          }
        : undefined,
    };

    const fd = new FormData();
    fd.append("payloadData", JSON.stringify(payloadData));

    // Append file binaries exactly matching the client IDs
    formData.architecture.forEach((archItem, i) => {
      if (archItem.file) fd.append(`archi-${i}`, archItem.file);
    });
    formData.backups.forEach((backupItem, i) => {
      if (backupItem.file) fd.append(`backup-${i}`, backupItem.file);
    });
    formData.others.forEach((otherItem, i) => {
      if (otherItem.file) fd.append(`other-${i}`, otherItem.file);
    });

    const res = await onboardProjectService(dispatch, fd);
    if (!res.Success) {
      throw new Error(res.Error || "Onboard failed.");
    }
  };

  // --- Bulk Edit Sync Functions (Only triggered if isEdit === true) ---

  const syncArchitectures = async (projectId: number) => {
    const currentIds = formData.architecture
      .map((archItem) => archItem.id)
      .filter((x): x is number => typeof x === "number");
    const deletedIds = originalIds.architecture.filter(
      (id) => !currentIds.includes(id)
    );

    for (const id of deletedIds) {
      await deleteArchitectureService(dispatch, projectId, id);
    }

    for (const archItem of formData.architecture) {
      const fd = new FormData();
      fd.append("architectureName", archItem.architectureName);
      if (archItem.file) fd.append("fileUpload", archItem.file);

      if (archItem.id) {
        await updateArchitectureService(dispatch, projectId, archItem.id, fd);
      } else {
        await createArchitectureService(dispatch, projectId, fd);
      }
    }
  };

  const syncBackups = async (projectId: number) => {
    const currentIds = formData.backups
      .map((backupItem) => backupItem.id)
      .filter((x): x is number => typeof x === "number");
    const deletedIds = originalIds.backups.filter(
      (id) => !currentIds.includes(id)
    );

    for (const id of deletedIds) {
      await deleteBackupService(dispatch, projectId, id);
    }

    for (const backupItem of formData.backups) {
      const fd = new FormData();
      fd.append("backupType", backupItem.backupType);
      if (backupItem.description) fd.append("description", backupItem.description);
      if (backupItem.storageLocationUrl)
        fd.append("storageLocationUrl", backupItem.storageLocationUrl);
      if (backupItem.file) fd.append("fileUpload", backupItem.file);

      if (backupItem.id) {
        await updateBackupService(dispatch, projectId, backupItem.id, fd);
      } else {
        await createBackupService(dispatch, projectId, fd);
      }
    }
  };

  const syncOthers = async (projectId: number) => {
    const currentIds = formData.others
      .map((o) => o.id)
      .filter((x): x is number => typeof x === "number");
      
    const deletedIds = originalIds.others.filter(
      (id) => !currentIds.includes(id)
    );

    for (const id of deletedIds) {
      await deleteOthersService(dispatch, projectId, id);
    }

    for (const o of formData.others) {
      const fd = new FormData();
      fd.append("title", o.title);
      fd.append("description", o.description);
      
      // Crucial: The fieldname must be 'otherFile' for the backend to parse correctly
      if (o.file) fd.append("otherFile", o.file); 

      if (o.id) {
        await updateOthersService(dispatch, projectId, o.id, fd);
      } else {
        await createOthersService(dispatch, projectId, fd);
      }
    }
  };

  const syncKnownIssues = async (projectId: number) => {
    const currentIds = formData.knownIssues
      .map((issue) => issue.id)
      .filter((x): x is number => typeof x === "number");
    const deletedIds = originalIds.knownIssues.filter(
      (id) => !currentIds.includes(id)
    );

    for (const id of deletedIds) {
      await deleteKnownIssueService(dispatch, projectId, id);
    }

    for (const issue of formData.knownIssues) {
      const payload = {
        title: issue.title,
        description: issue.description,
        severity: issue.severity,
        workaround: issue.workaround,
        status: issue.status,
      };

      if (issue.id) {
        await updateKnownIssueService(dispatch, projectId, issue.id, payload);
      } else {
        await createKnownIssueService(dispatch, projectId, payload);
      }
    }
  };

  const syncPendingTasks = async (projectId: number) => {
    const currentIds = formData.pendingTasks
      .map((task) => task.id)
      .filter((x): x is number => typeof x === "number");
    const deletedIds = originalIds.pendingTasks.filter(
      (id) => !currentIds.includes(id)
    );

    for (const id of deletedIds) {
      await deletePendingTaskService(dispatch, projectId, id);
    }

    for (const task of formData.pendingTasks) {
      const payload = {
        task: task.task,
        description: task.description,
        priority: task.priority,
        dueDate: task.dueDate,
        notes: task.notes,
        assignee: task.assignee || user?.email || "",
      };

      if (task.id) {
        await updatePendingTaskService(dispatch, projectId, task.id, payload);
      } else {
        await createPendingTaskService(dispatch, projectId, payload);
      }
    }
  };

  const syncRepository = async (projectId: number) => {
    const repo = formData.repository;
    const filled = repo.name.trim().length > 0;
    const payload = {
      name: repo.name,
      url: repo.url,
      provider: repo.provider,
      mainBranch: repo.mainBranch,
      developmentBranch: repo.developmentBranch,
      releaseBranch: repo.releaseBranch,
      branchingStrategy: repo.branchingStrategy,
      monorepoStructure: repo.monorepoStructure,
      buildCommands: repo.buildCommands,
      testCommands: repo.testCommands,
      importants: repo.importants,
    };

    if (repo.id) {
      if (filled) {
        await updateRepositoryService(dispatch, projectId, payload);
      }
    } else if (filled) {
      await createRepositoryService(dispatch, projectId, payload);
    }
  };

  const submitEdit = async () => {
    if (!project) return;
    const projectId = project.id;

    const projectPayload: IProjectRequest = {
      ...formData.project,
      ownerId:
        formData.project.ownerId ??
        (user?.id ? Number(user.id) : undefined),
    };

    await updateProjectService(dispatch, projectId, projectPayload);
    await syncArchitectures(projectId);
    await syncBackups(projectId);
    await syncOthers(projectId);
    await syncKnownIssues(projectId);
    await syncPendingTasks(projectId);
    await syncRepository(projectId);
  };

  // Master handler for final submission
  const handleSubmit = async () => {
    // Re-verify all steps to ensure no data manipulation was done
    for (let s = 1; s <= STEPS.length; s++) {
      const { error, field } = validateStep(s);
      if (error) {
        setError(error);
        setCurrentStep(s);
        if (field) focusField(field);
        return;
      }
    }

    setSubmitting(true);
    setError("");

    try {
      if (!isEdit) {
        await submitCreate();
      } else {
        await submitEdit();
      }
      onChanged();
      setCurrentStep(1);
      setFormData(INITIAL_STATE);
      setOriginalIds(EMPTY_ORIGINAL_IDS);
      onClose();
    } catch (e) {
      const message =
        e instanceof Error ? e.message : "An unexpected error occurred.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return <ProjectInfoStep data={formData.project} onChange={(d) => updateFormData("project", d)} />;
      case 2:
        return <ArchitectureStep data={formData.architecture} onChange={(d) => updateFormData("architecture", d)} />;
      case 3:
        return <BackupsStep data={formData.backups} onChange={(d) => updateFormData("backups", d)} />;
      case 4:
        return <KnownIssuesStep data={formData.knownIssues} onChange={(d) => updateFormData("knownIssues", d)} />;
      case 5:
        return <PendingTasksStep data={formData.pendingTasks} onChange={(d) => updateFormData("pendingTasks", d)} />;
      case 6:
        return <RepositoriesStep data={formData.repository} onChange={(d) => updateFormData("repository", d)} />;
      case 7:
        return <OthersStep data={formData.others} onChange={(d) => updateFormData("others", d)} />; 
      default:
        return <div className="p-4 text-center">Unknown step</div>;
    }
  };

  return (
    <Dialog
      visible={open}
      onHide={() => {
        document
          .querySelectorAll("[data-field-error]")
          .forEach((el) => el.removeAttribute("data-field-error"));
        setErrorField(null);
        onClose();
      }}
      header={
        isEdit
          ? `Update Project Details — ${project?.name ?? ""}`
          : `Complete Project Onboarding`
      }
      modal
      draggable={false}
      resizable={false}
      className="handover-dialog"
      style={{ width: "52rem", maxWidth: "94vw" }}
    >
      <div className="flex flex-col gap-6 pt-1">
        
        {/* User Experience Enhancement Banner */}
        <div className="rounded-lg bg-bloom-500/10 p-3 text-sm text-bloom-200 border border-bloom-500/20">
            <strong>Guideline:</strong> Please fill up all the project details carefully across these {STEPS.length} steps. Providing thorough documentation ensures a seamless handover and readiness score.
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {STEPS.map((step, idx) => {
            const num = idx + 1;
            const reachable = num <= currentStep;
            return (
              <React.Fragment key={step}>
                <button
                  type="button"
                  disabled={!reachable || submitting || loading}
                  onClick={() => reachable && setCurrentStep(num)}
                  className="flex shrink-0 items-center gap-2 disabled:cursor-not-allowed"
                >
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                      num === currentStep
                        ? "bg-bloom-500 text-white"
                        : num < currentStep
                        ? "bg-bloom-500/25 text-bloom-200"
                        : "bg-ink-850 text-ink-500"
                    }`}
                  >
                    {num}
                  </span>
                  <span
                    className={`text-xs font-medium ${
                      num === currentStep ? "text-ink-100" : "text-ink-500"
                    }`}
                  >
                    {step}
                  </span>
                </button>
                {idx < STEPS.length - 1 && (
                  <div className="h-px w-6 shrink-0 bg-white/[0.08]" />
                )}
              </React.Fragment>
            );
          })}
        </div>

        {error && (
          <Alert tone="error" title="Error">
            {error}
          </Alert>
        )}

        <div className="min-h-[40vh]">
          {loading ? (
            <div className="flex h-full items-center justify-center py-12">
              <p className="text-sm text-ink-400">Loading project details...</p>
            </div>
          ) : (
            renderStepContent()
          )}
        </div>

        <div className="flex justify-between border-t border-white/[0.06] pt-4">
          <Button
            variant="ghost"
            onClick={handlePrev}
            disabled={currentStep === 1 || submitting || loading}
          >
            Previous Step
          </Button>

          {currentStep === STEPS.length ? (
            <Button
              variant="primary"
              onClick={handleSubmit}
              loading={submitting}
              disabled={submitting || loading}
            >
              {submitting
                ? "Saving Details..."
                : "Save Project Details"}
            </Button>
          ) : (
            <Button
              variant="primary"
              onClick={handleNext}
              disabled={submitting || loading}
            >
              Next Step
            </Button>
          )}
        </div>
      </div>
    </Dialog>
  );
};

export default ProjectWizard;