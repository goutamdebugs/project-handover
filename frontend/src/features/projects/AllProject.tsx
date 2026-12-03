import { useCallback, useEffect, useRef, useState } from "react";
import ViewProjectDialog from "./ViewProjectDialog";
import { useDispatch } from "react-redux";
import { DataTable } from "primereact/datatable";
import type { DataTablePageEvent, DataTableSortEvent } from "primereact/datatable";
import { Column } from "primereact/column";
import { Dialog } from "primereact/dialog";
import { TieredMenu } from "primereact/tieredmenu";
import type { MenuItem } from "primereact/menuitem";

import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Card from "../../components/ui/Card";
import Alert from "../../components/ui/Alert";
import IconButton from "../../components/ui/IconButton";

import { PlusIcon, SearchIcon, TrashIcon } from "../../components/ui/Icons";

import ProjectWizard from "./ProjectWizard";
import EditArchitectureDialog from "./quick-edit/EditArchitectureDialog";
import EditRepositoryDialog from "./quick-edit/EditRepositoryDialog";
import EditBackupsDialog from "./quick-edit/EditBackupDialog";
import EditKnownIssuesDialog from "./quick-edit/EditKnownIssuesDialog";
import EditPendingTasksDialog from "./quick-edit/EditPendingTasksDialog";
import EditOthersDialog from "./quick-edit/EditOthersDialog";

import { getAllProjectPaginateService, deleteProjectService } from "../../api";
import type { IGetProjectsParams, IProjectResponse } from "../../types/project/project.type";

const statusTone: Record<string, string> = {
  Processing: "bg-ocean-500/15 text-ocean-300 border-ocean-500/30",
  Completed: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  Handover: "bg-bloom-500/15 text-bloom-300 border-bloom-500/30",
  "On Hold": "bg-amber-500/15 text-amber-300 border-amber-500/30",
  Cancelled: "bg-red-500/15 text-red-300 border-red-500/30",
};

const MoreIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <circle cx="12" cy="5" r="2" />
    <circle cx="12" cy="12" r="2" />
    <circle cx="12" cy="19" r="2" />
  </svg>
);

const AllProject = () => {
  const dispatch = useDispatch();

  // --- Data Table & Pagination States ---
  const [projects, setProjects] = useState<IProjectResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [totalRecords, setTotalRecords] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  
  // --- Sorting & Searching States ---
  const [sortBy, setSortBy] = useState<string>("id");
  const [sortOrder, setSortOrder] = useState<"ASC" | "DESC">("DESC");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  // --- Multi-Step Wizard States (Create/Edit Full Project) ---
  const [stepperOpen, setStepperOpen] = useState(false);
  const [stepperProject, setStepperProject] = useState<IProjectResponse | null>(null);

  // --- Quick Edit Dialog Visibility States ---
  const [archEditOpen, setArchEditOpen] = useState(false);
  const [archEditProjectId, setArchEditProjectId] = useState<number | null>(null);

  const [repoEditOpen, setRepoEditOpen] = useState(false);
  const [repoEditProjectId, setRepoEditProjectId] = useState<number | null>(null);

  const [backupEditOpen, setBackupEditOpen] = useState(false);
  const [backupEditProjectId, setBackupEditProjectId] = useState<number | null>(null);

  const [knownEditOpen, setKnownEditOpen] = useState(false);
  const [knownEditProjectId, setKnownEditProjectId] = useState<number | null>(null);

  const [taskEditOpen, setTaskEditOpen] = useState(false);
  const [taskEditProjectId, setTaskEditProjectId] = useState<number | null>(null);

  const [othersEditOpen, setOthersEditOpen] = useState(false);
  const [othersEditProjectId, setOthersEditProjectId] = useState<number | null>(null);

  // --- Delete Confirmation States ---
  const [deleteTarget, setDeleteTarget] = useState<IProjectResponse | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  // --- View Details Dialog States ---
  const [viewOpen, setViewOpen] = useState(false);
  const [viewProjectId, setViewProjectId] = useState<number | null>(null);

  // --- Dropdown Menu Refs ---
  const menuRef = useRef<TieredMenu>(null);
  const menuTargetRef = useRef<IProjectResponse | null>(null);

  // Debounce search input to prevent excessive API calls
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1); // Reset to first page on new search
    }, 400);
    return () => clearTimeout(t);
  }, [searchInput]);

  // Fetch paginated project data from the server
  const fetchProjects = useCallback(async () => {
    setLoading(true);
    const params: IGetProjectsParams = {
      page,
      limit,
      sortBy,
      sortOrder,
      ...(search ? { search } : {}),
    };
    try {
      const res = await getAllProjectPaginateService(dispatch, params);
      if (res.Success && res.Result) {
        setProjects(res.Result.data);
        setTotalRecords(res.Result.total);
      } else {
        setProjects([]);
        setTotalRecords(0);
      }
    } finally {
      setLoading(false);
    }
  }, [dispatch, page, limit, sortBy, sortOrder, search]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  // --- Action Handlers ---
  
  const openCreateStepper = () => {
    setStepperProject(null);
    setStepperOpen(true);
  };

  const openEditStepper = (project: IProjectResponse) => {
    setStepperProject(project);
    setStepperOpen(true);
  };

  const closeStepper = () => {
    setStepperOpen(false);
    setStepperProject(null);
  };

  const openArchEdit = (project: IProjectResponse) => {
    setArchEditProjectId(project.id);
    setArchEditOpen(true);
  };

  const closeArchEdit = () => {
    setArchEditOpen(false);
    setArchEditProjectId(null);
  };

  const openRepoEdit = (project: IProjectResponse) => {
    setRepoEditProjectId(project.id);
    setRepoEditOpen(true);
  };

  const closeRepoEdit = () => {
    setRepoEditOpen(false);
    setRepoEditProjectId(null);
  };

  const openBackupEdit = (project: IProjectResponse) => {
    setBackupEditProjectId(project.id);
    setBackupEditOpen(true);
  };

  const closeBackupEdit = () => {
    setBackupEditOpen(false);
    setBackupEditProjectId(null);
  };

  const openKnownEdit = (project: IProjectResponse) => {
    setKnownEditProjectId(project.id);
    setKnownEditOpen(true);
  };

  const closeKnownEdit = () => {
    setKnownEditOpen(false);
    setKnownEditProjectId(null);
  };

  const openTaskEdit = (project: IProjectResponse) => {
    setTaskEditProjectId(project.id);
    setTaskEditOpen(true);
  };

  const closeTaskEdit = () => {
    setTaskEditOpen(false);
    setTaskEditProjectId(null);
  };

  const openOthersEdit = (project: IProjectResponse) => {
    setOthersEditProjectId(project.id);
    setOthersEditOpen(true);
  };

  const closeOthersEdit = () => {
    setOthersEditOpen(false);
    setOthersEditProjectId(null);
  };

  const openView = (project: IProjectResponse) => {
    setViewProjectId(project.id);
    setViewOpen(true);
  };

  const closeView = () => {
    setViewOpen(false);
    setViewProjectId(null);
  };

  const handleOpenMenu = (e: React.MouseEvent, row: IProjectResponse) => {
    menuTargetRef.current = row;
    menuRef.current?.toggle(e);
  };

  // Configure the action dropdown menu for each row
  const menuItems: MenuItem[] = [
    {
      label: "View Full Details",
      icon: "pi pi-eye",
      command: () => {
        const row = menuTargetRef.current;
        if (row) openView(row);
      },
    },
    {
      label: "Update All Information",
      icon: "pi pi-pencil",
      command: () => {
        const row = menuTargetRef.current;
        if (row) openEditStepper(row);
      },
    },
    {
      label: "Quick Modify Category",
      icon: "pi pi-bolt",
      items: [
        {
          label: "Architecture Files",
          icon: "pi pi-sitemap",
          command: () => {
            const row = menuTargetRef.current;
            if (row) openArchEdit(row);
          },
        },
        {
          label: "Repository Info",
          icon: "pi pi-github",
          command: () => {
            const row = menuTargetRef.current;
            if (row) openRepoEdit(row);
          },
        },
        {
          label: "Database Backups",
          icon: "pi pi-database",
          command: () => {
            const row = menuTargetRef.current;
            if (row) openBackupEdit(row);
          },
        },
        {
          label: "Known Issues",
          icon: "pi pi-exclamation-triangle",
          command: () => {
            const row = menuTargetRef.current;
            if (row) openKnownEdit(row);
          },
        },
        {
          label: "Pending Tasks",
          icon: "pi pi-list-check",
          command: () => {
            const row = menuTargetRef.current;
            if (row) openTaskEdit(row);
          },
        },
        {
          label: "Additional Details (Others)",
          icon: "pi pi-paperclip",
          command: () => {
            const row = menuTargetRef.current;
            if (row) openOthersEdit(row);
          },
        }
      ],
    },
  ];

  // Handle project deletion
  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError("");
    try {
      const res = await deleteProjectService(dispatch, deleteTarget.id);
      if (res.Success) {
        setDeleteTarget(null);
        if (projects.length === 1 && page > 1) setPage((p) => p - 1);
        else fetchProjects();
      } else {
        setDeleteError(res.Error || "Delete failed");
      }
    } catch {
      setDeleteError("An unexpected error occurred");
    } finally {
      setDeleting(false);
    }
  };

  const handlePage = (e: DataTablePageEvent) => {
    const rows = e.rows ?? limit;
    const first = e.first ?? 0;
    setPage(Math.floor(first / rows) + 1);
    setLimit(rows);
  };

  const handleSort = (e: DataTableSortEvent) => {
    const field = e.sortField as string;
    if (field) setSortBy(field);
    setSortOrder(e.sortOrder === -1 ? "DESC" : "ASC");
    setPage(1);
  };

  const formatDate = (iso?: string) => {
    if (!iso) return "—";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "—";
    return d.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // --- Table Body Templates ---

  const nameBody = (row: IProjectResponse) => (
    <div className="flex flex-col">
      <span className="font-medium text-ink-100">{row.name}</span>
      <span className="text-xs text-ink-500">{row.clientName}</span>
    </div>
  );

  const statusBody = (row: IProjectResponse) => (
    <span
      className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-xs font-medium ${statusTone[row.status] ?? "border-white/6 bg-ink-850 text-ink-200"
        }`}
    >
      {row.status}
    </span>
  );

  const ownerBody = (row: IProjectResponse) =>
    row.owner?.name ?? <span className="text-ink-500">—</span>;

  const dateBody = (row: IProjectResponse) => (
    <span className="text-ink-300">{formatDate(row.startDate)}</span>
  );

  const actionBody = (row: IProjectResponse) => (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={(e) => handleOpenMenu(e, row)}
        className="p-1.5 rounded-lg text-ink-300 hover:text-bloom-300 hover:bg-white/6 transition-colors"
        aria-label={`More actions for ${row.name}`}
      >
        <MoreIcon className="h-4 w-4" />
      </button>
      
      <IconButton
        label={`Delete ${row.name}`}
        onClick={() => {
          setDeleteError("");
          setDeleteTarget(row);
        }}
        className="text-ink-300 hover:text-red-400"
      >
        <TrashIcon className="h-4 w-4" />
      </IconButton>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink-100">
            Project Management Hub
          </h1>
          <p className="mt-1 text-sm text-ink-400">
            Monitor ongoing projects, update necessary details, and prepare them for a seamless handover.
          </p>
        </div>
        <Button variant="primary" onClick={openCreateStepper}>
          <PlusIcon className="h-4 w-4" />
          Onboard New Project
        </Button>
      </div>

      <Card padded={false}>
        <div className="border-b border-white/6 p-4">
          <Input
            name="search"
            placeholder="Search by project or client name…"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            icon={<SearchIcon className="h-4 w-4" />}
          />
        </div>

        <DataTable
          value={projects}
          lazy
          paginator
          rows={limit}
          first={(page - 1) * limit}
          totalRecords={totalRecords}
          loading={loading}
          sortField={sortBy}
          sortOrder={sortOrder === "ASC" ? 1 : -1}
          onPage={handlePage}
          onSort={handleSort}
          rowsPerPageOptions={[5, 10, 20, 50]}
          emptyMessage="No active projects found. Start by onboarding a new project."
          className="handover-datatable"
          responsiveLayout="scroll"
        >
          <Column field="id" header="ID" sortable style={{ width: "80px" }} />
          <Column field="name" header="Project" body={nameBody} sortable />
          <Column field="clientName" header="Client" sortable />
          <Column field="status" header="Status" body={statusBody} sortable />
          <Column field="startDate" header="Start date" body={dateBody} sortable />
          <Column header="Owner" body={ownerBody} />
          <Column header="Actions" body={actionBody} style={{ width: "100px" }} />
        </DataTable>
      </Card>

      <TieredMenu model={menuItems} popup ref={menuRef} className="handover-tiered-menu" />

      {/* Delete Confirmation Dialog */}
      <Dialog
        visible={deleteTarget !== null}
        onHide={() => {
          if (deleting) return;
          setDeleteTarget(null);
        }}
        header="Delete Project Permanently"
        modal
        draggable={false}
        resizable={false}
        className="handover-dialog"
        style={{ width: "28rem", maxWidth: "94vw" }}
      >
        <div className="space-y-5 pt-1">
          {deleteError && (
            <Alert tone="error" title="Delete failed">
              {deleteError}
            </Alert>
          )}
          <p className="text-sm text-ink-300">
            Are you sure you want to completely remove{" "}
            <span className="font-semibold text-ink-100">{deleteTarget?.name}</span>?
            This action will erase all associated records and files and cannot be undone.
          </p>
          <div className="flex flex-col-reverse gap-3 border-t border-white/6 pt-4 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setDeleteTarget(null)}
              disabled={deleting}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              onClick={confirmDelete}
              loading={deleting}
              disabled={deleting}
            >
              {deleting ? "Deleting…" : "Delete Permanently"}
            </Button>
          </div>
        </div>
      </Dialog>

      {/* Project Wizard (Multi-step Form) */}
      <ProjectWizard
        open={stepperOpen}
        project={stepperProject}
        onClose={closeStepper}
        onChanged={fetchProjects}
      />

      {/* Quick Edit Dialogs */}
      {archEditOpen && archEditProjectId !== null && (
        <EditArchitectureDialog
          open={archEditOpen}
          projectId={archEditProjectId}
          onClose={closeArchEdit}
          onChanged={fetchProjects}
        />
      )}

      {repoEditOpen && repoEditProjectId !== null && (
        <EditRepositoryDialog
          open={repoEditOpen}
          projectId={repoEditProjectId}
          onClose={closeRepoEdit}
          onChanged={fetchProjects}
        />
      )}

      {backupEditOpen && backupEditProjectId !== null && (
        <EditBackupsDialog
          open={backupEditOpen}
          projectId={backupEditProjectId}
          onClose={closeBackupEdit}
          onChanged={fetchProjects}
        />
      )}

      {knownEditOpen && knownEditProjectId !== null && (
        <EditKnownIssuesDialog
          open={knownEditOpen}
          projectId={knownEditProjectId}
          onClose={closeKnownEdit}
          onChanged={fetchProjects}
        />
      )}

      {taskEditOpen && taskEditProjectId !== null && (
        <EditPendingTasksDialog
          open={taskEditOpen}
          projectId={taskEditProjectId}
          onClose={closeTaskEdit}
          onChanged={fetchProjects}
        />
      )}

      {othersEditOpen && othersEditProjectId !== null && (
        <EditOthersDialog
          open={othersEditOpen}
          projectId={othersEditProjectId}
          onClose={closeOthersEdit}
          onChanged={fetchProjects}
        />
      )}

      {viewOpen && viewProjectId !== null && (
        <ViewProjectDialog
          open={viewOpen}
          projectId={viewProjectId}
          onClose={closeView}
        />
      )}
    </div>
  );
};

export default AllProject;