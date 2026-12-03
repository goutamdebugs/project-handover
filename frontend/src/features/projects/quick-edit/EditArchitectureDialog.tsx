import React, { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { Dialog } from "primereact/dialog";

import Button from "../../../components/ui/Button";
import Alert from "../../../components/ui/Alert";

import ArchitectureStep from "../wizard-steps/ArchitectureStep";

import {
  getAllArchitecturesService,
  createArchitectureService,
  updateArchitectureService,
  deleteArchitectureService,
} from "../../../api/services/architecture.service";

import type { IArchitectureOnboard } from "../../../types/project/onboard.type";

interface Props {
  open: boolean;
  projectId: number;
  onClose: () => void;
  onChanged: () => void;
}

const EditArchitectureDialog: React.FC<Props> = ({
  open,
  projectId,
  onClose,
  onChanged,
}) => {
  const dispatch = useDispatch();

  const [data, setData] = useState<IArchitectureOnboard[]>([]);
  const [originalIds, setOriginalIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Fetches the architecture list whenever the dialog is opened.
  useEffect(() => {
    if (!open) return;
    let cancelled = false;

    setLoading(true);
    setError("");

    (async () => {
      try {
        const res = await getAllArchitecturesService(dispatch, projectId);
        if (cancelled) return;

        if (res.Success && res.Result) {
          const mapped: IArchitectureOnboard[] = res.Result.map((a) => ({
            id: a.id,
            architectureName: a.architectureName,
            file: null,
            existingFileUrl: a.architectureFile,
          }));
          setData(mapped);
          setOriginalIds(
            mapped
              .map((a) => a.id)
              .filter((x): x is number => typeof x === "number")
          );
        } else {
          setData([]);
          setOriginalIds([]);
        }
      } catch {
        if (!cancelled) setError("Failed to load architecture data.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [open, projectId, dispatch]);

  // Saves changes: deletes removed entries, updates existing ones and
  // creates new ones. Files are only uploaded when the user selected one.
  const handleSave = async () => {
    for (let i = 0; i < data.length; i++) {
      const a = data[i];
      if (!a.architectureName.trim()) {
        setError(`Architecture #${i + 1}: name is required.`);
        return;
      }
      if (!a.file && !a.existingFileUrl) {
        setError(`Architecture #${i + 1}: file is required.`);
        return;
      }
    }

    setSaving(true);
    setError("");

    try {
      const currentIds = data
        .map((a) => a.id)
        .filter((x): x is number => typeof x === "number");
      const deletedIds = originalIds.filter((id) => !currentIds.includes(id));

      for (const id of deletedIds) {
        await deleteArchitectureService(dispatch, projectId, id);
      }

      for (const a of data) {
        const fd = new FormData();
        fd.append("architectureName", a.architectureName);
        if (a.file) fd.append("fileUpload", a.file);

        if (a.id) {
          await updateArchitectureService(dispatch, projectId, a.id, fd);
        } else {
          await createArchitectureService(dispatch, projectId, fd);
        }
      }

      onChanged();
      onClose();
    } catch {
      setError("Failed to save architecture changes.");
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
      header="Quick Edit — Architecture"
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
              <p className="text-sm text-ink-400">Loading architecture...</p>
            </div>
          ) : (
            <ArchitectureStep data={data} onChange={setData} />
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

export default EditArchitectureDialog;