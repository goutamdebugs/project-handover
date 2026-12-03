import { useCallback, useEffect, useState, useRef } from "react";
import { useDispatch } from "react-redux";
import { DataTable } from "primereact/datatable";
import type {
  DataTablePageEvent,
  DataTableSortEvent,
} from "primereact/datatable";
import { Column } from "primereact/column";
import { Toast } from "primereact/toast";

import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Card from "../../components/ui/Card";
import { UserPlusIcon, SearchIcon } from "../../components/ui/Icons";

import { getAllUserPaginateService } from "../../api";
import ManagePermissionsDialog from "./ManagePermissionsDialog";
import CreateUserWizard from "./CreateUserWizard";

// Permission helper — reads from localStorage
import { hasPermission } from "../../utils/checkPermissionUser.Utils";

import type { IGetUsersParams, IPaginatedUser } from "../../types/employee.type";

const AllUser = () => {
  const dispatch = useDispatch();
  const toast = useRef<Toast>(null);

  // DataTable States
  const [users, setUsers] = useState<IPaginatedUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [totalRecords, setTotalRecords] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [sortBy, setSortBy] = useState<"id" | "name" | "email">("name");
  const [sortOrder, setSortOrder] = useState<"ASC" | "DESC">("ASC");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  // Dialog Controls
  const [wizardOpen, setWizardOpen] = useState(false);
  const [managePermOpen, setManagePermOpen] = useState(false);
  const [selectedUserForPerm, setSelectedUserForPerm] = useState<{
    id: number;
    name: string;
  } | null>(null);

  // Compute permission flags once per render.
  // These are read from localStorage via hasPermission().
  const canCreateUser = hasPermission("Auth.User.Create");
  const canManagePermissions = hasPermission("Auth.Permission.Assign");

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(t);
  }, [searchInput]);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    const params: IGetUsersParams = {
      page,
      limit,
      sortBy,
      sortOrder,
      ...(search ? { search } : {}),
    };
    try {
      const res = await getAllUserPaginateService(dispatch, params);
      if (res.Success && res.Result) {
        setUsers(res.Result.data);
        setTotalRecords(res.Result.total);
      } else {
        setUsers([]);
        setTotalRecords(0);
      }
    } finally {
      setLoading(false);
    }
  }, [dispatch, page, limit, sortBy, sortOrder, search]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handlePage = (e: DataTablePageEvent) => {
    const rows = e.rows ?? limit;
    const first = e.first ?? 0;
    setPage(Math.floor(first / rows) + 1);
    setLimit(rows);
  };

  const handleSort = (e: DataTableSortEvent) => {
    const field = e.sortField as "id" | "name" | "email";
    if (field) setSortBy(field);
    setSortOrder(e.sortOrder === -1 ? "DESC" : "ASC");
    setPage(1);
  };

  const roleBody = (row: IPaginatedUser) => (
    <span className="inline-flex items-center rounded-lg border border-white/[0.06] bg-ink-850 px-2.5 py-1 text-xs font-medium text-ink-200">
      {row.role?.name ?? "—"}
    </span>
  );

  // Manage Permissions button — only rendered if the user has
  // the "Auth.Permission.Assign" permission.
  const actionBody = (row: IPaginatedUser) => {
    if (!canManagePermissions) {
      // Show a subtle placeholder so the column isn't empty
      return <span className="text-xs text-ink-500">—</span>;
    }

    return (
      <Button
        variant="ghost"
        onClick={() => {
          setSelectedUserForPerm({ id: row.id, name: row.name });
          setManagePermOpen(true);
        }}
      >
        Manage Permissions
      </Button>
    );
  };

  return (
    <div className="space-y-6">
      <Toast ref={toast} position="top-right" />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink-100">
            Users
          </h1>
          <p className="mt-1 text-sm text-ink-400">
            All team members across the workspace.
          </p>
        </div>

        {/* Create User button — hidden if user lacks "Auth.User.Create" */}
        {canCreateUser && (
          <Button variant="primary" onClick={() => setWizardOpen(true)}>
            <UserPlusIcon className="h-4 w-4" />
            Create user
          </Button>
        )}
      </div>

      <Card padded={false}>
        <div className="border-b border-white/[0.06] p-4">
          <Input
            name="search"
            placeholder="Search by name or email…"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            icon={<SearchIcon className="h-4 w-4" />}
          />
        </div>

        <DataTable
          value={users}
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
          emptyMessage="No users found"
          className="handover-datatable"
          responsiveLayout="scroll"
        >
          <Column field="id" header="ID" sortable style={{ width: "90px" }} />
          <Column field="name" header="Name" sortable />
          <Column field="email" header="Email" sortable />
          <Column field="role" header="Role" body={roleBody} />
          <Column header="Actions" body={actionBody} align="right" />
        </DataTable>
      </Card>

      {/* Create user wizard — only mount if user has create permission */}
      {canCreateUser && (
        <CreateUserWizard
          isOpen={wizardOpen}
          onClose={() => setWizardOpen(false)}
          onSuccess={() => {
            toast.current?.show({
              severity: "success",
              summary: "Success",
              detail: "User created successfully!",
            });
            setPage(1);
            fetchUsers();
          }}
        />
      )}

      {/* Manage permissions dialog — only mount if user has assign permission */}
      {canManagePermissions && (
        <ManagePermissionsDialog
          isOpen={managePermOpen}
          onClose={() => setManagePermOpen(false)}
          userId={selectedUserForPerm?.id || null}
          userName={selectedUserForPerm?.name || ""}
        />
      )}
    </div>
  );
};

export default AllUser;