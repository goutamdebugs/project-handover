import React from "react";

import Input from "../../../components/ui/Input";
import Select from "../../../components/ui/Select";
import Textarea from "../../../components/ui/Textarea";
import Button from "../../../components/ui/Button";
import { TrashIcon, PlusIcon } from "../../../components/ui/Icons";

import type {
  ICreateKnownIssueRequest,
  KnownIssueStatus,
} from "../../../types/project/known-issues.type";

const SEVERITY_OPTIONS = ["Low", "Medium", "High", "Critical"];
const STATUS_OPTIONS: KnownIssueStatus[] = [
  "open", "in_progress", "resolved", "closed",
];

interface Props {
  data: ICreateKnownIssueRequest[];
  onChange: (updated: ICreateKnownIssueRequest[]) => void;
}

const KnownIssuesStep: React.FC<Props> = ({ data, onChange }) => {
  const handleAdd = () => {
    onChange([
      ...data,
      {
        title: "",
        description: "",
        severity: "Low",
        workaround: "",
        status: "open",
      },
    ]);
  };

  const handleRemove = (index: number) => {
    onChange(data.filter((_, i) => i !== index));
  };

  const handleChange = (
    index: number,
    field: keyof ICreateKnownIssueRequest,
    value: string
  ) => {
    const next = [...data];
    next[index] = { ...next[index], [field]: value };
    onChange(next);
  };

  return (
    <div className="space-y-4">
      {data.length === 0 && (
        <p className="text-sm text-ink-500">No known issues yet.</p>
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
              name={`title-${index}`}
              label="Issue Title *"
              value={item.title}
              onChange={(e) => handleChange(index, "title", e.target.value)}
              placeholder="e.g. API Timeout"
              required
            />
            <Select
              name={`severity-${index}`}
              label="Severity"
              value={item.severity || "Low"}
              onChange={(e) => handleChange(index, "severity", e.target.value)}
            >
              {SEVERITY_OPTIONS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </Select>

            <Select
              name={`status-${index}`}
              label="Status"
              value={item.status || "open"}
              onChange={(e) => handleChange(index, "status", e.target.value)}
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </Select>

            <Input
              name={`workaround-${index}`}
              label="Workaround"
              value={item.workaround || ""}
              onChange={(e) => handleChange(index, "workaround", e.target.value)}
              placeholder="Any temporary fix?"
            />

            <div className="md:col-span-2">
              <Textarea
                name={`description-${index}`}
                label="Description"
                value={item.description || ""}
                onChange={(e) => handleChange(index, "description", e.target.value)}
                placeholder="Details of the issue"
              />
            </div>
          </div>
        </div>
      ))}

      <Button type="button" variant="ghost" onClick={handleAdd}>
        <PlusIcon className="h-4 w-4 mr-2" />
        Add Known Issue
      </Button>
    </div>
  );
};

export default KnownIssuesStep;