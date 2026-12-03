import React, { type ChangeEvent, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Dropdown } from "primereact/dropdown";

import Input from "../../../components/ui/Input";
import Select from "../../../components/ui/Select";
import Textarea from "../../../components/ui/Textarea";

import { getUserService } from "../../../api/services/auth.service";

import type { RootState } from "../../../redux/store";
import type {
  IProjectRequest,
  ProjectStatus,
} from "../../../types/project/project.type";
import type { IUser } from "../../../types/employee.type";

const STATUS_OPTIONS: ProjectStatus[] = [
  "Processing", "Completed", "Process For Handover", "On Hold", "Cancelled",
];

interface Props {
  data: IProjectRequest;
  onChange: (updated: IProjectRequest) => void;
}

const ProjectInfoStep: React.FC<Props> = ({ data, onChange }) => {
  const dispatch = useDispatch();
  const authUser = useSelector((s: RootState) => s.auth.user);

  const [users, setUsers] = useState<IUser[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);

  // Fetch all users once when component mounts
  useEffect(() => {
    let cancelled = false;
    setUsersLoading(true);
    (async () => {
      try {
        const res = await getUserService(dispatch);
        if (!cancelled && res.Success && res.Result) {
          setUsers(res.Result);
        }
      } finally {
        if (!cancelled) setUsersLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [dispatch]);

  // Default owner = logged-in user when nothing is selected yet
  useEffect(() => {
    if (data.ownerId === undefined && authUser?.id !== undefined) {
      onChange({ ...data, ownerId: Number(authUser.id) });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authUser?.id]);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target as HTMLInputElement;
    let finalValue: any = value;

    if (type === "checkbox") {
      finalValue = (e.target as HTMLInputElement).checked;
    } else if (type === "number") {
      finalValue = value ? Number(value) : undefined;
    }

    onChange({ ...data, [name]: finalValue });
  };

  // Helper to generate a colorful gradient avatar based on the user's name
  const getAvatarGradient = (name: string) => {
    const gradients = [
      "from-bloom-400 to-ember-500",
      "from-ocean-400 to-bloom-500",
      "from-emerald-400 to-cyan-500",
      "from-amber-400 to-orange-500",
      "from-purple-400 to-pink-500",
    ];
    // Use the length of the name to deterministically pick a color
    const index = name.length % gradients.length;
    return gradients[index];
  };

  // Dropdown value template (shows when an option is selected)
  const selectedUserTemplate = (option: IUser | null, props: any) => {
    if (option) {
      return (
        <div className="flex items-center gap-3 px-1">
          <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${getAvatarGradient(option.name)} text-xs font-bold uppercase text-white shadow-sm`}>
            {option.name.charAt(0)}
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-ink-100">{option.name}</span>
            <span className="text-[10px] text-ink-400">{option.email}</span>
          </div>
        </div>
      );
    }
    return <span className="text-ink-500 pl-2">{props.placeholder}</span>;
  };

  // Dropdown item template (shows in the opened list)
  const userOptionTemplate = (option: IUser) => {
    return (
      <div className="flex items-center gap-3 p-2 rounded-xl transition-all duration-200 hover:bg-white/[0.04]">
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${getAvatarGradient(option.name)} text-sm font-bold uppercase text-white shadow-md`}>
          {option.name.charAt(0)}
        </div>
        <div className="flex flex-col min-w-0">
          <span className="text-sm font-semibold text-ink-100 truncate">{option.name}</span>
          <span className="text-xs text-ink-400 truncate">{option.email}</span>
        </div>
      </div>
    );
  };

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {/* Required fields */}
      <Input
        name="name"
        label="Project Name *"
        value={data.name}
        onChange={handleChange}
        placeholder="ABC Project"
        required
      />
      <Input
        name="clientName"
        label="Client Name *"
        value={data.clientName}
        onChange={handleChange}
        placeholder="MR BOB"
        required
      />

      {/* Description */}
      <div className="md:col-span-2">
        <Textarea
          name="description"
          label="Description"
          value={data.description || ""}
          onChange={handleChange}
          placeholder="Brief project description"
        />
      </div>

      {/* Status + Start Date */}
      <Select
        name="status"
        label="Status *"
        value={data.status}
        onChange={handleChange}
      >
        {STATUS_OPTIONS.map((s) => (
          <option key={s} value={s}>{s}</option>
        ))}
      </Select>

      <Input
        type="date"
        name="startDate"
        label="Start Date"
        value={data.startDate ? data.startDate.split("T")[0] : ""}
        onChange={handleChange}
      />

      {/* Current Team */}
      <Input
        name="currentTeam"
        label="Current Team"
        value={data.currentTeam || ""}
        onChange={handleChange}
        placeholder="e.g. Alpha Team"
      />

      {/* Combined Owner Dropdown & Details (Enhanced UI) */}
      <div className="flex flex-col gap-1.5 md:col-span-2">
        <label className="text-sm font-medium text-ink-200">
          Owner *
        </label>
        <Dropdown
          value={data.ownerId}
          onChange={(e) => onChange({ ...data, ownerId: e.value })}
          options={users}
          optionLabel="name"
          optionValue="id"
          placeholder={usersLoading ? "Loading users..." : "Search by name or email..."}
          filter
          filterBy="name,email"
          showClear
          disabled={usersLoading}
          valueTemplate={selectedUserTemplate}
          itemTemplate={userOptionTemplate}
          className="w-full rounded-xl border border-white/[0.08] bg-ink-850 p-1.5 shadow-sm focus-within:ring-2 focus-within:ring-bloom-500/50"
          // Adding PrimeReact Passthrough (pt) to style the internal filter box beautifully
          pt={{
            panel: { className: 'bg-ink-900 border border-white/[0.08] rounded-xl shadow-[0_20px_50px_-12px_rgba(0,0,0,0.7)]' },
            header: { className: 'bg-transparent border-b border-white/[0.06] p-3' },
            filterInput: { className: 'w-full bg-ink-850 border border-white/[0.08] rounded-lg py-2 px-3 text-sm text-ink-100 placeholder:text-ink-500 focus:outline-none focus:border-bloom-500/50 focus:ring-1 focus:ring-bloom-500/50 transition-all' },
            filterIcon: { className: 'text-ink-400 right-3' },
            wrapper: { className: 'p-1.5 custom-scrollbar max-h-60' },
            item: { className: 'bg-transparent p-0 m-0 border-none' }, // Removed default padding so our custom template fits edge-to-edge
          }}
        />
      </div>

      {/* isActive */}
      <div className="md:col-span-2 flex items-center gap-3 rounded-xl border border-white/[0.08] bg-ink-850 px-4 py-3 mt-2">
        <input
          type="checkbox"
          id="isActive"
          name="isActive"
          checked={data.isActive ?? true}
          onChange={handleChange}
          className="h-4 w-4 rounded border-white/20 bg-ink-900 accent-bloom-500"
        />
        <label htmlFor="isActive" className="text-sm font-medium text-ink-100">
          Active Project
        </label>
      </div>
    </div>
  );
};

export default ProjectInfoStep;