
import { useState } from "react";

import {
  Save,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  Clock3,
  ShieldAlert
} from "lucide-react";

import {
  updateImplementationStatus
} from "../../services/implementationService";

const statuses = [
  {
    value: "not_started",
    label: "Not Started",
    icon: Clock3,
    color: "text-slate-400"
  },
  {
    value: "in_progress",
    label: "In Progress",
    icon: AlertCircle,
    color: "text-amber-400"
  },
  {
    value: "completed",
    label: "Completed",
    icon: CheckCircle2,
    color: "text-emerald-400"
  },
  {
    value: "blocked",
    label: "Blocked",
    icon: ShieldAlert,
    color: "text-red-400"
  }
];

export default function ImplementationTracker({
  analysisId,
  requirement,
  onUpdated
}) {
  const [status, setStatus] = useState(
    requirement.implementationStatus || "not_started"
  );

  const [note, setNote] = useState(
    requirement.implementationNote || ""
  );

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSave = async () => {
    try {
      setLoading(true);
      setError("");
      setMessage("");

      const result = await updateImplementationStatus(
        analysisId,
        requirement.requirementCode,
        status,
        note
      );

      setMessage(
        result.message || "Implementation status saved."
      );

      if (onUpdated) {
        await onUpdated();
      }

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save implementation status."
      );
    } finally {
      setLoading(false);
    }
  };

  const selectedStatus = statuses.find(
    (item) => item.value === status
  );

  const SelectedIcon = selectedStatus?.icon || Clock3;

  return (
    <div className="rounded-2xl border border-white/10 bg-[#151D33] p-5">

      <div className="flex flex-wrap items-center justify-between gap-3">

        <div>
          <h5 className="font-semibold text-white">
            Implementation tracking
          </h5>

          <p className="mt-1 text-xs text-slate-400">
            Record the development progress of this requirement.
          </p>
        </div>

        <div className={`flex items-center gap-2 text-xs font-semibold ${selectedStatus?.color || "text-slate-400"}`}>
          <SelectedIcon size={16} />
          {selectedStatus?.label || "Not Started"}
        </div>

      </div>

      {/* STATUS SELECT */}

      <div className="mt-4">

        <label className="mb-2 block text-sm font-medium text-slate-300">
          Implementation status
        </label>

        <select
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setMessage("");
            setError("");
          }}
          className="w-full rounded-xl border border-white/10 bg-[#080B16] p-3 text-sm text-white outline-none focus:border-violet-500"
        >
          {statuses.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>

      </div>

      {/* IMPLEMENTATION NOTE */}

      <div className="mt-4">

        <label className="mb-2 block text-sm font-medium text-slate-300">
          Implementation notes
        </label>

        <textarea
          value={note}
          onChange={(event) => {
            setNote(event.target.value);
            setMessage("");
            setError("");
          }}
          maxLength={2000}
          rows={3}
          placeholder="Example: Login API implemented. Frontend integration is pending."
          className="w-full resize-y rounded-xl border border-white/10 bg-[#080B16] p-3 text-sm text-white outline-none focus:border-violet-500"
        />

        <p className="mt-1 text-right text-xs text-slate-500">
          {note.length}/2000
        </p>

      </div>

      {/* SAVE BUTTON */}

      <button
        type="button"
        onClick={handleSave}
        disabled={loading}
        className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? (
          <LoaderCircle size={17} className="animate-spin" />
        ) : (
          <Save size={17} />
        )}

        {loading ? "Saving..." : "Save implementation"}
      </button>

      {/* FEEDBACK */}

      {message && (
        <div className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-500/10 p-3 text-sm text-emerald-400">
          <CheckCircle2 size={16} />
          {message}
        </div>
      )}

      {error && (
        <div className="mt-3 flex items-center gap-2 rounded-xl bg-red-500/10 p-3 text-sm text-red-400">
          <AlertCircle size={16} />
          {error}
        </div>
      )}

      {requirement.implementationUpdatedAt && (
        <p className="mt-3 text-xs text-slate-500">
          Last updated:{" "}
          {new Date(
            requirement.implementationUpdatedAt
          ).toLocaleString()}
        </p>
      )}

    </div>
  );
}
