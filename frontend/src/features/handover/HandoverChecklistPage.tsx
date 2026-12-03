import { useState } from "react";
import { useDispatch } from "react-redux";
import { Dialog } from "primereact/dialog";

import { getAllProjectsService, getUserService } from "@/api";
import type { IProjectResponse } from "@/types/project/project.type";
import type { IUser } from "@/api";

import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { PlusIcon } from "@/components/ui/Icons";

import HandoverChecklistManager from "./components/HandoverChecklistManager";
import HandOverProcess from "./components/HandOverProcess";
import UserSearchDropdown from "./components/UserSearchDropdown";

const HandoverChecklistPage = () => {
    const dispatch = useDispatch();

    const [projects, setProjects] = useState<IProjectResponse[]>([]);
    const [users, setUsers] = useState<IUser[]>([]);

    const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);
    const [selectedUserId, setSelectedUserId] = useState<number | string | null>(null);
    const [selectUsername, setSelectUserName] = useState<string>("");

    const [projectSearch, setProjectSearch] = useState<string>("");
    const [showProjectList, setShowProjectList] = useState<boolean>(false);

    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

    const handleOpenModal = () => {
        setIsModalOpen(true);
        if (projects.length === 0) fetchProjectData();
        if (users.length === 0) fetchUserData();
    };

    const fetchProjectData = async () => {
        try {
            const fetchProject = await getAllProjectsService(dispatch);
            const result = fetchProject?.Result as any;
            const projectData = result?.data ? result.data : result || [];
            setProjects(projectData);
        } catch (error) {
            console.error("Failed to fetch projects", error);
        }
    };

    const fetchUserData = async () => {
        try {
            const fetchUser = await getUserService(dispatch);
            const userData = fetchUser?.Result || [];
            setUsers(userData);
        } catch (error) {
            console.error("Failed to fetch users", error);
        }
    };

    const filteredProjects = projects.filter(
        (p) =>
            p.name.toLowerCase().includes(projectSearch.toLowerCase()) ||
            (p.owner?.name || "").toLowerCase().includes(projectSearch.toLowerCase())
    );

    const handleProjectSelect = (proj: IProjectResponse) => {
        setSelectedProjectId(proj.id);
        setProjectSearch(`${proj.name} - ${proj.owner?.name || "N/A"}`);
        setShowProjectList(false);
    };

    const handleUserSelect = (user: IUser) => {
        setSelectedUserId(user.id);
        setSelectUserName(user.name);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedProjectId(null);
        setSelectedUserId(null);
        setProjectSearch("");
        setSelectUserName("");
        setShowProjectList(false);
    };

    return (
        <>
            <div className="flex w-full justify-end">
                <Button variant="primary" onClick={handleOpenModal}>
                    <PlusIcon className="h-4 w-4" />
                    Create Handover
                </Button>
            </div>

            <Dialog
                visible={isModalOpen}
                onHide={handleCloseModal}
                header="Create Handover Checklist"
                modal
                draggable={false}
                resizable={false}
                className="handover-dialog"
                style={{
                    width: "72rem",
                    maxWidth: "96vw",
                    height: "88vh",         
                }}
                contentStyle={{
                    display: "flex",
                    flexDirection: "column",
                    padding: 0,
                    overflow: "hidden",     
                }}
            >
                {/* Scrollable content area */}
                <div className="flex flex-1 flex-col gap-6 overflow-y-auto p-6">
                    <Card padded={false} className="overflow-visible">
                        <div className="grid grid-cols-1 gap-6 p-5 md:grid-cols-2">
                            {/* Project dropdown */}
                            <div className="relative">
                                <label className="mb-1.5 block text-sm font-medium text-ink-200">
                                    Select Project
                                </label>
                                <input
                                    type="text"
                                    placeholder="Search project…"
                                    value={projectSearch}
                                    onFocus={() => setShowProjectList(true)}
                                    onChange={(e) => {
                                        setProjectSearch(e.target.value);
                                        setSelectedProjectId(null);
                                    }}
                                    className="block h-11 w-full rounded-xl border border-white/[0.08] bg-ink-850 px-3.5 text-sm text-ink-100 placeholder:text-ink-500 transition-all hover:border-white/[0.12] focus:border-bloom-500/60 focus:outline-none focus:ring-4 focus:ring-bloom-500/15"
                                />
                                {showProjectList && (
                                    <ul className="absolute z-30 mt-1 max-h-48 w-full overflow-x-hidden overflow-y-auto rounded-xl border border-white/[0.08] bg-ink-850 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.7)]">
                                        {filteredProjects.length > 0 ? (
                                            filteredProjects.map((proj) => (
                                                <li
                                                    key={proj.id}
                                                    onClick={() => handleProjectSelect(proj)}
                                                    className="flex cursor-pointer items-center justify-between gap-2 border-b border-white/[0.04] px-3.5 py-2.5 text-sm last:border-b-0 hover:bg-white/[0.06]"
                                                >
                                                    <span className="truncate font-medium text-ink-200">
                                                        {proj.name}
                                                    </span>
                                                    <span className="shrink-0 rounded-md border border-white/[0.06] bg-ink-900 px-2 py-0.5 text-xs text-ink-400">
                                                        {proj.owner?.name || "N/A"}
                                                    </span>
                                                </li>
                                            ))
                                        ) : (
                                            <li className="px-3.5 py-2.5 text-sm text-ink-500">
                                                No projects found
                                            </li>
                                        )}
                                    </ul>
                                )}
                            </div>

                            <UserSearchDropdown
                                label="Select User"
                                users={users}
                                selectedUserId={selectedUserId}
                                onSelect={handleUserSelect}
                            />
                        </div>
                    </Card>

                    {selectedProjectId && selectedUserId && (
                        <>
                            <HandoverChecklistManager projectId={selectedProjectId} />
                            <HandOverProcess
                                projectId={selectedProjectId}
                                userId={selectedUserId}
                                userName={selectUsername}
                                users={users}
                                onSuccess={handleCloseModal}
                            />
                        </>
                    )}

                    {!selectedProjectId && !selectedUserId && (
                        <div className="flex flex-1 items-center justify-center rounded-2xl border border-dashed border-white/[0.08] bg-ink-900/40 p-12 text-center">
                            <p className="text-sm font-medium text-ink-500">
                                Please select a Project and User to load the checklist manager.
                            </p>
                        </div>
                    )}
                </div>
            </Dialog>
        </>
    );
};

export default HandoverChecklistPage;