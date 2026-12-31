
import { useState } from "react";
import { toast } from "sonner";
import {
  Target,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  Save,
  LoaderCircle,
  ShieldCheck
} from "lucide-react";

import {
  updateScopeStatus
} from "../../services/scopeService";

const statusConfig = {
  needs_review: {
    label: "Needs Review",
    color: "text-amber-400",
    bg: "bg-amber-500/10",
    border: "border-amber-500/30",
    icon: HelpCircle
  },
  in_scope: {
    label: "In Scope",
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/30",
    icon: CheckCircle2
  },
  out_of_scope: {
    label: "Out of Scope",
    color: "text-red-400",
    bg: "bg-red-500/10",
    border: "border-red-500/30",
    icon: AlertTriangle
  }
};

function ScopeCard({ item, onUpdated }) {
  const [scopeStatus, setScopeStatus] = useState(
    item.scopeStatus || "needs_review"
  );

  const [reviewNote, setReviewNote] = useState(
    item.reviewNote || ""
  );

  const [saving, setSaving] = useState(false);

  const hasChanges =
    scopeStatus !== (item.scopeStatus || "needs_review") ||
    reviewNote !== (item.reviewNote || "");

  const config = statusConfig[scopeStatus] || statusConfig.needs_review;
  const StatusIcon = config.icon;

  const handleSave = async () => {
    if (saving || !hasChanges) return;

    try {
      setSaving(true);

      const result = await updateScopeStatus(
        item.analysisId,
        item.scopeCode,
        scopeStatus,
        reviewNote
      );

      if (!result.success || !result.scopeItem) {
        throw new Error(
          result.message || "Unable to save scope decision."
        );
      }

      onUpdated?.(result.scopeItem);

      toast.success("Scope decision saved!");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        error.message ||
        "Failed to save scope decision."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-[#101629] p-5 space-y-4">

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs text-slate-500 font-semibold">
            {item.scopeCode}
          </p>

          <h3 className="text-white font-semibold mt-1">
            {item.title}
          </h3>
        </div>

        <span
          className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${config.color} ${config.bg} ${config.border}`}
        >
          <StatusIcon size={14} />
          {config.label}
        </span>
      </div>

      {item.description && (
        <p className="text-sm text-slate-400 leading-6">
          {item.description}
        </p>
      )}

      <div className="rounded-xl bg-white/[0.03] p-4">
        <p className="text-xs font-semibold text-cyan-300 mb-2">
          WHY THIS WAS FLAGGED
        </p>

        <p className="text-sm text-slate-300 leading-6">
          {item.reason || "No explanation available."}
        </p>
      </div>

      <div>
        <p className="text-xs font-semibold text-slate-500 mb-2">
          SOURCE EVIDENCE
        </p>

        <p className="text-sm text-slate-400 italic">
          "{item.sourceEvidence || "No source evidence was recorded."}"
        </p>
      </div>

      <div>
        <p className="text-xs text-slate-500 mb-1">
          Matching confidence
        </p>

        <div className="h-2 rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full bg-cyan-400 rounded-full"
            style={{
              width: `${Math.max(
                0,
                Math.min(100, Number(item.confidence || 0) * 100)
              )}%`
            }}
          />
        </div>

        <p className="text-xs text-slate-400 mt-1">
          {Math.round(Number(item.confidence || 0) * 100)}%
        </p>
      </div>

      <div className="border-t border-white/10 pt-4 space-y-3">

        <div>
          <label className="block text-sm text-slate-300 mb-2">
            Review decision
          </label>

          <select
            value={scopeStatus}
            onChange={(e) => setScopeStatus(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#080B16] text-white p-3 text-sm outline-none focus:border-violet-500"
          >
            <option value="needs_review">Needs Review</option>
            <option value="in_scope">In Scope</option>
            <option value="out_of_scope">Out of Scope</option>
          </select>
        </div>

        <div>
          <label className="block text-sm text-slate-300 mb-2">
            Review note
          </label>

          <textarea
            value={reviewNote}
            onChange={(e) => setReviewNote(e.target.value)}
            maxLength={2000}
            rows={3}
            placeholder="Explain why you selected this decision..."
            className="w-full rounded-xl border border-white/10 bg-[#080B16] text-white p-3 text-sm outline-none resize-y focus:border-violet-500"
          />

          <p className="text-right text-xs text-slate-500 mt-1">
            {reviewNote.length}/2000
          </p>
        </div>

        <button
          onClick={handleSave}
          disabled={!hasChanges || saving}
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold py-3 transition"
        >
          {saving ? (
            <>
              <LoaderCircle size={17} className="animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save size={17} />
              Save Review Decision
            </>
          )}
        </button>
      </div>
    </div>
  );
}

export default function ScopeGuard({ analysis }) {
  const scopeItems = analysis?.scopeItems || [];

  const [items, setItems] = useState(scopeItems);

  const counts = {
    total: items.length,
    inScope: items.filter(
      (item) => item.scopeStatus === "in_scope"
    ).length,
    outOfScope: items.filter(
      (item) => item.scopeStatus === "out_of_scope"
    ).length,
    needsReview: items.filter(
      (item) => item.scopeStatus === "needs_review"
    ).length
  };

  const handleUpdated = (updatedItem) => {
    setItems((previous) =>
      previous.map((item) =>
        item.scopeCode === updatedItem.scopeCode
          ? { ...item, ...updatedItem }
          : item
      )
    );
  };

  return (
    <section className="space-y-6">

      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-cyan-500/10 p-3">
          <Target className="text-cyan-300" size={24} />
        </div>

        <div>
          <h2 className="text-xl font-bold text-white">
            Scope Guard
          </h2>

          <p className="text-sm text-slate-400">
            Review extracted requirements against project scope.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">

        <SummaryCard
          label="Total Items"
          value={counts.total}
          icon={Target}
          color="text-violet-400"
        />

        <SummaryCard
          label="In Scope"
          value={counts.inScope}
          icon={CheckCircle2}
          color="text-emerald-400"
        />

        <SummaryCard
          label="Needs Review"
          value={counts.needsReview}
          icon={HelpCircle}
          color="text-amber-400"
        />

        <SummaryCard
          label="Out of Scope"
          value={counts.outOfScope}
          icon={AlertTriangle}
          color="text-red-400"
        />

      </div>

      <div className="flex gap-3 rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-4">
        <ShieldCheck className="text-cyan-300 shrink-0" size={20} />

        <p className="text-sm text-slate-300 leading-6">
          Scope matching is a preliminary keyword-based assessment.
          Always review the evidence before making a final decision.
          Items with uncertain matches should remain in Needs Review.
        </p>
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#101629] p-8 text-center">
          <Target className="mx-auto text-slate-500 mb-3" size={35} />

          <h3 className="text-white font-semibold">
            No Scope Items Found
          </h3>

          <p className="text-sm text-slate-400 mt-2">
            Run an analysis to evaluate extracted requirements against
            your project scope.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {items.map((item) => (
            <ScopeCard
              key={item.scopeCode}
              item={{
                ...item,
                analysisId: analysis._id
              }}
              onUpdated={handleUpdated}
            />
          ))}
        </div>
      )}

    </section>
  );
}

function SummaryCard({ label, value, icon: Icon, color }) {
  return (
    <div className="rounded-xl border border-white/10 bg-[#101629] p-4">
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs text-slate-400">{label}</p>
        <Icon size={19} className={color} />
      </div>

      <p className="text-2xl font-bold text-white">
        {value}
      </p>
    </div>
  );
}
