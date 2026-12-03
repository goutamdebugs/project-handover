import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { Dialog } from "primereact/dialog";

import AllHandover from "./AllHandover";
import HandoverChecklistPage from "./HandoverChecklistPage";
import HandoverChecklistManager from "./components/HandoverChecklistManager";
import HandOverProcess from "./components/HandOverProcess";

import { getUserService } from "@/api";
import type { IUser } from "@/api";
import type { IHandoverProcessListItem } from "@/types/handover/handoverProcess.type";

type EditMode = "checklist" | "process" | null;

const ParentHandeler = () => {
    const dispatch = useDispatch();

    const [users, setUsers] = useState<IUser[]>([]);
    const [editMode, setEditMode] = useState<EditMode>(null);
    const [selectedHandover, setSelectedHandover] =
        useState<IHandoverProcessListItem | null>(null);
    const [refreshKey, setRefreshKey] = useState<number>(0);

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const res = await getUserService(dispatch);
                const userData = (res?.Result as IUser[]) || [];
                setUsers(userData);
            } catch (e) {
                console.error("Failed to fetch users", e);
            }
        };
        fetchUsers();
    }, [dispatch]);

    const handleEditChecklist = (row: IHandoverProcessListItem) => {
        setSelectedHandover(row);
        setEditMode("checklist");
    };

    const handleEditProcess = (row: IHandoverProcessListItem) => {
        setSelectedHandover(row);
        setEditMode("process");
    };

    const closeModal = () => {
        setEditMode(null);
        setSelectedHandover(null);
    };

    const handleSuccess = () => {
        closeModal();
        setRefreshKey((k) => k + 1);
    };

    return (
        <div className="space-y-6">
            <HandoverChecklistPage />

            <AllHandover
                onEditChecklist={handleEditChecklist}
                onEditProcess={handleEditProcess}
                refreshKey={refreshKey}
            />

            <Dialog
                visible={editMode !== null}
                onHide={closeModal}
                header={
                    editMode === "checklist"
                        ? "Edit Handover Checklist"
                        : "Edit Handover Process"
                }
                modal
                draggable={false}
                resizable={false}
                className="handover-dialog"
                style={{ width: "64rem", maxWidth: "96vw" }}
            >
                <div className="pt-1">
                    {editMode === "checklist" && selectedHandover?.project?.id && (
                        <HandoverChecklistManager projectId={selectedHandover.project.id} />
                    )}

                    {editMode === "process" && selectedHandover?.project?.id && (
                        <HandOverProcess
                            projectId={selectedHandover.project.id}
                            userId={selectedHandover.receiver?.id ?? ""}
                            userName={selectedHandover.receiver?.name ?? ""}
                            users={users}
                            onSuccess={handleSuccess}
                        />
                    )}
                </div>
            </Dialog>
        </div>
    );
};

export default ParentHandeler;