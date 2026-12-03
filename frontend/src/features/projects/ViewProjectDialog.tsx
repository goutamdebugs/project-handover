import React, { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { Dialog } from "primereact/dialog";

import Button from "../../components/ui/Button";
import Alert from "../../components/ui/Alert";
import { getBlob } from "../../api/axiosServices";
import { getProjectFullDetailsService } from "../../api/services/project.service";

import type { IProjectFullDetailsResponse } from "../../types/project/project.type";

interface Props {
  open: boolean;
  projectId: number;
  onClose: () => void;
}

/* ---------------- Icons ---------------- */

const DownloadIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" y1="15" x2="12" y2="3" />
  </svg>
);

const BuildingIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="4" y="2" width="16" height="20" rx="2" />
    <path d="M9 22v-4h6v4M8 6h.01M16 6h.01M8 10h.01M16 10h.01M8 14h.01M16 14h.01" />
  </svg>
);

const LayersIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="12 2 2 7 12 12 22 7 12 2" />
    <polyline points="2 17 12 22 22 17" />
    <polyline points="2 12 12 17 22 12" />
  </svg>
);

const DatabaseIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <ellipse cx="12" cy="5" rx="9" ry="3" />
    <path d="M3 5v14a9 3 0 0 0 18 0V5" />
    <path d="M3 12a9 3 0 0 0 18 0" />
  </svg>
);

const BugIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m8 2 1.88 1.88M14.12 3.88 16 2M9 7.13v-1a3.003 3.003 0 1 1 6 0v1" />
    <path d="M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6Z" />
    <path d="M12 20v-9M6.53 9C4.6 8.8 3 7.1 3 5M6 13H2M6 17l-2 2M18 5c0 2.1-1.6 3.8-3.5 4M22 13h-4M18 17l2 2" />
  </svg>
);

const ListIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
  </svg>
);

const GitIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="18" cy="18" r="3" />
    <circle cx="6" cy="6" r="3" />
    <path d="M6 21V9a9 9 0 0 0 9 9" />
  </svg>
);

const ExternalLinkIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    <polyline points="15 3 21 3 21 9" />
    <line x1="10" y1="14" x2="21" y2="3" />
  </svg>
);

const UserIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

const CheckCircleIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </svg>
);

const CalendarIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <path d="M16 2v4M8 2v4M3 10h18" />
  </svg>
);

const HashIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="4" y1="9" x2="20" y2="9" />
    <line x1="4" y1="15" x2="20" y2="15" />
    <line x1="10" y1="3" x2="8" y2="21" />
    <line x1="16" y1="3" x2="14" y2="21" />
  </svg>
);

const UsersIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

const FileTextIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="16" y1="13" x2="8" y2="13" />
    <line x1="16" y1="17" x2="8" y2="17" />
  </svg>
);

const BoxIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
    <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
    <line x1="12" y1="22.08" x2="12" y2="12" />
  </svg>
);

/* ---------------- Palette Constants & Helpers ---------------- */

const statusTone: Record<string, string> = {
  Processing: "bg-[#d8e9f3] text-[#1e5373] border-[#8dbdd8]/60",
  Completed: "bg-emerald-50 text-emerald-800 border-emerald-300",
  Handover: "bg-[#b2d3e6]/60 text-[#1e5373] border-[#68a7ca]/50",
  "On Hold": "bg-amber-50 text-amber-800 border-amber-300",
  Cancelled: "bg-rose-50 text-rose-800 border-rose-300",
};

const severityTone: Record<string, string> = {
  critical: "bg-rose-50 text-rose-800 border-rose-300",
  high: "bg-orange-50 text-orange-800 border-orange-300",
  medium: "bg-amber-50 text-amber-800 border-amber-300",
  low: "bg-[#d8e9f3] text-[#1e5373] border-[#8dbdd8]/60",
};

const priorityTone: Record<string, string> = {
  critical: "bg-rose-50 text-rose-800 border-rose-300",
  high: "bg-orange-50 text-orange-800 border-orange-300",
  medium: "bg-amber-50 text-amber-800 border-amber-300",
  low: "bg-emerald-50 text-emerald-800 border-emerald-300",
};

const issueStatusTone: Record<string, string> = {
  open: "bg-rose-50 text-rose-800 border-rose-300",
  "in progress": "bg-amber-50 text-amber-800 border-amber-300",
  resolved: "bg-emerald-50 text-emerald-800 border-emerald-300",
  closed: "bg-[#d8e9f3] text-[#2c4756] border-[#b2d3e6]",
};

const defaultTone = "border-[#b2d3e6] bg-[#d8e9f3]/60 text-[#1e5373]";

const toneFrom = (
  map: Record<string, string>,
  key?: string | null,
): string | undefined => {
  if (!key) return undefined;
  return map[key] ?? map[key.toLowerCase()] ?? map[key.trim()];
};

const formatDate = (iso?: string) => {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const buildFileUrl = (folder: "architecture" | "backup" | "others", filename: string) => {
  const base = import.meta.env.VITE_FILE_BASE_URL || "http://localhost:5000/uploads";
  return `${base}/${folder}/${filename}`;
};

/* ---------------- Themed UI Primitives ---------------- */

const Section = ({
  title,
  count,
  icon,
  children,
}: {
  title: string;
  count?: number;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) => (
  <section className="space-y-3.5">
    <div className="flex items-center justify-between rounded-xl bg-gradient-to-r from-[#0f2738] via-[#16384c] to-[#1e5373] px-4 py-3 shadow-md ring-1 ring-[#305e7a]">
      <div className="flex items-center gap-3">
        {icon && (
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-[#d8e9f3] ring-1 ring-[#4390bc]/50">
            {icon}
          </span>
        )}
        <h3 className="text-sm font-extrabold tracking-wider text-white uppercase">
          {title}
        </h3>
      </div>

      {typeof count === "number" && (
        <span className="rounded-full bg-[#8dbdd8] px-3 py-0.5 text-[11px] font-bold text-[#0f2738] shadow-sm">
          {count} {count === 1 ? "item" : "items"}
        </span>
      )}
    </div>
    {children}
  </section>
);

const Field = ({
  label,
  value,
  icon,
  full,
}: {
  label: string;
  value: React.ReactNode;
  icon?: React.ReactNode;
  full?: boolean;
}) => (
  <div
    className={
      "rounded-xl border border-[#dbe9f2] bg-[#f6fbfe] px-3.5 py-2.5 shadow-xs " +
      (full ? "col-span-2 md:col-span-3" : "")
    }
  >
    <div className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-[#4390bc]">
      {icon && <span className="text-[#4390bc]">{icon}</span>}
      {label}
    </div>
    <div className="mt-1 text-sm font-semibold leading-relaxed text-[#16384c] break-words">
      {value ?? "—"}
    </div>
  </div>
);

const Badge = ({
  text,
  tone,
}: {
  text: string;
  tone?: string;
}) => (
  <span
    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold capitalize shadow-sm ${tone ?? defaultTone}`}
  >
    <span className="h-1.5 w-1.5 rounded-full bg-current opacity-90" />
    {text}
  </span>
);

const Card = ({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) => (
  <div
    className={`rounded-2xl border border-[#b2d3e6] bg-white p-5 shadow-sm transition-all duration-200 hover:border-[#8dbdd8] hover:shadow-md ${className}`}
  >
    {children}
  </div>
);

const EmptyHint = ({ text }: { text: string }) => (
  <div className="rounded-2xl border border-dashed border-[#8dbdd8] bg-[#d8e9f3]/40 px-4 py-6 text-center">
    <p className="text-xs font-semibold text-[#4390bc]">{text}</p>
  </div>
);

const LongText = ({ children }: { children?: string | null }) => (
  <p className="whitespace-pre-wrap rounded-xl border border-[#b2d3e6] bg-[#d8e9f3]/25 px-4 py-3 text-sm font-medium leading-relaxed text-[#1e5373]">
    {children || "—"}
  </p>
);

/* ---------------- Component ---------------- */

const ViewProjectDialog: React.FC<Props> = ({ open, projectId, onClose }) => {
  const dispatch = useDispatch();

  // --- Fetch and Display States ---
  const [data, setData] = useState<IProjectFullDetailsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  // --- File Download State ---
  const [downloadingKey, setDownloadingKey] = useState<string | null>(null);

  // Trigger project data fetch upon dialog opening
  useEffect(() => {
    if (!open) return;
    let cancelled = false;

    setLoading(true);
    setError("");
    setData(null);

    (async () => {
      try {
        const res = await getProjectFullDetailsService(dispatch, projectId);
        if (cancelled) return;
        if (res.Success && res.Result) {
          setData(res.Result);
        } else {
          setError(res.Error || "Failed to load complete project details.");
        }
      } catch {
        if (!cancelled) setError("Failed to load complete project details.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [open, projectId, dispatch]);

  const handleDownload = async (
    key: string,
    folder: "architecture" | "backup" | "others",
    filename: string,
    fallbackName: string,
  ) => {
    setDownloadingKey(key);
    try {
      const url = buildFileUrl(folder, filename);
      const blob = await getBlob(dispatch, url, false);
      const objectUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = objectUrl;
      a.download = fallbackName || filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(objectUrl);
    } catch {
      // Global interceptor handles the HTTP errors
    } finally {
      setDownloadingKey(null);
    }
  };

  const renderBody = () => {
    if (loading) {
      return (
        <div className="flex flex-col items-center justify-center gap-3 py-20">
          <div className="h-9 w-9 animate-spin rounded-full border-3 border-[#b2d3e6] border-t-[#4390bc]" />
          <p className="text-sm font-semibold text-[#4390bc]">Compiling comprehensive project details…</p>
        </div>
      );
    }

    if (error || !data) {
      return (
        <Alert tone="error" title="Error">
          {error || "No comprehensive data available."}
        </Alert>
      );
    }

    return (
      <div className="max-h-[72vh] space-y-7 overflow-y-auto pr-2">
        {/* ─── Project Overview ─── */}
        <Section
          title="Project Foundation & Overview"
          icon={<BuildingIcon className="h-4 w-4" />}
        >
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#16384c] via-[#1e5373] to-[#2c688f] p-6 shadow-lg ring-1 ring-[#305e7a]">
            <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#8dbdd8]/10 blur-2xl" />
            <div className="pointer-events-none absolute -bottom-20 -left-10 h-40 w-40 rounded-full bg-[#4390bc]/20 blur-2xl" />

            <div className="relative flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8dbdd8]">
                  Project Identity
                </p>
                <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-white drop-shadow-sm">
                  {data.name}
                </h2>
                <p className="mt-1.5 inline-flex items-center gap-2 text-sm font-semibold text-[#d8e9f3]">
                  <BuildingIcon className="h-4 w-4 text-[#8dbdd8]" />
                  {data.clientName || "—"}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  text={data.status}
                  tone={toneFrom(statusTone, data.status) ?? defaultTone}
                />
                <Badge
                  text={data.isActive ? "Active" : "Inactive"}
                  tone={
                    data.isActive
                      ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                      : "bg-white/90 text-[#2c4756] border-[#b2d3e6]"
                  }
                />
              </div>
            </div>
          </div>

          <Card>
            <div className="mb-3 flex items-center gap-2">
              <span className="h-4 w-1 rounded-full bg-[#4390bc]" />
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#1e5373]">
                General Specifications
              </h4>
            </div>

            <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
              <Field
                label="Project ID"
                icon={<HashIcon className="h-3 w-3" />}
                value={String(data.id)}
              />
              <Field
                label="Client Name"
                icon={<BuildingIcon className="h-3 w-3" />}
                value={data.clientName || "—"}
              />
              <Field
                label="Status"
                value={
                  <Badge
                    text={data.status}
                    tone={toneFrom(statusTone, data.status) ?? defaultTone}
                  />
                }
              />
              <Field
                label="Start Date"
                value={formatDate(data.startDate)}
                icon={<CalendarIcon className="h-3 w-3" />}
              />
              <Field
                label="Current Team"
                icon={<UsersIcon className="h-3 w-3" />}
                value={data.currentTeam || "—"}
              />
              <Field
                label="Owner"
                icon={<UserIcon className="h-3 w-3" />}
                value={
                  data.owner
                    ? `${data.owner.name}${
                        data.owner.email ? ` · ${data.owner.email}` : ""
                      }`
                    : data.ownerId ?? "—"
                }
              />
              <Field
                label="Manager"
                icon={<UserIcon className="h-3 w-3" />}
                value={data.managerId ?? "—"}
              />
              <Field
                label="Receiver"
                icon={<UserIcon className="h-3 w-3" />}
                value={data.reciverId ?? "—"}
              />
              <Field
                label="Active State"
                value={
                  <Badge
                    text={data.isActive ? "Active" : "Inactive"}
                    tone={
                      data.isActive
                        ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                        : "bg-[#d8e9f3] text-[#2c4756] border-[#b2d3e6]"
                    }
                  />
                }
              />
            </div>

            {data.description && (
              <div className="mt-6">
                <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#4390bc]">
                  <FileTextIcon className="h-3 w-3" />
                  Description
                </div>
                <LongText>{data.description}</LongText>
              </div>
            )}
          </Card>
        </Section>

        {/* ─── Architecture ─── */}
        <Section
          title="Architecture Files & Diagrams"
          count={data.architecture?.length ?? 0}
          icon={<LayersIcon className="h-4 w-4" />}
        >
          {!data.architecture?.length ? (
            <EmptyHint text="No architecture records found for this project." />
          ) : (
            <div className="space-y-3">
              {data.architecture.map((a) => (
                <Card key={a.id} className="p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#16384c]">
                        {a.architectureName}
                      </p>
                      <p className="mt-0.5 truncate text-xs font-semibold text-[#68a7ca]">
                        {a.architectureFile || "No file attached"}
                      </p>
                    </div>
                    {a.architectureFile && (
                      <Button
                        variant="ghost"
                        className="border border-[#8dbdd8] bg-[#d8e9f3]/60 text-[#1e5373] hover:bg-[#b2d3e6] font-semibold"
                        onClick={() =>
                          handleDownload(
                            `arch-${a.id}`,
                            "architecture",
                            a.architectureFile,
                            a.architectureFile,
                          )
                        }
                        disabled={downloadingKey === `arch-${a.id}`}
                      >
                        <DownloadIcon className="h-4 w-4" />
                        {downloadingKey === `arch-${a.id}` ? "…" : "Download"}
                      </Button>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </Section>

        {/* ─── Backups ─── */}
        <Section
          title="Backups & Storage Details"
          count={data.backup?.length ?? 0}
          icon={<DatabaseIcon className="h-4 w-4" />}
        >
          {!data.backup?.length ? (
            <EmptyHint text="No database backups recorded." />
          ) : (
            <div className="space-y-3">
              {data.backup.map((b) => (
                <Card key={b.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex items-center gap-2">
                        <Badge
                          text={b.backupType || "Backup"}
                          tone="bg-[#d8e9f3] text-[#1e5373] border-[#8dbdd8]"
                        />
                      </div>
                      {b.description && (
                        <p className="text-sm font-semibold text-[#1e5373]">
                          {b.description}
                        </p>
                      )}
                      {b.storageLocationUrl &&
                        (/^https?:\/\//i.test(b.storageLocationUrl.trim()) ? (
                          <a
                            href={b.storageLocationUrl.trim()}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-bold text-[#4390bc] hover:text-[#1e5373] hover:underline break-all"
                          >
                            <ExternalLinkIcon className="h-3 w-3 shrink-0" />
                            {b.storageLocationUrl.trim()}
                          </a>
                        ) : (
                          <p className="inline-flex items-center gap-1 text-xs font-semibold text-[#68a7ca] break-all">
                            <ExternalLinkIcon className="h-3 w-3 shrink-0" />
                            {b.storageLocationUrl.trim()}
                          </p>
                        ))}
                    </div>
                    {b.fileUpload && (
                      <Button
                        variant="ghost"
                        className="border border-[#8dbdd8] bg-[#d8e9f3]/60 text-[#1e5373] hover:bg-[#b2d3e6] font-semibold"
                        onClick={() =>
                          handleDownload(
                            `backup-${b.id}`,
                            "backup",
                            b.fileUpload,
                            b.fileUpload,
                          )
                        }
                        disabled={downloadingKey === `backup-${b.id}`}
                      >
                        <DownloadIcon className="h-4 w-4" />
                        {downloadingKey === `backup-${b.id}` ? "…" : "Download"}
                      </Button>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </Section>

        {/* ─── Known Issues ─── */}
        <Section
          title="Known Issues & Mitigation Logs"
          count={data.knownIssue?.length ?? 0}
          icon={<BugIcon className="h-4 w-4" />}
        >
          {!data.knownIssue?.length ? (
            <EmptyHint text="No known issues found." />
          ) : (
            <div className="space-y-3">
              {data.knownIssue.map((k) => (
                <Card key={k.id} className="p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-bold text-[#16384c]">
                      {k.title}
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      {k.severity && (
                        <Badge
                          text={k.severity}
                          tone={toneFrom(severityTone, k.severity) ?? defaultTone}
                        />
                      )}
                      {k.status && (
                        <Badge
                          text={k.status}
                          tone={toneFrom(issueStatusTone, k.status) ?? defaultTone}
                        />
                      )}
                    </div>
                  </div>
                  {k.description && (
                    <p className="mt-2 text-sm font-medium leading-relaxed text-[#1e5373]">
                      {k.description}
                    </p>
                  )}
                  {k.workaround && (
                    <div className="mt-3 rounded-xl border border-[#b2d3e6] bg-[#d8e9f3]/40 px-3.5 py-2.5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#4390bc]">
                        Proposed Workaround
                      </p>
                      <p className="mt-0.5 text-xs font-semibold leading-relaxed text-[#16384c]">
                        {k.workaround}
                      </p>
                    </div>
                  )}
                </Card>
              ))}
            </div>
          )}
        </Section>

        {/* ─── Pending Tasks ─── */}
        <Section
          title="Pending Deliverables & Tasks"
          count={data.pendingTask?.length ?? 0}
          icon={<ListIcon className="h-4 w-4" />}
        >
          {!data.pendingTask?.length ? (
            <EmptyHint text="No pending tasks are scheduled." />
          ) : (
            <div className="space-y-3">
              {data.pendingTask.map((t) => (
                <Card key={t.id} className="p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-bold text-[#16384c]">
                      {t.task}
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      {t.priority && (
                        <Badge
                          text={t.priority}
                          tone={toneFrom(priorityTone, t.priority) ?? defaultTone}
                        />
                      )}
                      {t.dueDate && (
                        <Badge
                          text={`Due ${formatDate(t.dueDate)}`}
                          tone="bg-[#d8e9f3] text-[#1e5373] border-[#8dbdd8]"
                        />
                      )}
                    </div>
                  </div>
                  {t.description && (
                    <p className="mt-2 text-sm font-medium leading-relaxed text-[#1e5373]">
                      {t.description}
                    </p>
                  )}
                  {t.notes && (
                    <div className="mt-3 rounded-xl border border-[#b2d3e6] bg-[#d8e9f3]/40 px-3.5 py-2.5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#4390bc]">
                        Important Notes
                      </p>
                      <p className="mt-0.5 text-xs font-semibold leading-relaxed text-[#16384c]">
                        {t.notes}
                      </p>
                    </div>
                  )}
                  {t.assignee && (
                    <p className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#4390bc]">
                      <UserIcon className="h-3 w-3" />
                      Assigned Delegate:{" "}
                      <span className="font-bold text-[#16384c]">
                        {t.assignee}
                      </span>
                    </p>
                  )}
                </Card>
              ))}
            </div>
          )}
        </Section>

        {/* ─── Repository ─── */}
        <Section
          title="Source Code & Repository Info"
          icon={<GitIcon className="h-4 w-4" />}
        >
          {!data.repository ? (
            <EmptyHint text="Source repository has not been linked." />
          ) : (
            <Card>
              <div className="flex flex-col gap-3 border-b border-[#b2d3e6]/60 pb-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h4 className="text-base font-bold text-[#16384c]">
                    {data.repository.name || "—"}
                  </h4>
                  <p className="mt-0.5 text-xs font-bold text-[#4390bc]">
                    {data.repository.provider || "Unknown provider"}
                  </p>
                </div>
                {data.repository.url && (
                  <a
                    href={data.repository.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#8dbdd8] bg-[#d8e9f3]/60 px-3 py-1.5 text-xs font-bold text-[#1e5373] transition-all hover:bg-[#b2d3e6] shadow-sm"
                  >
                    <ExternalLinkIcon className="h-3.5 w-3.5" />
                    Navigate to Source Code
                  </a>
                )}
              </div>

              <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3">
                <Field
                  label="Master / Main Branch"
                  value={
                    <code className="rounded-md border border-[#8dbdd8]/70 bg-[#d8e9f3]/50 px-2 py-1 text-xs font-bold text-[#1e5373]">
                      {data.repository.mainBranch || "—"}
                    </code>
                  }
                />
                <Field
                  label="Development Branch"
                  value={
                    <code className="rounded-md border border-[#8dbdd8]/70 bg-[#d8e9f3]/50 px-2 py-1 text-xs font-bold text-[#1e5373]">
                      {data.repository.developmentBranch || "—"}
                    </code>
                  }
                />
                <Field
                  label="Release Branch"
                  value={
                    <code className="rounded-md border border-[#8dbdd8]/70 bg-[#d8e9f3]/50 px-2 py-1 text-xs font-bold text-[#1e5373]">
                      {data.repository.releaseBranch || "—"}
                    </code>
                  }
                />
                <Field
                  label="Branching Workflow"
                  value={data.repository.branchingStrategy}
                />
                <Field
                  label="Repository Layout"
                  value={data.repository.monorepoStructure}
                />
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#4390bc]">
                    Command for Deployment/Build
                  </div>
                  <pre className="overflow-x-auto rounded-xl border border-[#1e5373] bg-[#16384c] px-3.5 py-3 text-xs font-mono leading-relaxed text-[#b2d3e6] shadow-inner">
                    <code>{data.repository.buildCommands || "—"}</code>
                  </pre>
                </div>
                <div>
                  <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#4390bc]">
                    Command for Testing
                  </div>
                  <pre className="overflow-x-auto rounded-xl border border-[#1e5373] bg-[#16384c] px-3.5 py-3 text-xs font-mono leading-relaxed text-[#d8e9f3] shadow-inner">
                    <code>{data.repository.testCommands || "—"}</code>
                  </pre>
                </div>
              </div>

              {data.repository.importants && (
                <div className="mt-6">
                  <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#4390bc]">
                    <CheckCircleIcon className="h-3 w-3" />
                    Essential Guidelines
                  </div>
                  <LongText>{data.repository.importants}</LongText>
                </div>
              )}
            </Card>
          )}
        </Section>

        {/* ─── Others (Misc Details) ─── */}
        <Section
          title="Miscellaneous Files & Credentials"
          count={data.others?.length ?? 0}
          icon={<BoxIcon className="h-4 w-4" />}
        >
          {!data.others?.length ? (
            <EmptyHint text="No additional credentials or miscellaneous documents found." />
          ) : (
            <div className="space-y-3">
              {data.others.map((o) => (
                <Card key={o.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <p className="text-sm font-bold text-[#16384c]">
                        {o.title}
                      </p>
                      {o.description && (
                        <p className="text-sm font-medium leading-relaxed text-[#1e5373]">
                          {o.description}
                        </p>
                      )}
                    </div>
                    {o.fileLocations && (
                      <Button
                        variant="ghost"
                        className="border border-[#8dbdd8] bg-[#d8e9f3]/60 text-[#1e5373] hover:bg-[#b2d3e6] font-semibold"
                        onClick={() =>
                          handleDownload(
                            `other-${o.id}`,
                            "others",
                            o.fileLocations as string,
                            o.fileLocations as string
                          )
                        }
                        disabled={downloadingKey === `other-${o.id}`}
                      >
                        <DownloadIcon className="h-4 w-4" />
                        {downloadingKey === `other-${o.id}` ? "…" : "Download File"}
                      </Button>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </Section>
      </div>
    );
  };

  return (
    <Dialog
      visible={open}
      onHide={onClose}
      header={
        <div className="flex flex-col">
          <span className="text-lg font-bold text-[#1e5373] tracking-tight">
            Complete Project Profile & Records
          </span>
          {data?.name && (
            <span className="text-xs font-semibold text-[#4390bc]">
              {data.name}
              {data.clientName ? ` · Client: ${data.clientName}` : ""}
            </span>
          )}
        </div>
      }
      modal
      draggable={false}
      resizable={false}
      className="handover-dialog rounded-2xl overflow-hidden shadow-2xl border border-[#b2d3e6]"
      style={{ width: "60rem", maxWidth: "94vw" }}
    >
      <div className="pt-2 rounded-xl bg-gradient-to-b from-[#d8e9f3]/40 to-[#d8e9f3]/15 p-4 border border-[#b2d3e6]/60">
        {renderBody()}
        <div className="mt-6 flex justify-end border-t border-[#b2d3e6] pt-4">
          <Button
            variant="ghost"
            onClick={onClose}
            className="border border-[#8dbdd8] bg-white text-[#1e5373] hover:bg-[#d8e9f3] font-bold px-6 shadow-sm"
          >
            Close Overview
          </Button>
        </div>
      </div>
    </Dialog>
  );
};

export default ViewProjectDialog;