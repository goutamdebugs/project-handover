import React, { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { Dialog } from "primereact/dialog";

import Button from "../../../components/ui/Button";
import Alert from "../../../components/ui/Alert";

import OthersStep from "../wizard-steps/OthersStep";

import {
  getOthersByProjectIdService,
  createOthersService,
  updateOthersService,
  deleteOthersService,
} from "../../../api/services/others.service";

import type { IOthersOnboard } from "../../../types/project/onboard.type";

interface Props {
  open: boolean;
  projectId: number;
  onClose: () => void;
  onChanged: () => void;
}

const EditOthersDialog: React.FC<Props> = ({
  open,
  projectId,
  onClose,
  onChanged,
}) => {
  const dispatch = useDispatch();

  const [data, setData] = useState<IOthersOnboard[]>([]);
  const [originalIds, setOriginalIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Fetch the Others list whenever the dialog is opened
  useEffect(() => {
    if (!open) return;
    let cancelled = false;

    setLoading(true);
    setError("");

    (async () => {
      try {
        const res = await getOthersByProjectIdService(dispatch, projectId);
        if (cancelled) return;

        if (res.Success && res.Result) {
          const mapped: IOthersOnboard[] = res.Result.map((o) => ({
            id: o.id,
            title: o.title,
            description: o.description,
            file: null,
            existingFileUrl: o.fileLocations,
          }));
          setData(mapped);
          setOriginalIds(
            mapped
              .map((o) => o.id)
              .filter((x): x is number => typeof x === "number")
          );
        } else {
          setData([]);
          setOriginalIds([]);
        }
      } catch {
        if (!cancelled) setError("Failed to load others data.");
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
      const o = data[i];
      if (!o.title.trim()) {
        setError(`Record #${i + 1}: title is required.`);
        return;
      }
      if (!o.description.trim()) {
        setError(`Record #${i + 1}: description is required.`);
        return;
      }
    }

    setSaving(true);
    setError("");

    try {
      const currentIds = data
        .map((o) => o.id)
        .filter((x): x is number => typeof x === "number");
      const deletedIds = originalIds.filter((id) => !currentIds.includes(id));

      for (const id of deletedIds) {
        await deleteOthersService(dispatch, projectId, id);
      }

      for (const o of data) {
        const fd = new FormData();
        fd.append("title", o.title);
        fd.append("description", o.description);
        if (o.file) fd.append("otherFile", o.file);

        if (o.id) {
          await updateOthersService(dispatch, projectId, o.id, fd);
        } else {
          await createOthersService(dispatch, projectId, fd);
        }
      }

      onChanged();
      onClose();
    } catch {
      setError("Failed to save changes.");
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
      header="Quick Edit — Others"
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
              <p className="text-sm text-ink-400">Loading details...</p>
            </div>
          ) : (
            <OthersStep data={data} onChange={setData} />
          )}
        </div>

        <div className="flex justify-end gap-3 border-t border-white/6 pt-4">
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

export default EditOthersDialog;