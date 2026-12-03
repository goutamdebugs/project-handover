import React from "react";

import Input from "../../../components/ui/Input";
import FileInput from "../../../components/ui/FileInput";
import Button from "../../../components/ui/Button";
import { TrashIcon, PlusIcon } from "../../../components/ui/Icons";

import type { IBackupOnboard } from "../../../types/project/onboard.type";

interface Props {
  data: IBackupOnboard[];
  onChange: (updated: IBackupOnboard[]) => void;
  error?: string;
}

const BackupsStep: React.FC<Props> = ({ data, onChange, error }) => {
  // Adds a new empty backup entry.
  const handleAdd = () => {
    onChange([
      ...data,
      { backupType: "", description: "", storageLocationUrl: "", file: null },
    ]);
  };

  // Removes the entry at the given index.
  const handleRemove = (index: number) => {
    onChange(data.filter((_, i) => i !== index));
  };

  // Updates a single field on a specific entry.
  const handleChange = (
    index: number,
    field: keyof IBackupOnboard,
    value: any
  ) => {
    const next = [...data];
    next[index] = { ...next[index], [field]: value };
    onChange(next);
  };

  return (
    <div className="space-y-4">
      {error && <p className="text-sm text-red-400">{error}</p>}

      {data.length === 0 && (
        <p className="text-sm text-ink-500">
          No backups yet. Click "Add Backup" below.
        </p>
      )}

      {data.map((item, index) => (
        <div
          key={index}
          className="relative rounded-xl border border-white/[0.08] bg-ink-850/30 p-4"
        >
          <button
            type="button"
            onClick={() => handleRemove(index)}
            className="absolute top-2 right-2 p-1 text-red-400 hover:text-red-300"
            aria-label="Remove"
          >
            <TrashIcon className="h-5 w-5" />
          </button>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 mt-2">
            <Input
              name={`backupType-${index}`}
              label="Backup Type *"
              value={item.backupType}
              onChange={(e) => handleChange(index, "backupType", e.target.value)}
              placeholder="e.g. Initial Database Dump"
              required
            />
            <Input
              name={`storageLocationUrl-${index}`}
              label="Storage Location URL (optional)"
              value={item.storageLocationUrl || ""}
              onChange={(e) =>
                handleChange(index, "storageLocationUrl", e.target.value)
              }
              placeholder="https://..."
            />
            <div className="md:col-span-2">
              <Input
                name={`description-${index}`}
                label="Description"
                value={item.description || ""}
                onChange={(e) =>
                  handleChange(index, "description", e.target.value)
                }
                placeholder="Optional description"
              />
            </div>
            <div className="md:col-span-2">
              <FileInput
                name={`backupFile-${index}`}
                label="Backup File *"
                value={item.file}
                onChange={(f) => handleChange(index, "file", f)}
                accept="*/*"
                required
                existing={!!item.existingFileUrl}
                hint={
                  item.existingFileUrl
                    ? `Current file: ${item.existingFileUrl}`
                    : "Upload a backup file for this entry"
                }
              />
            </div>
          </div>
        </div>
      ))}

      <Button type="button" variant="ghost" onClick={handleAdd}>
        <PlusIcon className="h-4 w-4 mr-2" />
        Add Backup
      </Button>
    </div>
  );
};

export default BackupsStep;