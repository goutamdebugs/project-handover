import React, { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { Dialog } from "primereact/dialog";

import Button from "../../../components/ui/Button";
import Alert from "../../../components/ui/Alert";

import PendingTasksStep from "../wizard-steps/PendingTasksStep";

import {
  getAllPendingTasksService,
  createPendingTaskService,
  updatePendingTaskService,
  deletePendingTaskService,
} from "../../../api/services/pending-tasks.service";

import type { ICreatePendingTaskRequest } from "../../../types/project/pending-tasks.type";

interface Props {
  open: boolean;
  projectId: number;
  onClose: () => void;
  onChanged: () => void;
}

const EditPendingTasksDialog: React.FC<Props> = ({
  open,
  projectId,
  onClose,
  onChanged,
}) => {
  const dispatch = useDispatch();

  const [data, setData] = useState<ICreatePendingTaskRequest[]>([]);
  const [originalIds, setOriginalIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    let cancelled = false;

    setLoading(true);
    setError("");

    (async () => {
      try {
        const res = await getAllPendingTasksService(dispatch, projectId);
        if (cancelled) return;

        if (res.Success && res.Result) {
          const mapped: ICreatePendingTaskRequest[] = res.Result.map((t) => ({
            id: t.id,
            task: t.task,
            description: t.description ?? "",
            priority: t.priority ?? "Medium",
            dueDate: t.dueDate ? t.dueDate.split("T")[0] : "",
            notes: t.notes ?? "",
            assignee: t.assignee ?? "",
          }));
          setData(mapped);
          setOriginalIds(
            mapped
              .map((t) => t.id)
              .filter((x): x is number => typeof x === "number")
          );
        } else {
          setData([]);
          setOriginalIds([]);
        }
      } catch {
        if (!cancelled) setError("Failed to load pending tasks.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [open, projectId, dispatch]);

  const handleSave = async () => {
    for (let i = 0; i < data.length; i++) {
      if (!data[i].task.trim()) {
        setError(`Pending task #${i + 1}: task is required.`);
        return;
      }
    }

    setSaving(true);
    setError("");

    try {
      const currentIds = data
        .map((t) => t.id)
        .filter((x): x is number => typeof x === "number");
      const deletedIds = originalIds.filter((id) => !currentIds.includes(id));

      for (const id of deletedIds) {
        await deletePendingTaskService(dispatch, projectId, id);
      }

      for (const t of data) {
        const payload: ICreatePendingTaskRequest = {
          task: t.task,
          description: t.description,
          priority: t.priority,
          dueDate: t.dueDate,
          notes: t.notes,
          assignee: t.assignee,
        };

        if (t.id) {
          await updatePendingTaskService(dispatch, projectId, t.id, payload);
        } else {
          await createPendingTaskService(dispatch, projectId, payload);
        }
      }

      onChanged();
      onClose();
    } catch {
      setError("Failed to save pending tasks.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog
      visible={open}
      onHide={() => {
        if (saving) return;
        onClose();
      }}
      header="Quick Edit — Pending Tasks"
      modal
      draggable={false}
      resizable={false}
      className="handover-dialog"
      style={{ width: "48rem", maxWidth: "94vw" }}
    >
      <div className="flex flex-col gap-5 pt-1">
        {error && (
          <Alert tone="error" title="Error">
            {error}
          </Alert>
        )}

        <div className="min-h-[30vh]">
          {loading ? (
            <div className="flex h-full items-center justify-center py-12">
              <p className="text-sm text-ink-400">Loading pending tasks...</p>
            </div>
          ) : (
            <PendingTasksStep data={data} onChange={setData} />
          )}
        </div>

        <div className="flex justify-end gap-3 border-t border-white/[0.06] pt-4">
          <Button variant="ghost" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleSave}
            loading={saving}
            disabled={saving || loading}
          >
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </div>
    </Dialog>
  );
};

export default EditPendingTasksDialog;