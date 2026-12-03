import React from "react";

import Input from "../../../components/ui/Input";
import FileInput from "../../../components/ui/FileInput";
import Button from "../../../components/ui/Button";
import { TrashIcon, PlusIcon } from "../../../components/ui/Icons";

import type { IArchitectureOnboard } from "../../../types/project/onboard.type";

interface Props {
  data: IArchitectureOnboard[];
  onChange: (updated: IArchitectureOnboard[]) => void;
  error?: string;
}

const ArchitectureStep: React.FC<Props> = ({ data, onChange, error }) => {
  // Adds a new empty architecture entry to the list.
  const handleAdd = () => {
    onChange([...data, { architectureName: "", file: null }]);
  };

  // Removes the entry at the given index.
  const handleRemove = (index: number) => {
    onChange(data.filter((_, i) => i !== index));
  };

  // Updates the name of a specific entry.
  const handleNameChange = (index: number, value: string) => {
    const next = [...data];
    next[index] = { ...next[index], architectureName: value };
    onChange(next);
  };

  // Updates the file of a specific entry.
  const handleFileChange = (index: number, file: File | null) => {
    const next = [...data];
    next[index] = { ...next[index], file };
    onChange(next);
  };

  return (
    <div className="space-y-4">
      {error && <p className="text-sm text-red-400">{error}</p>}

      {data.length === 0 && (
        <p className="text-sm text-ink-500">
          No architecture entries yet. Click "Add Architecture" below.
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
              name={`architectureName-${index}`}
              label="Architecture Name *"
              value={item.architectureName}
              onChange={(e) => handleNameChange(index, e.target.value)}
              placeholder="e.g. Frontend Architecture"
              required
            />
            <FileInput
              name={`architectureFile-${index}`}
              label="Architecture File *"
              value={item.file}
              onChange={(f) => handleFileChange(index, f)}
              accept="image/*,.pdf,.png,.jpg,.jpeg"
              required
              existing={!!item.existingFileUrl}
              hint={
                item.existingFileUrl
                  ? `Current file: ${item.existingFileUrl}`
                  : "Upload a file for this entry"
              }
            />
          </div>
        </div>
      ))}

      <Button type="button" variant="ghost" onClick={handleAdd}>
        <PlusIcon className="h-4 w-4 mr-2" />
        Add Architecture
      </Button>
    </div>
  );
};

export default ArchitectureStep;