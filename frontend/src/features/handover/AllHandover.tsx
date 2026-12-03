import { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { DataTable, type DataTablePageEvent, type DataTableSortEvent } from "primereact/datatable";
import { Column } from "primereact/column";

import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import { SearchIcon } from "@/components/ui/Icons";
import HandoverFullResponce from "./components/HandoverFullResponce";

import type {
    IPaginatedHandoverProcessList,
    IHandoverProcessListItem,
    IGetHandoverParams,
} from "@/types/handover/handoverProcess.type";
import { gethanoverPaginate } from "@/api/services/handover.process.service";

type SortOrderType = 1 | 0 | -1 | null | undefined;

interface LazyTableState {
    first: number;
    rows: number;
    page: number;
    sortField: string;
    sortOrder: SortOrderType;
}

interface AllHandoverProps {
    onEditChecklist?: (row: IHandoverProcessListItem) => void;
    onEditProcess?: (row: IHandoverProcessListItem) => void;
    refreshKey?: number;
}

const SORTABLE_FIELDS = ["id", "status", "readinessScore", "meetingDate", "createdAt", "updatedAt"];

const statusTone: Record<string, string> = {
    Submitted: "bg-ocean-500/15 text-ocean-300 border-ocean-500/30",
    "In Review": "bg-amber-500/15 text-amber-300 border-amber-500/30",
    Approved: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    Accepted: "bg-bloom-500/15 text-bloom-300 border-bloom-500/30",
    Rejected: "bg-red-500/15 text-red-300 border-red-500/30",
};

const AllHandover = ({ onEditChecklist, onEditProcess, refreshKey }: AllHandoverProps) => {
    const dispatch = useDispatch();

    const [data, setData] = useState<IHandoverProcessListItem[]>([]);
    const [totalRecords, setTotalRecords] = useState<number>(0);
    const [loading, setLoading] = useState<boolean>(false);

    // ✅ NEW: state for details dialog
    const [detailsVisible, setDetailsVisible] = useState<boolean>(false);
    const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);

    const [searchTerm, setSearchTerm] = useState<string>("");
    const [debouncedSearchTerm, setDebouncedSearchTerm] = useState<string>("");

    const [lazyParams, setLazyParams] = useState<LazyTableState>({
        first: 0,
        rows: 10,
        page: 1,
        sortField: "updatedAt",
        sortOrder: -1,
    });

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedSearchTerm(searchTerm.trim());
            setLazyParams((prev) => ({ ...prev, first: 0, page: 1 }));
        }, 500);
        return () => clearTimeout(handler);
    }, [searchTerm]);

    useEffect(() => {
        fetchData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [lazyParams, debouncedSearchTerm, refreshKey]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const params: IGetHandoverParams = {
                page: lazyParams.page,
                limit: lazyParams.rows,
                sortBy: lazyParams.sortField || "updatedAt",
                sortOrder: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
            };
            if (debouncedSearchTerm) params.search = debouncedSearchTerm;

            const res = (await gethanoverPaginate(dispatch, params)) as any;
            if (res?.Success && res?.Result) {
                const paginatedData = res.Result as IPaginatedHandoverProcessList;
                setData(paginatedData.data || []);
                setTotalRecords(paginatedData.total || 0);
            } else {
                setData([]);
                setTotalRecords(0);
            }
        } catch (error) {
            console.error("Failed to fetch handover list", error);
            setData([]);
            setTotalRecords(0);
        } finally {
            setLoading(false);
        }
    };

    const onPage = (event: DataTablePageEvent) => {
        setLazyParams((prev) => ({
            ...prev,
            first: event.first,
            rows: event.rows,
            page: (event.page ?? 0) + 1,
        }));
    };

    const onSort = (event: DataTableSortEvent) => {
        const field = event.sortField as string;
        setLazyParams((prev) => ({
            ...prev,
            sortField: SORTABLE_FIELDS.includes(field) ? field : "updatedAt",
            sortOrder: event.sortOrder as SortOrderType,
        }));
    };

    // ✅ NEW: open details
    const openDetails = (row: IHandoverProcessListItem) => {
        if (!row.project?.id) return;
        setSelectedProjectId(row.project.id);
        setDetailsVisible(true);
    };

    const statusBody = (row: IHandoverProcessListItem) => (
        <span
            className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-xs font-medium ${
                statusTone[row.status] ?? "border-white/[0.06] bg-ink-850 text-ink-200"
            }`}
        >
            {row.status || "Unknown"}
        </span>
    );

    const projectBody = (row: IHandoverProcessListItem) => (
        <div className="flex flex-col">
            <span className="font-medium text-ink-100">{row.project?.name || "N/A"}</span>
        </div>
    );

    const senderBody = (row: IHandoverProcessListItem) => (
        <div className="flex flex-col">
            <span className="font-medium text-ink-100">{row.sender?.name || "—"}</span>
            <span className="text-xs text-ink-500">{row.sender?.email || ""}</span>
        </div>
    );

    const receiverBody = (row: IHandoverProcessListItem) => (
        <div className="flex flex-col">
            <span className="font-medium text-ink-100">{row.receiver?.name || "—"}</span>
            <span className="text-xs text-ink-500">{row.receiver?.email || ""}</span>
        </div>
    );

    const dateBody = (value: string | null) => {
        if (!value) return <span className="text-ink-500">—</span>;
        return (
            <span className="text-ink-300">
                {new Date(value).toLocaleDateString("en-GB", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                })}
            </span>
        );
    };

    const actionBody = (row: IHandoverProcessListItem) => (
        <div className="flex items-center gap-2">
            {/* ✅ NEW: View button */}
            <button
                type="button"
                onClick={(e) => {
                    e.stopPropagation();
                    openDetails(row);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-ocean-500/30 bg-ocean-500/10 px-2.5 py-1 text-xs font-semibold text-ocean-300 transition-colors hover:border-ocean-500/50 hover:bg-ocean-500/20 hover:text-ocean-200"
                title="View Details"
            >
                View
            </button>
            <button
                type="button"
                onClick={(e) => {
                    e.stopPropagation();
                    onEditChecklist?.(row);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-300 transition-colors hover:border-amber-500/50 hover:bg-amber-500/20 hover:text-amber-200"
                title="Edit Checklist"
            >
                Checklist
            </button>
            <button
                type="button"
                onClick={(e) => {
                    e.stopPropagation();
                    onEditProcess?.(row);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-bloom-500/30 bg-bloom-500/10 px-2.5 py-1 text-xs font-semibold text-bloom-300 transition-colors hover:border-bloom-500/50 hover:bg-bloom-500/20 hover:text-bloom-200"
                title="Edit Process"
            >
                Handover
            </button>
        </div>
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-ink-100">
                        All Handovers
                    </h1>
                    <p className="mt-1 text-sm text-ink-400">
                        Manage and track all handover processes.
                    </p>
                </div>
            </div>

            <Card padded={false}>
                <div className="border-b border-white/[0.06] p-4">
                    <Input
                        name="search"
                        placeholder="Search by project, sender, or receiver…"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        icon={<SearchIcon className="h-4 w-4" />}
                    />
                </div>

                <DataTable
                    value={data}
                    lazy
                    dataKey="id"
                    paginator
                    first={lazyParams.first}
                    rows={lazyParams.rows}
                    totalRecords={totalRecords}
                    onPage={onPage}
                    onSort={onSort}
                    sortField={lazyParams.sortField}
                    sortOrder={lazyParams.sortOrder}
                    loading={loading}
                    rowsPerPageOptions={[5, 10, 20, 50]}
                    emptyMessage="No handovers found"
                    className="handover-datatable"
                    responsiveLayout="scroll"
                    paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                    currentPageReportTemplate="Showing {first} to {last} of {totalRecords} entries"
                    onRowClick={(e) => openDetails(e.data as IHandoverProcessListItem)} // ✅ NEW
                    rowClassName={() => "cursor-pointer"} // ✅ NEW
                >
                    <Column field="id" header="ID" sortable style={{ width: "80px" }} />
                    <Column header="Project" body={projectBody} />
                    <Column header="Sender" body={senderBody} />
                    <Column header="Receiver" body={receiverBody} />
                    <Column field="status" header="Status" body={statusBody} sortable />
                    <Column
                        field="meetingDate"
                        header="Meeting Date"
                        sortable
                        body={(row: IHandoverProcessListItem) => dateBody(row.meetingDate)}
                    />
                    <Column
                        header="Edit Actions"
                        body={actionBody}
                        style={{ width: "260px" }}
                    />
                </DataTable>
            </Card>

            {/* ✅ NEW: Details dialog */}
            <HandoverFullResponce
                visible={detailsVisible}
                projectId={selectedProjectId}
                onHide={() => {
                    setDetailsVisible(false);
                    setSelectedProjectId(null);
                }}
            />
        </div>
    );
};

export default AllHandover;