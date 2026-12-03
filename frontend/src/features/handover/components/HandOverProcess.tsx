import { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import {
    getHandOverProcess,
    createHandoverProcess,
    updateHandoverProcess,
    deleteHandoverProcess,
} from "@/api/services/handover.process.service";
import type {
    IHandoverProcessResponse,
    ICreateHandoverProcessRequest,
    IUpdateHandoverProcess,
    HandoverStatus,
} from "@/types/handover/handoverProcess.type";
import type { IUser } from "@/api";

import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Textarea from "@/components/ui/Textarea";
import Card from "@/components/ui/Card";
import UserSearchDropdown from "./UserSearchDropdown";

interface HandOverProcessProps {
    projectId: number;
    userId: string | number;
    userName: string;
    users?: IUser[];
    onReceiverChange?: (user: IUser) => void;
    onSuccess?: () => void;
}

const STATUS_OPTIONS: HandoverStatus[] = [
    "Submitted",
    "In Review",
    "Approved",
    "Accepted",
    "Rejected",
];

const HandOverProcess = ({
    projectId,
    userId,
    userName,
    users = [],
    onReceiverChange,
    onSuccess,
}: HandOverProcessProps) => {
    const dispatch = useDispatch();
    const numericProjectId = Number(projectId);

    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);  // chage button like update, crate , disable, loading
    const [existing, setExisting] = useState<IHandoverProcessResponse | null>(null);

    const [currentUserId, setCurrentUserId] = useState<number | string>(userId);
    const [currentUserName, setCurrentUserName] = useState<string>(userName);

    const [status, setStatus] = useState<HandoverStatus>("Submitted");
    const [readinessScore, setReadinessScore] = useState<string>("");
    const [meetingDate, setMeetingDate] = useState<string>("");
    const [meeting, setMeeting] = useState<string>("");
    const [submissionNotes, setSubmissionNotes] = useState<string>("");
    const [reviewNotes, setReviewNotes] = useState<string>("");
    const [acceptanceNotes, setAcceptanceNotes] = useState<string>("");

    useEffect(() => {
        setCurrentUserId(userId);
        setCurrentUserName(userName);
    }, [userId, userName]);

    useEffect(() => {
        if (!numericProjectId || isNaN(numericProjectId)) return;
        fetchData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [numericProjectId]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const res = (await getHandOverProcess(dispatch, numericProjectId)) as any;
            if (res?.Success && res?.Result) {
                const data = res.Result as IHandoverProcessResponse;
                setExisting(data);
                setStatus(data.status as HandoverStatus);
                setReadinessScore(data.readinessScore != null ? String(data.readinessScore) : "");
                setMeetingDate(data.meetingDate ? data.meetingDate.slice(0, 10) : "");
                setMeeting(data.meeting ?? "");
                setSubmissionNotes(data.submissionNotes ?? "");
                setReviewNotes(data.reviewNotes ?? "");
                setAcceptanceNotes(data.acceptanceNotes ?? "");

                if (data.receiver?.id) {
                    setCurrentUserId(data.receiver.id);
                    setCurrentUserName(data.receiver.name ?? "");
                }
            } else {
                setExisting(null);
            }
        } catch {
            setExisting(null);
        } finally {
            setLoading(false);
        }
    };

    const handleReceiverSelect = (user: IUser) => {
        setCurrentUserId(user.id);
        setCurrentUserName(user.name);
        onReceiverChange?.(user);
    };

    const handleCreate = async () => {
        const numericUserId = Number(currentUserId);
        if (!numericUserId || isNaN(numericUserId)) {
            alert("Receiver user is not valid");
            return;
        }
        setSaving(true);
        try {
            const payload: ICreateHandoverProcessRequest = {
                receiverId: numericUserId,
                status,
                readinessScore: readinessScore !== "" ? Number(readinessScore) : null,
                meetingDate: meetingDate || null,
                meeting: meeting || null,
                submissionNotes: submissionNotes || null,
            };
            const res = (await createHandoverProcess(dispatch, numericProjectId, payload)) as any;
            if (res?.Success && res?.Result) {
                setExisting(res.Result);
                onSuccess?.();
            }
        } catch (error) {
            console.error("Create failed", error);
        } finally {
            setSaving(false);
        }
    };

    const handleUpdate = async () => {
        if (!existing) return;
        const numericUserId = Number(currentUserId);
        setSaving(true);
        try {
            const payload: IUpdateHandoverProcess = {
                receiverId: !isNaN(numericUserId) ? numericUserId : undefined,
                status,
                readinessScore: readinessScore !== "" ? Number(readinessScore) : null,
                meetingDate: meetingDate || null,
                meeting: meeting || null,
                submissionNotes: submissionNotes || null,
                reviewNotes: reviewNotes || null,
                acceptanceNotes: acceptanceNotes || null,
            } as any;
            const res = (await updateHandoverProcess(
                dispatch,
                numericProjectId,
                existing.id,
                payload
            )) as any;
            if (res?.Success && res?.Result) {
                setExisting(res.Result);
                onSuccess?.();
            }
        } catch (error) {
            console.error("Update failed", error);
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!existing) return;
        if (!confirm("Are you sure you want to delete this handover?")) return;
        setSaving(true);
        try {
            const res = (await deleteHandoverProcess(dispatch, numericProjectId, existing.id)) as any;
            if (res?.Success) {
                setExisting(null);
                setStatus("Submitted");
                setReadinessScore("");
                setMeetingDate("");
                setMeeting("");
                setSubmissionNotes("");
                setReviewNotes("");
                setAcceptanceNotes("");
            }
        } catch (error) {
            console.error("Delete failed", error);
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <Card padded={false}>
                <div className="p-8 text-center">
                    <p className="text-sm text-ink-400">Loading handover…</p>
                </div>
            </Card>
        );
    }

    return (
        <Card padded={false}>
            <div className="flex flex-col gap-5 p-6">
                {/* <div className="flex items-center justify-between border-b border-white/[0.06] pb-4">
                    <h2 className="text-base font-semibold tracking-tight text-ink-100">
                        {existing ? "Update Handover Process" : "Create Handover Process"}
                    </h2>
                    {existing && (
                        <span className="rounded-lg border border-bloom-500/30 bg-bloom-500/10 px-2.5 py-1 text-xs font-medium text-bloom-300">
                            ID: {existing.id}
                        </span>
                    )}
                </div> */}

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-ink-200">
                            Sender (Project Owner)
                        </label>
                        <div className="flex h-11 items-center rounded-xl border border-white/[0.06] bg-ink-850 px-3.5 text-sm text-ink-300">
                            {existing?.sender?.name ?? "Auto from project"}
                        </div>
                    </div>

                    <div>
                        {users.length > 0 ? (
                            <UserSearchDropdown
                                label="Receiver"
                                users={users}
                                selectedUserId={currentUserId}
                                onSelect={handleReceiverSelect}
                                placeholder="Search receiver…"
                            />
                        ) : (
                            <>
                                <label className="mb-1.5 block text-sm font-medium text-ink-200">
                                    Receiver
                                </label>
                                <div className="flex h-11 items-center rounded-xl border border-white/[0.06] bg-ink-850 px-3.5 text-sm text-ink-300">
                                    {currentUserName || "—"}
                                </div>
                            </>
                        )}
                    </div>
                </div>

                <Select
                    label="Status"
                    name="status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as HandoverStatus)}
                >
                    {STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>
                            {s}
                        </option>
                    ))}
                </Select>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <Input
                        label="Readiness Score"
                        name="readinessScore"
                        type="number"
                        placeholder="0-100"
                        value={readinessScore}
                        onChange={(e) => setReadinessScore(e.target.value)}
                    />
                    <Input
                        label="Meeting Date"
                        name="meetingDate"
                        type="date"
                        value={meetingDate}
                        onChange={(e) => setMeetingDate(e.target.value)}
                    />
                    <Input
                        label="Meeting"
                        name="meeting"
                        type="text"
                        placeholder="Link or location"
                        value={meeting}
                        onChange={(e) => setMeeting(e.target.value)}
                    />
                </div>

                {status === "Submitted" && (
                    <Textarea
                        label="Submission Notes"
                        name="submissionNotes"
                        rows={3}
                        value={submissionNotes}
                        onChange={(e) => setSubmissionNotes(e.target.value)}
                    />
                )}

                {status === "In Review" && (
                    <Textarea
                        label="Review Notes"
                        name="reviewNotes"
                        rows={3}
                        value={reviewNotes}
                        onChange={(e) => setReviewNotes(e.target.value)}
                    />
                )}

                {status === "Approved" && (
                    <Textarea
                        label="Acceptance Notes"
                        name="acceptanceNotes"
                        rows={3}
                        value={acceptanceNotes}
                        onChange={(e) => setAcceptanceNotes(e.target.value)}
                    />
                )}

                {existing && status !== "Submitted" && existing.submissionNotes && (
                    <div className="rounded-xl border border-white/[0.06] bg-ink-850/60 p-3.5">
                        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-ink-400">
                            Submission Notes
                        </p>
                        <p className="whitespace-pre-wrap text-sm text-ink-200">
                            {existing.submissionNotes}
                        </p>
                    </div>
                )}

                {existing && status === "Approved" && existing.reviewNotes && (
                    <div className="rounded-xl border border-white/[0.06] bg-ink-850/60 p-3.5">
                        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-ink-400">
                            Review Notes
                        </p>
                        <p className="whitespace-pre-wrap text-sm text-ink-200">
                            {existing.reviewNotes}
                        </p>
                    </div>
                )}

                <div className="flex justify-end gap-3 border-t border-white/[0.06] pt-4">
                    {existing && (
                        <Button
                            type="button"
                            variant="danger"
                            onClick={handleDelete}
                            disabled={saving}
                        >
                            Delete
                        </Button>
                    )}
                    {existing ? (
                        <Button
                            type="button"
                            variant="bloom"
                            onClick={handleUpdate}
                            loading={saving}
                            disabled={saving}
                        >
                            {saving ? "Updating…" : "Update"}
                        </Button>
                    ) : (
                        <Button
                            type="button"
                            variant="primary"
                            onClick={handleCreate}
                            loading={saving}
                            disabled={saving}
                        >
                            {saving ? "Creating…" : "Create"}
                        </Button>
                    )}
                </div>
            </div>
        </Card>
    );
};

export default HandOverProcess;