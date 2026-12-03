import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { Dialog } from "primereact/dialog";
import { getHandoverDitils } from "@/api/services/handover.process.service";
import type { IMeetingRequest } from "@/types/handover/handoverProcess.type";

interface Props {
  projectId: number | null;
  visible: boolean;
  onHide: () => void;
}

const statusTone: Record<string, string> = {
  Submitted: "bg-ocean-500/15 text-ocean-300 border-ocean-500/30",
  "In Review": "bg-amber-500/15 text-amber-300 border-amber-500/30",
  Approved: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  Accepted: "bg-bloom-500/15 text-bloom-300 border-bloom-500/30",
  Rejected: "bg-red-500/15 text-red-300 border-red-500/30",
};

const HandoverFullResponce = ({ projectId, visible, onHide }: Props) => {
  const dispatch = useDispatch();
  const [data, setData] = useState<IMeetingRequest | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (!visible || !projectId) return;

    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await getHandoverDitils(dispatch, projectId);
        if (res.Success) setData(res.Result);
        else setData(null);
      } catch (err) {
        console.error("Failed to load handover details", err);
        setData(null);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [dispatch, projectId, visible]);

  const field = (label: string, value: React.ReactNode) => (
    <div className="flex flex-col gap-1 rounded-lg border border-white/[0.06] bg-ink-900/60 p-3">
      <span className="text-[11px] font-semibold uppercase tracking-wide text-ink-500">
        {label}
      </span>
      <span className="text-sm text-ink-100 break-words">{value ?? "—"}</span>
    </div>
  );

  const Header = () => (
    <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
      <div className="flex items-center gap-2">
        <span className="h-2 w-2 rounded-full bg-bloom-400" />
        <h2 className="text-base font-semibold text-ink-100">Handover Details</h2>
      </div>
      <button
        type="button"
        onClick={onHide}
        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.06] bg-ink-850 text-ink-300 transition-colors hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-300"
        aria-label="Close"
        title="Close"
      >
        ✕
      </button>
    </div>
  );

  const Footer = () => (
    <div className="flex justify-end border-t border-white/[0.06] px-5 py-4">
      <button
        type="button"
        onClick={onHide}
        className="inline-flex items-center gap-2 rounded-lg border border-bloom-500/30 bg-bloom-500/10 px-4 py-2 text-sm font-semibold text-bloom-300 transition-colors hover:border-bloom-500/50 hover:bg-bloom-500/20 hover:text-bloom-200"
      >
        Close
      </button>
    </div>
  );

  return (
    <Dialog
      visible={visible}
      onHide={onHide}
      modal
      dismissableMask
      showHeader={false}
      closable={false}
      style={{ width: "720px", maxWidth: "95vw" }}
      contentClassName="!p-0 !bg-ink-950 !border !border-white/[0.06] !rounded-2xl overflow-hidden"
      maskClassName="!bg-black/60 backdrop-blur-sm"
      header={<Header />}
      footer={<Footer />}
    >
      <div className="max-h-[70vh] overflow-y-auto p-5">
        {loading && (
          <div className="flex items-center justify-center py-10">
            <span className="text-sm text-ink-400">Loading...</span>
          </div>
        )}

        {!loading && !data && (
          <div className="flex items-center justify-center py-10">
            <span className="text-sm text-ink-400">
              No handover details found.
            </span>
          </div>
        )}

        {!loading && data && (
          <>
            {/* Top summary */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-ink-900/60 p-4">
              <div>
                <p className="text-xs uppercase tracking-wide text-ink-500">
                  Project
                </p>
                <p className="text-lg font-semibold text-ink-100">
                  {data.project?.name || "N/A"}
                </p>
              </div>
              <span
                className={`inline-flex items-center rounded-lg border px-3 py-1 text-xs font-semibold ${
                  statusTone[data.status] ??
                  "border-white/[0.06] bg-ink-850 text-ink-200"
                }`}
              >
                {data.status || "Unknown"}
              </span>
            </div>

            {/* Details grid */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {field("Readiness Score", data.readinessScore ?? "—")}
              {field(
                "Meeting Date",
                data.meetingDate
                  ? new Date(data.meetingDate).toLocaleDateString("en-GB", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })
                  : "—"
              )}
              {field(
                "Sender",
                <div className="flex flex-col">
                  <span>{data.sender?.name || "—"}</span>
                  <span className="text-xs text-ink-500">
                    {data.sender?.email || ""}
                  </span>
                </div>
              )}
              {field(
                "Receiver",
                <div className="flex flex-col">
                  <span>{data.receiver?.name || "—"}</span>
                  <span className="text-xs text-ink-500">
                    {data.receiver?.email || ""}
                  </span>
                </div>
              )}
              {field("Reviewer", data.reviewer?.name ?? "—")}
              {field("Submission Notes", data.submissionNotes)}
              {field("Review Notes", data.reviewNotes)}
              {field("Acceptance Notes", data.acceptanceNotes)}
            </div>
          </>
        )}
      </div>
    </Dialog>
  );
};

export default HandoverFullResponce;