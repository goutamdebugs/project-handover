import React, { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { Dialog } from "primereact/dialog";

import Button from "../../../components/ui/Button";
import Alert from "../../../components/ui/Alert";

import RepositoriesStep, {
  INITIAL_REPOSITORY,
} from "../wizard-steps/RepositoriesStep";

import {
  getRepositoryService,
  createRepositoryService,
  updateRepositoryService,
} from "../../../api/services/repository.service";

import type { IRepositoriesRequest } from "../../../types/project/repositories.type";

interface Props {
  open: boolean;
  projectId: number;
  onClose: () => void;
  onChanged: () => void;
}

const EditRepositoryDialog: React.FC<Props> = ({
  open,
  projectId,
  onClose,
  onChanged,
}) => {
  const dispatch = useDispatch();

  const [form, setForm] = useState<IRepositoriesRequest>(INITIAL_REPOSITORY);
  const [exists, setExists] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Fetch existing repository when dialog opens
  useEffect(() => {
    if (!open) return;
    let cancelled = false;

    setLoading(true);
    setError("");

    (async () => {
      try {
        const res = await getRepositoryService(dispatch, projectId);
        if (cancelled) return;

        if (res.Success && res.Result) {
          // Repository exists → prefill form
          const r = res.Result;
          setForm({
            name: r.name ?? "",
            url: r.url ?? "",
            provider: r.provider ?? "GitHub",
            mainBranch: r.mainBranch ?? "",
            developmentBranch: r.developmentBranch ?? "",
            releaseBranch: r.releaseBranch ?? "",
            branchingStrategy: r.branchingStrategy ?? "",
            monorepoStructure: r.monorepoStructure ?? "",
            buildCommands: r.buildCommands ?? "",
            testCommands: r.testCommands ?? "",
            importants: r.importants ?? "",
          });
          setExists(true);
        } else {
          // No repository yet → create mode
          setForm(INITIAL_REPOSITORY);
          setExists(false);
        }
      } catch {
        if (!cancelled) {
          // 404 / not found → treat as create mode
          setForm(INITIAL_REPOSITORY);
          setExists(false);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [open, projectId, dispatch]);

  const handleSave = async () => {
    // Validation
    if (!form.name.trim()) {
      setError("Repository name is required.");
      return;
    }
    if (!form.url.trim()) {
      setError("Repository URL is required.");
      return;
    }
    if (!form.provider.trim()) {
      setError("Provider is required.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const res = exists
        ? await updateRepositoryService(dispatch, projectId, form)
        : await createRepositoryService(dispatch, projectId, form);

      if (res.Success) {
        onChanged();
        onClose();
      } else {
        setError(res.Error || "Failed to save repository.");
      }
    } catch {
      setError("Failed to save repository changes.");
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
      header={exists ? "Quick Edit — Repository" : "Add — Repository"}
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
              <p className="text-sm text-ink-400">Loading repository...</p>
            </div>
          ) : (
            <RepositoriesStep data={form} onChange={setForm} />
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
            {saving ? "Saving..." : exists ? "Save Changes" : "Add Repository"}
          </Button>
        </div>
      </div>
    </Dialog>
  );
};

export default EditRepositoryDialog;