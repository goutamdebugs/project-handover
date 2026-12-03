import React from "react";
import Input from "../../../components/ui/Input";
import Textarea from "../../../components/ui/Textarea";
import FileInput from "../../../components/ui/FileInput";
import Button from "../../../components/ui/Button";
import { TrashIcon, PlusIcon } from "../../../components/ui/Icons";
import type { IOthersOnboard } from "../../../types/project/onboard.type";

interface Props {
  data: IOthersOnboard[];
  onChange: (updated: IOthersOnboard[]) => void;
  error?: string;
}

const OthersStep: React.FC<Props> = ({ data, onChange, error }) => {
  // Add a new empty entry to the others list
  const handleAdd = () => {
    onChange([...data, { title: "", description: "", file: null }]);
  };

  // Remove the specified entry by index
  const handleRemove = (index: number) => {
    onChange(data.filter((_, i) => i !== index));
  };

  // Update a specific field for a given index
  const handleChange = (index: number, field: keyof IOthersOnboard, value: any) => {
    const next = [...data];
    next[index] = { ...next[index], [field]: value };
    onChange(next);
  };

  return (
    <div className="space-y-4">
      {/* Explanatory banner for the user */}
      <div className="mb-4 rounded-xl border border-bloom-500/20 bg-bloom-500/10 p-4">
        <h4 className="text-sm font-semibold text-bloom-200 mb-1">
          Additional Information (Optional)
        </h4>
        <p className="text-xs text-bloom-100/70 leading-relaxed">
          Use this final step to add any extra project details, handover documents, credentials, 
          or miscellaneous files that did not fit into the previous sections. 
          You can add as many entries as you need.
        </p>
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}

      {data.length === 0 && (
        <p className="text-sm text-ink-500">
          No additional details yet. Click "Add Details" below if you want to include something.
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
              name={`othersTitle-${index}`}
              label="Title *"
              value={item.title}
              onChange={(e) => handleChange(index, "title", e.target.value)}
              placeholder="e.g. Server Credentials / Handover Doc"
              required
            />
            
            <FileInput
              name={`othersFile-${index}`}
              label="File Attachment (Optional)"
              value={item.file}
              onChange={(f) => handleChange(index, "file", f)}
              accept="*/*"
              existing={!!item.existingFileUrl}
              hint={
                item.existingFileUrl
                  ? `Current file: ${item.existingFileUrl}`
                  : "Upload an associated file"
              }
            />

            <div className="md:col-span-2">
              <Textarea
                name={`othersDescription-${index}`}
                label="Description *"
                value={item.description}
                onChange={(e) => handleChange(index, "description", e.target.value)}
                placeholder="Briefly describe this entry or paste text details here"
                required
              />
            </div>
          </div>
        </div>
      ))}

      <Button type="button" variant="ghost" onClick={handleAdd}>
        <PlusIcon className="h-4 w-4 mr-2" />
        Add Details
      </Button>
    </div>
  );
};

export default OthersStep;