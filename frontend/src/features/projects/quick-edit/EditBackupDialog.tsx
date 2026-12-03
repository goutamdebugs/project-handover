import React, { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { Dialog } from "primereact/dialog";

import Button from "../../../components/ui/Button";
import Alert from "../../../components/ui/Alert";

import BackupsStep from "../wizard-steps/BackupsStep";

import {
  getAllBackupsService,
  createBackupService,
  updateBackupService,
  deleteBackupService,
} from "../../../api/services/backup.service";

import type { IBackupOnboard } from "../../../types/project/onboard.type";

interface Props {
  open: boolean;
  projectId: number;
  onClose: () => void;
  onChanged: () => void;
}

const EditBackupsDialog: React.FC<Props> = ({
  open,
  projectId,
  onClose,
  onChanged,
}) => {
  const dispatch = useDispatch();

  const [data, setData] = useState<IBackupOnboard[]>([]);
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
        const res = await getAllBackupsService(dispatch, projectId);
        if (cancelled) return;

        if (res.Success && res.Result) {
          const mapped: IBackupOnboard[] = res.Result.map((b) => ({
            id: b.id,
            backupType: b.backupType,
            description: b.description ?? "",
            storageLocationUrl: b.storageLocationUrl ?? "",
            file: null,
            existingFileUrl: b.fileUpload,
          }));
          setData(mapped);
          setOriginalIds(
            mapped
              .map((b) => b.id)
              .filter((x): x is number => typeof x === "number")
          );
        } else {
          setData([]);
          setOriginalIds([]);
        }
      } catch {
        if (!cancelled) setError("Failed to load backup data.");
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
      const b = data[i];
      if (!b.backupType.trim()) {
        setError(`Backup #${i + 1}: type is required.`);
        return;
      }
      if (!b.file && !b.existingFileUrl) {
        setError(`Backup #${i + 1}: file is required.`);
        return;
      }
    }

    setSaving(true);
    setError("");

    try {
      const currentIds = data
        .map((b) => b.id)
        .filter((x): x is number => typeof x === "number");
      const deletedIds = originalIds.filter((id) => !currentIds.includes(id));

      for (const id of deletedIds) {
        await deleteBackupService(dispatch, projectId, id);
      }

      for (const b of data) {
        const fd = new FormData();
        fd.append("backupType", b.backupType);
        if (b.description) fd.append("description", b.description);
        if (b.storageLocationUrl) fd.append("storageLocationUrl", b.storageLocationUrl);
        if (b.file) fd.append("fileUpload", b.file);

        if (b.id) {
          await updateBackupService(dispatch, projectId, b.id, fd);
        } else {
          await createBackupService(dispatch, projectId, fd);
        }
      }

      onChanged();
      onClose();
    } catch {
      setError("Failed to save backup changes.");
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
      header="Quick Edit — Backups"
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
              <p className="text-sm text-ink-400">Loading backups...</p>
            </div>
          ) : (
            <BackupsStep data={data} onChange={setData} />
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

export default EditBackupsDialog;