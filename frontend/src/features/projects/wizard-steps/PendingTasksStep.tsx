import React from "react";
import { useSelector } from "react-redux";

import Input from "../../../components/ui/Input";
import Select from "../../../components/ui/Select";
import Textarea from "../../../components/ui/Textarea";
import Button from "../../../components/ui/Button";
import { TrashIcon, PlusIcon } from "../../../components/ui/Icons";

import type { RootState } from "../../../redux/store";
import type { ICreatePendingTaskRequest } from "../../../types/project/pending-tasks.type";

const PRIORITY_OPTIONS = ["High", "Medium", "Low"];

interface Props {
  data: ICreatePendingTaskRequest[];
  onChange: (updated: ICreatePendingTaskRequest[]) => void;
}

const PendingTasksStep: React.FC<Props> = ({ data, onChange }) => {
  const user = useSelector((s: RootState) => s.auth.user);

  const handleAdd = () => {
    onChange([
      ...data,
      {
        task: "",
        description: "",
        priority: "Medium",
        dueDate: "",
        notes: "",
        assignee: user?.email ?? "",
      },
    ]);
  };

  const handleRemove = (index: number) => {
    onChange(data.filter((_, i) => i !== index));
  };

  const handleChange = (
    index: number,
    field: keyof ICreatePendingTaskRequest,
    value: string
  ) => {
    const next = [...data];
    next[index] = { ...next[index], [field]: value };
    onChange(next);
  };

  return (
    <div className="space-y-4">
      {data.length === 0 && (
        <p className="text-sm text-ink-500">No pending tasks yet.</p>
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
              name={`task-${index}`}
              label="Task *"
              value={item.task}
              onChange={(e) => handleChange(index, "task", e.target.value)}
              placeholder="e.g. Configure Nginx"
              required
            />
            <Select
              name={`priority-${index}`}
              label="Priority"
              value={item.priority || "Medium"}
              onChange={(e) => handleChange(index, "priority", e.target.value)}
            >
              {PRIORITY_OPTIONS.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </Select>

            <Input
              type="date"
              name={`dueDate-${index}`}
              label="Due Date"
              value={item.dueDate || ""}
              onChange={(e) => handleChange(index, "dueDate", e.target.value)}
            />

            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-ink-200">
                Assignee (auto)
              </label>
              <div className="rounded-xl border border-white/[0.08] bg-ink-850/50 px-3.5 py-3 text-sm text-ink-200">
                {user?.email ?? "—"}
              </div>
            </div>

            <div className="md:col-span-2">
              <Textarea
                name={`description-${index}`}
                label="Description"
                value={item.description || ""}
                onChange={(e) => handleChange(index, "description", e.target.value)}
                placeholder="Task description"
              />
            </div>

            <div className="md:col-span-2">
              <Textarea
                name={`notes-${index}`}
                label="Notes"
                value={item.notes || ""}
                onChange={(e) => handleChange(index, "notes", e.target.value)}
                placeholder="Additional notes"
              />
            </div>
          </div>
        </div>
      ))}

      <Button type="button" variant="ghost" onClick={handleAdd}>
        <PlusIcon className="h-4 w-4 mr-2" />
        Add Task
      </Button>
    </div>
  );
};

export default PendingTasksStep;