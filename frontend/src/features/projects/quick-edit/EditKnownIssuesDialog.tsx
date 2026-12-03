import React, { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { Dialog } from "primereact/dialog";

import Button from "../../../components/ui/Button";
import Alert from "../../../components/ui/Alert";

import KnownIssuesStep from "../wizard-steps/KnownIssuesStep";

import {
  getAllKnownIssuesService,
  createKnownIssueService,
  updateKnownIssueService,
  deleteKnownIssueService,
} from "../../../api/services/known-issues.service";

import type {
  ICreateKnownIssueRequest,
  KnownIssueStatus,
} from "../../../types/project/known-issues.type";

interface Props {
  open: boolean;
  projectId: number;
  onClose: () => void;
  onChanged: () => void;
}

const EditKnownIssuesDialog: React.FC<Props> = ({
  open,
  projectId,
  onClose,
  onChanged,
}) => {
  const dispatch = useDispatch();

  const [data, setData] = useState<ICreateKnownIssueRequest[]>([]);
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
        const res = await getAllKnownIssuesService(dispatch, projectId);
        if (cancelled) return;

        if (res.Success && res.Result) {
          const mapped: ICreateKnownIssueRequest[] = res.Result.map((k) => ({
            id: k.id,
            title: k.title,
            description: k.description ?? "",
            severity: k.severity ?? "Low",
            workaround: k.workaround ?? "",
            status: (k.status ?? "open") as KnownIssueStatus,
          }));
          setData(mapped);
          setOriginalIds(
            mapped
              .map((k) => k.id)
              .filter((x): x is number => typeof x === "number")
          );
        } else {
          setData([]);
          setOriginalIds([]);
        }
      } catch {
        if (!cancelled) setError("Failed to load known issues.");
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
      if (!data[i].title.trim()) {
        setError(`Known issue #${i + 1}: title is required.`);
        return;
      }
    }

    setSaving(true);
    setError("");

    try {
      const currentIds = data
        .map((k) => k.id)
        .filter((x): x is number => typeof x === "number");
      const deletedIds = originalIds.filter((id) => !currentIds.includes(id));

      for (const id of deletedIds) {
        await deleteKnownIssueService(dispatch, projectId, id);
      }

      for (const k of data) {
        const payload: ICreateKnownIssueRequest = {
          title: k.title,
          description: k.description,
          severity: k.severity,
          workaround: k.workaround,
          status: k.status,
        };

        if (k.id) {
          await updateKnownIssueService(dispatch, projectId, k.id, payload);
        } else {
          await createKnownIssueService(dispatch, projectId, payload);
        }
      }

      onChanged();
      onClose();
    } catch {
      setError("Failed to save known issues.");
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
      header="Quick Edit — Known Issues"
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
              <p className="text-sm text-ink-400">Loading known issues...</p>
            </div>
          ) : (
            <KnownIssuesStep data={data} onChange={setData} />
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

export default EditKnownIssuesDialog;