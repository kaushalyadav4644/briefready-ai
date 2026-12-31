
import { Handle, Position } from "@xyflow/react";

import {
  FileText,
  AlertTriangle,
  CheckCircle2,
  GitBranch,
  ArrowUpRight,
  ArrowDownLeft,
  ShieldAlert,
  Info,
  Route,
  Layers3,
  Network
} from "lucide-react";

export default function RequirementNode({ data }) {
  const status = data.status || "pending";

  const statusStyles = {
    completed: {
      text: "text-emerald-400",
      background: "bg-emerald-500/10",
      label: "Completed"
    },
    pending: {
      text: "text-amber-400",
      background: "bg-amber-500/10",
      label: "Pending"
    },
    blocked: {
      text: "text-red-400",
      background: "bg-red-500/10",
      label: "Blocked"
    }
  };

  const currentStatus =
    statusStyles[status] || statusStyles.pending;

  const upstreamCount = data.upstreamCount || 0;
  const downstreamCount = data.downstreamCount || 0;

  const impactCount =
    data.downstreamImpactCount ??
    data.impactCount ??
    downstreamCount;

  const isCriticalPath = Boolean(data.isCriticalPath);
  const isInBlockedChain = Boolean(data.isInBlockedChain);

  const isCritical =
    Boolean(data.isCriticalDependency) ||
    isCriticalPath ||
    isInBlockedChain ||
    status === "blocked" ||
    data.originalStatus === "conflicting" ||
    data.originalStatus === "missing";

  const borderStyle = isCriticalPath
    ? "border-red-400/70 shadow-red-950/40"
    : isCritical
    ? "border-orange-400/50 shadow-orange-950/30"
    : "border-violet-400/30 shadow-violet-950/30";

  return (
    <div
      className={`relative w-72 rounded-xl border bg-[#151D33] p-4 shadow-xl transition-all duration-200 hover:-translate-y-1 ${borderStyle}`}
    >
      {/* TARGET CONNECTION */}

      <Handle
        type="target"
        position={Position.Top}
        className="!h-3 !w-3 !border-2 !border-white !bg-violet-500"
      />

      {/* HEADER */}

      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileText
            size={17}
            className="text-violet-400"
          />

          <span className="text-xs font-semibold text-slate-400">
            {data.code || "REQ"}
          </span>
        </div>

        {isCriticalPath ? (
          <div
            className="flex items-center gap-1 rounded-md bg-red-500/15 px-2 py-1"
            title="Part of the longest dependency path"
          >
            <Route size={13} className="text-red-400" />

            <span className="text-[10px] font-bold text-red-400">
              CRITICAL PATH
            </span>
          </div>
        ) : isCritical ? (
          <div className="flex items-center gap-1 rounded-md bg-orange-500/10 px-2 py-1">
            <ShieldAlert
              size={13}
              className="text-orange-400"
            />

            <span className="text-[10px] font-bold text-orange-400">
              CRITICAL
            </span>
          </div>
        ) : status === "completed" ? (
          <CheckCircle2
            size={17}
            className="text-emerald-400"
          />
        ) : (
          <AlertTriangle
            size={17}
            className="text-amber-400"
          />
        )}
      </div>

      {/* REQUIREMENT TITLE */}

      <h3 className="mb-2 text-sm font-bold leading-5 text-white">
        {data.label || "Untitled requirement"}
      </h3>

      {/* DESCRIPTION */}

      <p className="mb-3 line-clamp-3 text-xs leading-5 text-slate-400">
        {data.description || "No description available."}
      </p>

      {/* CATEGORY AND STATUS */}

      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="rounded-md bg-violet-500/10 px-2 py-1 text-xs text-violet-300">
          {data.type || "Requirement"}
        </span>

        <span
          className={`rounded-md px-2 py-1 text-xs font-semibold ${currentStatus.text} ${currentStatus.background}`}
        >
          {currentStatus.label}
        </span>
      </div>

      {/* INTELLIGENCE BADGES */}

      {(isCriticalPath || isInBlockedChain) && (
        <div className="mb-3 flex flex-wrap gap-2">

          {isCriticalPath && (
            <span className="flex items-center gap-1 rounded-md border border-red-400/20 bg-red-500/10 px-2 py-1 text-[10px] font-bold text-red-300">
              <Route size={11} />
              Critical path
            </span>
          )}

          {isInBlockedChain && (
            <span className="flex items-center gap-1 rounded-md border border-orange-400/20 bg-orange-500/10 px-2 py-1 text-[10px] font-bold text-orange-300">
              <ShieldAlert size={11} />
              Blocked chain
            </span>
          )}

        </div>
      )}

      {/* DEPENDENCY DEPTH */}

      {data.dependencyDepth != null && (
        <div className="mb-3 flex items-center justify-between rounded-lg border border-cyan-400/10 bg-cyan-500/5 px-3 py-2">
          <div className="flex items-center gap-2">
            <Layers3
              size={14}
              className="text-cyan-400"
            />

            <span className="text-[11px] text-slate-400">
              Dependency depth
            </span>
          </div>

          <span className="text-sm font-bold text-cyan-300">
            Level {data.dependencyDepth}
          </span>
        </div>
      )}

      {/* DEPENDENCY COUNTS */}

      <div className="mb-3 grid grid-cols-2 gap-2">

        <div className="rounded-lg border border-violet-400/10 bg-[#101629] p-2">
          <div className="mb-1 flex items-center gap-1">
            <ArrowDownLeft
              size={13}
              className="text-cyan-400"
            />

            <span className="text-[10px] text-slate-400">
              Depends on
            </span>
          </div>

          <p className="text-lg font-bold text-white">
            {upstreamCount}
          </p>
        </div>

        <div className="rounded-lg border border-violet-400/10 bg-[#101629] p-2">
          <div className="mb-1 flex items-center gap-1">
            <ArrowUpRight
              size={13}
              className="text-violet-400"
            />

            <span className="text-[10px] text-slate-400">
              Affects
            </span>
          </div>

          <p className="text-lg font-bold text-white">
            {impactCount}
          </p>
        </div>

      </div>

      {/* DEPENDENCY EXPLANATION */}

      {data.dependencyExplanation && (
        <div className="mb-3 rounded-lg border border-cyan-400/15 bg-cyan-500/5 p-2">

          <div className="mb-1 flex items-center gap-1">
            <Info
              size={12}
              className="text-cyan-400"
            />

            <span className="text-[10px] font-semibold text-cyan-300">
              Dependency insight
            </span>
          </div>

          <p className="text-[11px] leading-4 text-slate-400">
            {data.dependencyExplanation}
          </p>

        </div>
      )}

      {/* BLOCKED CHAIN WARNING */}

      {isInBlockedChain && (
        <div className="mb-3 rounded-lg border border-orange-400/15 bg-orange-500/5 p-2">
          <div className="flex items-center gap-2">
            <AlertTriangle
              size={13}
              className="text-orange-400"
            />

            <span className="text-[10px] font-bold text-orange-300">
              Upstream blocker detected
            </span>
          </div>

          <p className="mt-1 text-[10px] leading-4 text-slate-400">
            An unresolved upstream requirement may affect this requirement.
          </p>
        </div>
      )}

      {/* CONNECTION SUMMARY */}

      <div className="flex items-center justify-between border-t border-white/5 pt-3">

        <div className="flex items-center gap-1.5">
          <GitBranch
            size={13}
            className="text-violet-400"
          />

          <span className="text-[10px] text-slate-400">
            {upstreamCount + downstreamCount} connections
          </span>
        </div>

        {isCriticalPath ? (
          <span className="text-[10px] font-bold text-red-400">
            Longest path
          </span>
        ) : isInBlockedChain ? (
          <span className="text-[10px] font-bold text-orange-400">
            Impacted
          </span>
        ) : isCritical ? (
          <span className="text-[10px] font-semibold text-red-400">
            Needs attention
          </span>
        ) : (
          <span className="flex items-center gap-1 text-[10px] font-semibold text-emerald-400">
            <CheckCircle2 size={11} />
            Monitored
          </span>
        )}

      </div>

      {/* SOURCE CONNECTION */}

      <Handle
        type="source"
        position={Position.Bottom}
        className="!h-3 !w-3 !border-2 !border-white !bg-cyan-400"
      />
    </div>
  );
}
