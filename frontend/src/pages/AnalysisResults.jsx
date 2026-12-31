
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Sparkles,
  FileSearch,
  AlertTriangle,
  HelpCircle,
  ShieldAlert,
  LoaderCircle,
  Quote,
  CalendarDays,
  Gauge,
  Layers3,
  Lightbulb,
  RefreshCw,
  ShieldCheck,
  GitBranch,
  CheckCircle2,
  Check,
  MessageSquareText,
  Lock,
  Send,
  ClipboardCheck,
  Activity,
  Target,
  TrendingUp,
  AlertCircle,
  Shield,
  Database,
  Zap,
  Save,
  Eye,
  CircleHelp,
  ScanSearch
} from "lucide-react";
import { toast } from "sonner";

import { getAnalysis } from "../services/analysisService";
import { resolveConflict as resolveConflictAPI } from "../services/conflictService";
import ScopeGuard from "../components/analysis/ScopeGuard";
import ProjectBrief from "../components/analysis/ProjectBrief";
import TestCaseManager from "../components/analysis/TestCaseManager";
import TraceabilityMatrix from "../components/analysis/TraceabilityMatrix";
import ChangeImpactManager from "../components/analysis/ChangeImpactManager";
import {
  saveClarificationAnswer as saveClarificationAnswerAPI
} from "../services/clarificationService";
import {
  updateRiskStatus as updateRiskStatusAPI
} from "../services/riskService";
import {
  updateScopeStatus as updateScopeStatusAPI
} from "../services/scopeService";

// ==========================================
// COLORS
// ==========================================

const categoryColors = {
  functional: "text-violet-300 bg-violet-500/10",
  "non-functional": "text-cyan-300 bg-cyan-500/10",
  security: "text-red-300 bg-red-500/10",
  performance: "text-amber-300 bg-amber-500/10",
  integration: "text-blue-300 bg-blue-500/10",
  business: "text-green-300 bg-green-500/10",
  technical: "text-indigo-300 bg-indigo-500/10",
  "user experience": "text-pink-300 bg-pink-500/10"
};

const evidenceColors = {
  direct: "bg-green-500/10 text-green-300 border-green-400/20",
  partial: "bg-amber-500/10 text-amber-300 border-amber-400/20",
  inferred: "bg-violet-500/10 text-violet-300 border-violet-400/20",
  none: "bg-slate-500/10 text-slate-300 border-slate-400/20"
};

const severityColors = {
  critical: "bg-red-500/10 text-red-300 border-red-400/20",
  high: "bg-orange-500/10 text-orange-300 border-orange-400/20",
  medium: "bg-amber-500/10 text-amber-300 border-amber-400/20",
  low: "bg-green-500/10 text-green-300 border-green-400/20"
};

const riskStatusColors = {
  open: "bg-red-500/10 text-red-300 border-red-400/20",
  mitigating: "bg-amber-500/10 text-amber-300 border-amber-400/20",
  accepted: "bg-blue-500/10 text-blue-300 border-blue-400/20",
  resolved: "bg-green-500/10 text-green-300 border-green-400/20"
};

const riskStatusOptions = [
  { value: "open", label: "Open" },
  { value: "mitigating", label: "Mitigating" },
  { value: "accepted", label: "Accepted" },
  { value: "resolved", label: "Resolved" }
];

const scopeStatusOptions = [
  { value: "needs_review", label: "Needs Review" },
  { value: "in_scope", label: "In Scope" },
  { value: "out_of_scope", label: "Out of Scope" }
];

const scopeStatusColors = {
  needs_review:
    "border-amber-400/20 bg-amber-500/10 text-amber-300",
  in_scope:
    "border-green-400/20 bg-green-500/10 text-green-300",
  out_of_scope:
    "border-red-400/20 bg-red-500/10 text-red-300"
};

const riskCategoryIcons = {
  security: Shield,
  performance: Zap,
  scope: Target,
  integration: GitBranch,
  delivery: TrendingUp,
  compliance: ShieldCheck,
  data: Database,
  usability: Activity,
  operational: AlertCircle,
  other: AlertTriangle
};

// ==========================================
// READINESS LEVEL
// ==========================================

const getReadinessLevel = (level) => {
  const levels = {
    "Development Ready": {
      description:
        "The project appears well-defined and is approaching implementation readiness.",
      color: "text-green-300",
      background: "bg-green-500/10",
      border: "border-green-400/20"
    },
    "Nearly Ready": {
      description:
        "Most foundations are present, but some details still need attention.",
      color: "text-cyan-300",
      background: "bg-cyan-500/10",
      border: "border-cyan-400/20"
    },
    "Needs Clarification": {
      description:
        "Important requirements and project decisions need further clarification.",
      color: "text-amber-300",
      background: "bg-amber-500/10",
      border: "border-amber-400/20"
    },
    "Early Discovery": {
      description:
        "More client information is needed before development planning.",
      color: "text-red-300",
      background: "bg-red-500/10",
      border: "border-red-400/20"
    }
  };

  return levels[level] || levels["Early Discovery"];
};

// ==========================================
// REUSABLE COMPONENTS
// ==========================================

function StatCard({ label, value, icon: Icon, color, note }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#11182B] p-5">
      <div className="flex items-center justify-between">
        <p className="text-xs text-slate-400">{label}</p>
        <Icon size={20} className={color} />
      </div>

      <p className={`mt-4 text-3xl font-bold ${color}`}>{value}</p>

      <p className="mt-2 text-xs text-slate-500">{note}</p>
    </div>
  );
}

function SectionHeading({
  icon: Icon,
  title,
  description,
  color = "text-violet-300"
}) {
  return (
    <div className="mb-5 flex items-center gap-3">
      <div className={`rounded-xl bg-white/5 p-3 ${color}`}>
        <Icon size={22} />
      </div>

      <div>
        <h2 className="text-xl font-bold">{title}</h2>

        {description && (
          <p className="mt-1 text-xs text-slate-500">{description}</p>
        )}
      </div>
    </div>
  );
}

function EvidenceBadge({ type }) {
  const value = type || "none";

  return (
    <span
      className={`rounded-full border px-3 py-1 text-xs font-semibold ${
        evidenceColors[value] || evidenceColors.none
      }`}
    >
      {value.toUpperCase()} EVIDENCE
    </span>
  );
}

function SeverityBadge({ severity }) {
  const value = severity || "medium";

  return (
    <span
      className={`rounded-full border px-3 py-1 text-xs font-bold uppercase ${
        severityColors[value] || severityColors.medium
      }`}
    >
      {value} severity
    </span>
  );
}

// ==========================================
// RISK SUMMARY CARD
// ==========================================

function RiskSummaryCard({ label, value, color, icon: Icon }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#11182B] p-5">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-slate-400">{label}</p>
        <Icon size={19} className={color} />
      </div>

      <p className={`mt-4 text-3xl font-bold ${color}`}>
        {value}
      </p>
    </div>
  );
}

// ==========================================
// RISK CARD
// ==========================================

function RiskCard({
  risk,
  index,
  riskUpdate,
  saving,
  onStatusChange,
  onNoteChange,
  onSave
}) {
  const CategoryIcon =
    riskCategoryIcons[risk.category] || AlertTriangle;

  const likelihood = Math.max(
    1,
    Math.min(5, Number(risk.likelihood) || 1)
  );

  const impact = Math.max(
    1,
    Math.min(5, Number(risk.impact) || 1)
  );

  const score = Math.max(
    0,
    Math.min(100, Number(risk.score) || 0)
  );

  const severity = risk.severity || "medium";
  const status = risk.status || "open";

  const selectedStatus = riskUpdate?.status ?? status;
  const reviewNote =
    riskUpdate?.reviewNote ?? risk.reviewNote ?? "";

  const hasChanges =
    selectedStatus !== status ||
    reviewNote !== (risk.reviewNote || "");

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="overflow-hidden rounded-2xl border border-white/10 bg-[#11182B]"
    >
      <div className="border-b border-white/10 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-red-500/10 p-3 text-red-300">
              <CategoryIcon size={21} />
            </div>

            <div>
              <p className="text-xs font-bold text-slate-500">
                {risk.riskCode || `RISK-${index + 1}`}
              </p>

              <p className="mt-1 text-xs capitalize text-slate-400">
                {risk.category || "other"} risk
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <SeverityBadge severity={severity} />

            <span
              className={`rounded-full border px-3 py-1 text-xs font-bold capitalize ${
                riskStatusColors[status] || riskStatusColors.open
              }`}
            >
              {status}
            </span>
          </div>
        </div>

        <h3 className="mt-5 text-lg font-bold">
          {risk.title || "Potential project risk"}
        </h3>

        <p className="mt-2 text-sm leading-6 text-slate-400">
          {risk.description || risk.explanation}
        </p>
      </div>

      <div className="grid gap-4 border-b border-white/10 p-5 sm:grid-cols-3 sm:p-6">
        <div className="rounded-xl border border-red-400/10 bg-red-500/5 p-4">
          <p className="text-xs text-slate-400">Risk score</p>

          <div className="mt-2 flex items-end gap-1">
            <span className="text-3xl font-bold text-red-300">
              {score}
            </span>

            <span className="mb-1 text-xs text-slate-500">
              / 100
            </span>
          </div>

          <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-500 to-red-500"
              style={{ width: `${score}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-amber-400/10 bg-amber-500/5 p-4">
          <p className="text-xs text-slate-400">Likelihood</p>

          <p className="mt-2 text-3xl font-bold text-amber-300">
            {likelihood}
            <span className="text-sm text-slate-500"> / 5</span>
          </p>

          <p className="mt-2 text-xs text-slate-500">
            Chance of the risk occurring
          </p>
        </div>

        <div className="rounded-xl border border-orange-400/10 bg-orange-500/5 p-4">
          <p className="text-xs text-slate-400">Impact</p>

          <p className="mt-2 text-3xl font-bold text-orange-300">
            {impact}
            <span className="text-sm text-slate-500"> / 5</span>
          </p>

          <p className="mt-2 text-xs text-slate-500">
            Potential effect on the project
          </p>
        </div>
      </div>

      <div className="space-y-4 p-5 sm:p-6">
        <div>
          <p className="mb-2 flex items-center gap-2 text-xs font-bold text-violet-300">
            <Lightbulb size={15} />
            WHY THIS RISK MATTERS
          </p>

          <p className="text-sm leading-6 text-slate-300">
            {risk.explanation ||
              "The current project communication indicates a potential area of concern."}
          </p>
        </div>

        <div className="rounded-xl border border-cyan-400/10 bg-cyan-400/5 p-4">
          <p className="mb-3 flex items-center gap-2 text-xs font-bold text-cyan-300">
            <Quote size={14} />
            SOURCE EVIDENCE
          </p>

          <p className="text-sm leading-6 text-slate-300">
            {risk.sourceEvidence
              ? `“${risk.sourceEvidence}”`
              : "No specific source evidence was recorded."}
          </p>
        </div>

        <div className="rounded-xl border border-green-400/10 bg-green-400/5 p-4">
          <p className="mb-3 flex items-center gap-2 text-xs font-bold text-green-300">
            <ShieldCheck size={15} />
            RECOMMENDED MITIGATION
          </p>

          <p className="text-sm leading-6 text-slate-300">
            {risk.mitigation ||
              "Review this risk with the project stakeholders and define an appropriate mitigation plan."}
          </p>
        </div>

        <div className="rounded-2xl border border-violet-400/20 bg-violet-500/5 p-5">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl bg-violet-500/10 p-3 text-violet-300">
              <ClipboardCheck size={20} />
            </div>

            <div>
              <h4 className="font-bold text-white">
                Risk management
              </h4>

              <p className="mt-1 text-xs text-slate-400">
                Update the risk status and record your review.
              </p>
            </div>
          </div>

          <div>
            <label
              htmlFor={`risk-status-${index}`}
              className="mb-2 block text-sm font-semibold text-slate-300"
            >
              Risk status
            </label>

            <select
              id={`risk-status-${index}`}
              value={selectedStatus}
              disabled={saving}
              onChange={(event) =>
                onStatusChange(risk.riskCode, event.target.value)
              }
              className="w-full rounded-xl border border-white/10 bg-[#080B16] px-4 py-3 text-sm text-white outline-none focus:border-violet-400/50 disabled:opacity-50"
            >
              {riskStatusOptions.map((option) => (
                <option
                  key={option.value}
                  value={option.value}
                  className="bg-[#11182B]"
                >
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-4">
            <label
              htmlFor={`risk-note-${index}`}
              className="mb-2 block text-sm font-semibold text-slate-300"
            >
              Review note
            </label>

            <textarea
              id={`risk-note-${index}`}
              rows={3}
              maxLength={2000}
              value={reviewNote}
              disabled={saving}
              onChange={(event) =>
                onNoteChange(risk.riskCode, event.target.value)
              }
              placeholder="Describe the action taken, decision made, or mitigation progress..."
              className="w-full resize-y rounded-xl border border-white/10 bg-[#080B16] px-4 py-3 text-sm leading-6 text-white outline-none placeholder:text-slate-600 focus:border-violet-400/50 disabled:opacity-50"
            />

            <div className="mt-2 flex justify-end text-xs text-slate-500">
              {reviewNote.length}/2000
            </div>
          </div>

          <button
            type="button"
            onClick={() => onSave(risk.riskCode)}
            disabled={saving || !hasChanges}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
          >
            {saving ? (
              <>
                <LoaderCircle size={17} className="animate-spin" />
                Saving risk...
              </>
            ) : (
              <>
                <Save size={17} />
                Save risk update
              </>
            )}
          </button>

          {!hasChanges && (
            <p className="mt-3 text-xs text-slate-500">
              No unsaved changes.
            </p>
          )}

          {risk.reviewedAt && (
            <div className="mt-4 border-t border-white/10 pt-4">
              <p className="flex items-center gap-2 text-xs text-slate-400">
                <CheckCircle2 size={14} className="text-green-300" />
                Last reviewed:{" "}
                {new Date(risk.reviewedAt).toLocaleString()}
              </p>

              {risk.reviewedBy && (
                <p className="mt-2 text-xs text-slate-500">
                  Reviewer ID:{" "}
                  {typeof risk.reviewedBy === "object"
                    ? risk.reviewedBy._id
                    : risk.reviewedBy}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </motion.article>
  );
}

// ==========================================
// SCOPE GUARD CARD
// ==========================================

function ScopeGuardCard({
  item,
  index,
  scopeUpdate,
  saving,
  onStatusChange,
  onNoteChange,
  onSave
}) {
  const currentStatus = item.scopeStatus || "needs_review";

  const selectedStatus =
    scopeUpdate?.scopeStatus ?? currentStatus;

  const reviewNote =
    scopeUpdate?.reviewNote ?? item.reviewNote ?? "";

  const confidence = Math.round(
    Math.max(0, Math.min(1, Number(item.confidence) || 0)) * 100
  );

  const hasChanges =
    selectedStatus !== currentStatus ||
    reviewNote !== (item.reviewNote || "");

  const statusLabel =
    scopeStatusOptions.find(
      (option) => option.value === currentStatus
    )?.label || "Needs Review";

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04 }}
      className="overflow-hidden rounded-2xl border border-white/10 bg-[#11182B]"
    >
      <div className="border-b border-white/10 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-violet-300">
              {item.scopeCode || `SCOPE-${index + 1}`}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Requirement: {item.requirementCode || "Not linked"}
            </p>
          </div>

          <span
            className={`rounded-full border px-3 py-1.5 text-xs font-bold ${
              scopeStatusColors[currentStatus] ||
              scopeStatusColors.needs_review
            }`}
          >
            {statusLabel}
          </span>
        </div>

        <h3 className="mt-5 text-lg font-bold text-white">
          {item.title || "Untitled requirement"}
        </h3>

        <p className="mt-2 text-sm leading-6 text-slate-400">
          {item.description ||
            "No additional requirement description was provided."}
        </p>
      </div>

      <div className="space-y-4 p-5 sm:p-6">
        <div className="rounded-xl border border-cyan-400/10 bg-cyan-400/5 p-4">
          <p className="mb-3 flex items-center gap-2 text-xs font-bold text-cyan-300">
            <Quote size={14} />
            SOURCE EVIDENCE
          </p>

          <p className="text-sm leading-6 text-slate-300">
            {item.sourceEvidence
              ? `“${item.sourceEvidence}”`
              : "No source evidence was recorded for this requirement."}
          </p>
        </div>

        <div className="rounded-xl border border-violet-400/10 bg-violet-400/5 p-4">
          <p className="mb-2 flex items-center gap-2 text-xs font-bold text-violet-300">
            <Eye size={15} />
            SCOPE ANALYSIS EXPLANATION
          </p>

          <p className="text-sm leading-6 text-slate-300">
            {item.reason ||
              "Manual review is required to determine whether this requirement belongs to the project scope."}
          </p>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-400">
              Analysis confidence
            </span>

            <span className="font-bold text-cyan-300">
              {confidence}%
            </span>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-white/5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-violet-500"
              style={{ width: `${confidence}%` }}
            />
          </div>

          <p className="mt-2 text-xs text-slate-500">
            Confidence represents the rule-based engine's estimate,
            not a guaranteed scope decision.
          </p>
        </div>

        <div className="rounded-2xl border border-violet-400/20 bg-violet-500/5 p-5">
          <div className="mb-4 flex items-center gap-3">
            <div className="rounded-xl bg-violet-500/10 p-3 text-violet-300">
              <ClipboardCheck size={20} />
            </div>

            <div>
              <h4 className="font-bold text-white">
                Human scope review
              </h4>

              <p className="mt-1 text-xs text-slate-400">
                Confirm the correct scope status before saving.
              </p>
            </div>
          </div>

          <label
            htmlFor={`scope-status-${index}`}
            className="mb-2 block text-sm font-semibold text-slate-300"
          >
            Scope decision
          </label>

          <select
            id={`scope-status-${index}`}
            value={selectedStatus}
            disabled={saving}
            onChange={(event) =>
              onStatusChange(item.scopeCode, event.target.value)
            }
            className="w-full rounded-xl border border-white/10 bg-[#080B16] px-4 py-3 text-sm text-white outline-none focus:border-violet-400/50 disabled:opacity-50"
          >
            {scopeStatusOptions.map((option) => (
              <option
                key={option.value}
                value={option.value}
                className="bg-[#11182B]"
              >
                {option.label}
              </option>
            ))}
          </select>

          <label
            htmlFor={`scope-note-${index}`}
            className="mb-2 mt-4 block text-sm font-semibold text-slate-300"
          >
            Review note
          </label>

          <textarea
            id={`scope-note-${index}`}
            rows={3}
            maxLength={2000}
            value={reviewNote}
            disabled={saving}
            onChange={(event) =>
              onNoteChange(item.scopeCode, event.target.value)
            }
            placeholder="Explain why this requirement is inside or outside the agreed project scope..."
            className="w-full resize-y rounded-xl border border-white/10 bg-[#080B16] px-4 py-3 text-sm leading-6 text-white outline-none placeholder:text-slate-600 focus:border-violet-400/50 disabled:opacity-50"
          />

          <div className="mt-2 flex justify-end text-xs text-slate-500">
            {reviewNote.length}/2000
          </div>

          <button
            type="button"
            onClick={() => onSave(item.scopeCode)}
            disabled={saving || !hasChanges}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
          >
            {saving ? (
              <>
                <LoaderCircle size={17} className="animate-spin" />
                Saving decision...
              </>
            ) : (
              <>
                <Save size={17} />
                Save scope decision
              </>
            )}
          </button>

          {!hasChanges && (
            <p className="mt-3 text-xs text-slate-500">
              No unsaved changes.
            </p>
          )}

          {item.reviewedAt && (
            <div className="mt-4 border-t border-white/10 pt-4">
              <p className="flex items-center gap-2 text-xs text-green-300">
                <CheckCircle2 size={14} />
                Last reviewed:{" "}
                {new Date(item.reviewedAt).toLocaleString()}
              </p>
            </div>
          )}
        </div>
      </div>
    </motion.article>
  );
}

// ==========================================
// MAIN ANALYSIS RESULTS
// ==========================================

export default function AnalysisResults() {
  const { id } = useParams();

  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);

  const [resolutionNotes, setResolutionNotes] = useState({});
  const [resolvingCode, setResolvingCode] = useState(null);

  const [clarificationAnswers, setClarificationAnswers] = useState({});
  const [savingQuestion, setSavingQuestion] = useState(null);

  // RISK MANAGEMENT STATE

  const [riskUpdates, setRiskUpdates] = useState({});
  const [savingRisk, setSavingRisk] = useState({});

  // SCOPE GUARD STATE

  const [scopeUpdates, setScopeUpdates] = useState({});
  const [savingScope, setSavingScope] = useState({});

  // ======================================
  // LOAD ANALYSIS
  // ======================================

  useEffect(() => {
    let active = true;

    const loadAnalysis = async () => {
      setLoading(true);

      try {
        const result = await getAnalysis(id);

        if (active) {
          const loadedAnalysis = result.analysis;

          setAnalysis(loadedAnalysis);

          const savedAnswers = {};

          (loadedAnalysis.clarificationResponses || []).forEach(
            (item) => {
              savedAnswers[item.question] = item.answer;
            }
          );

          setClarificationAnswers(savedAnswers);

          const savedRiskUpdates = {};

          (loadedAnalysis.riskAssessments || []).forEach((risk) => {
            savedRiskUpdates[risk.riskCode] = {
              status: risk.status || "open",
              reviewNote: risk.reviewNote || ""
            };
          });

          setRiskUpdates(savedRiskUpdates);

          // LOAD SAVED SCOPE DECISIONS

          const savedScopeUpdates = {};

          (loadedAnalysis.scopeItems || []).forEach((item) => {
            savedScopeUpdates[item.scopeCode] = {
              scopeStatus: item.scopeStatus || "needs_review",
              reviewNote: item.reviewNote || ""
            };
          });

          setScopeUpdates(savedScopeUpdates);
        }
      } catch (error) {
        if (active) {
          toast.error(
            error.response?.data?.message ||
              "Could not load analysis."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadAnalysis();

    return () => {
      active = false;
    };
  }, [id]);

  // ======================================
  // RESOLVE CONFLICT
  // ======================================

  const handleResolveConflict = async (conflict) => {
    const conflictCode = conflict.conflictCode;

    if (!conflictCode) {
      toast.error("Conflict code is missing.");
      return;
    }

    if (resolvingCode) return;

    try {
      setResolvingCode(conflictCode);

      const resolutionNote =
        resolutionNotes[conflictCode] || "";

      const result = await resolveConflictAPI(
        id,
        conflictCode,
        resolutionNote
      );

      if (result.success) {
        setAnalysis((previous) => ({
          ...previous,
          detectedConflicts: previous.detectedConflicts.map(
            (item) =>
              item.conflictCode === conflictCode
                ? {
                    ...item,
                    ...result.conflict,
                    status: "resolved"
                  }
                : item
          )
        }));

        toast.success("Conflict resolved successfully!");
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to resolve conflict."
      );
    } finally {
      setResolvingCode(null);
    }
  };

  // ======================================
  // SAVE CLARIFICATION ANSWER
  // ======================================

  const handleSaveClarification = async (question) => {
    const answer = clarificationAnswers[question] || "";

    if (!answer.trim()) {
      toast.error("Please enter an answer first.");
      return;
    }

    if (answer.trim().length > 2000) {
      toast.error("Answer cannot exceed 2000 characters.");
      return;
    }

    if (savingQuestion) return;

    try {
      setSavingQuestion(question);

      const result = await saveClarificationAnswerAPI(
        id,
        question,
        answer
      );

      if (result.success) {
        const savedClarification = result.clarification;

        setAnalysis((previous) => {
          const existingResponses =
            previous.clarificationResponses || [];

          const alreadyExists = existingResponses.some(
            (item) => item.question === question
          );

          const updatedResponses = alreadyExists
            ? existingResponses.map((item) =>
                item.question === question
                  ? savedClarification
                  : item
              )
            : [...existingResponses, savedClarification];

          return {
            ...previous,
            clarificationResponses: updatedResponses
          };
        });

        toast.success("Clarification answer saved successfully!");
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to save clarification answer."
      );
    } finally {
      setSavingQuestion(null);
    }
  };

  // ======================================
  // CHANGE RISK STATUS
  // ======================================

  const handleRiskStatusChange = (riskCode, status) => {
    setRiskUpdates((previous) => ({
      ...previous,
      [riskCode]: {
        ...previous[riskCode],
        status
      }
    }));
  };

  // ======================================
  // CHANGE RISK REVIEW NOTE
  // ======================================

  const handleRiskNoteChange = (riskCode, reviewNote) => {
    setRiskUpdates((previous) => ({
      ...previous,
      [riskCode]: {
        ...previous[riskCode],
        reviewNote
      }
    }));
  };

  // ======================================
  // SAVE RISK UPDATE
  // ======================================

  const handleSaveRiskUpdate = async (riskCode) => {
    const update = riskUpdates[riskCode];

    if (!analysis || !update) {
      toast.error("Risk information is unavailable.");
      return;
    }

    if (savingRisk[riskCode]) return;

    try {
      setSavingRisk((previous) => ({
        ...previous,
        [riskCode]: true
      }));

      const result = await updateRiskStatusAPI(
        analysis._id,
        riskCode,
        update.status,
        update.reviewNote || ""
      );

      if (!result.success || !result.risk) {
        throw new Error(
          result.message || "Failed to update risk."
        );
      }

      setAnalysis((previous) => ({
        ...previous,
        riskAssessments: (previous.riskAssessments || []).map((risk) =>
          risk.riskCode === riskCode
            ? {
                ...risk,
                ...result.risk
              }
            : risk
        )
      }));

      setRiskUpdates((previous) => ({
        ...previous,
        [riskCode]: {
          status: result.risk.status,
          reviewNote: result.risk.reviewNote || ""
        }
      }));

      toast.success("Risk management update saved successfully!");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Failed to update risk."
      );
    } finally {
      setSavingRisk((previous) => ({
        ...previous,
        [riskCode]: false
      }));
    }
  };

  // ======================================
  // CHANGE SCOPE STATUS
  // ======================================

  const handleScopeStatusChange = (scopeCode, scopeStatus) => {
    setScopeUpdates((previous) => ({
      ...previous,
      [scopeCode]: {
        ...previous[scopeCode],
        scopeStatus
      }
    }));
  };

  // ======================================
  // CHANGE SCOPE REVIEW NOTE
  // ======================================

  const handleScopeNoteChange = (scopeCode, reviewNote) => {
    setScopeUpdates((previous) => ({
      ...previous,
      [scopeCode]: {
        ...previous[scopeCode],
        reviewNote
      }
    }));
  };

  // ======================================
  // SAVE SCOPE DECISION
  // ======================================

  const handleSaveScopeUpdate = async (scopeCode) => {
    const update = scopeUpdates[scopeCode];

    if (!analysis || !update) {
      toast.error("Scope information is unavailable.");
      return;
    }

    if (savingScope[scopeCode]) return;

    try {
      setSavingScope((previous) => ({
        ...previous,
        [scopeCode]: true
      }));

      const result = await updateScopeStatusAPI(
        analysis._id,
        scopeCode,
        update.scopeStatus,
        update.reviewNote || ""
      );

      if (!result.success || !result.scopeItem) {
        throw new Error(
          result.message || "Failed to save scope decision."
        );
      }

      // UPDATE THE SCOPE ITEM ON SCREEN

      setAnalysis((previous) => ({
        ...previous,
        scopeItems: (previous.scopeItems || []).map((item) =>
          item.scopeCode === scopeCode
            ? {
                ...item,
                ...result.scopeItem
              }
            : item
        )
      }));

      // SYNC LOCAL STATE WITH DATABASE RESPONSE

      setScopeUpdates((previous) => ({
        ...previous,
        [scopeCode]: {
          scopeStatus: result.scopeItem.scopeStatus,
          reviewNote: result.scopeItem.reviewNote || ""
        }
      }));

      toast.success("Scope decision saved successfully!");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Unable to save scope decision."
      );
    } finally {
      setSavingScope((previous) => ({
        ...previous,
        [scopeCode]: false
      }));
    }
  };

  // ======================================
  // LOADING SCREEN
  // ======================================

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080B16] text-slate-300">
        <LoaderCircle className="mr-3 animate-spin text-violet-400" />
        Loading analysis...
      </div>
    );
  }

  // ======================================
  // NOT FOUND
  // ======================================

  if (!analysis) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#080B16] px-5 text-center text-white">
        <FileSearch size={42} className="mb-4 text-violet-400" />

        <h2 className="text-xl font-bold">Analysis not found</h2>

        <Link
          to="/dashboard"
          className="mt-4 text-violet-300 hover:underline"
        >
          Return to Dashboard
        </Link>
      </div>
    );
  }

  // ======================================
  // DATA
  // ======================================

  const readiness = analysis.readiness || {
    score: 0,
    level: "Early Discovery",
    dimensions: []
  };

  const score = Math.max(
    0,
    Math.min(100, readiness.score || 0)
  );

  const level = getReadinessLevel(readiness.level);

  const requirements = analysis.extractedRequirements || [];
  const missing = analysis.missingInformation || [];
  const questions = analysis.clarificationQuestions || [];
  const conflicts = analysis.detectedConflicts || [];

  const riskAssessments = analysis.riskAssessments || [];
  const legacyRisks = analysis.risks || [];

  const scopeItems = analysis.scopeItems || [];

  const riskCounts = {
    total: riskAssessments.length,
    critical: riskAssessments.filter(
      (risk) => risk.severity === "critical"
    ).length,
    high: riskAssessments.filter(
      (risk) => risk.severity === "high"
    ).length,
    medium: riskAssessments.filter(
      (risk) => risk.severity === "medium"
    ).length,
    low: riskAssessments.filter(
      (risk) => risk.severity === "low"
    ).length
  };

  const averageRiskScore = riskAssessments.length
    ? Math.round(
        riskAssessments.reduce(
          (total, risk) => total + (Number(risk.score) || 0),
          0
        ) / riskAssessments.length
      )
    : 0;

  const scopeCounts = {
    total: scopeItems.length,
    inScope: scopeItems.filter(
      (item) => item.scopeStatus === "in_scope"
    ).length,
    outOfScope: scopeItems.filter(
      (item) => item.scopeStatus === "out_of_scope"
    ).length,
    needsReview: scopeItems.filter(
      (item) => !item.scopeStatus ||
        item.scopeStatus === "needs_review"
    ).length
  };

  const clarificationResponses =
    analysis.clarificationResponses || [];

  const resolvedCount = conflicts.filter(
    (item) => item.status === "resolved"
  ).length;

  const answeredCount = questions.filter((question) => {
    const questionText =
      typeof question === "string"
        ? question
        : question.question || question.text || "";

    return clarificationResponses.some(
      (item) =>
        item.question === questionText &&
        item.status === "answered"
    );
  }).length;

  const projectTitle =
    typeof analysis.projectId === "object"
      ? analysis.projectId?.title
      : "Your project";

  const getRequirement = (code) =>
    requirements.find(
      (item) => item.requirementCode === code
    );

  // ======================================
  // PAGE UI
  // ======================================

  return (
    <div className="min-h-screen bg-[#080B16] px-5 py-8 text-white sm:px-8">
      <div className="mx-auto max-w-7xl">

        {/* BACK LINK */}

        <Link
          to="/analysis/new"
          className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
        >
          <ArrowLeft size={17} />
          New Analysis
        </Link>

        {/* REPORT HEADER */}

        <motion.section
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative mt-7 overflow-hidden rounded-3xl border border-violet-400/20 bg-gradient-to-br from-violet-950/70 via-[#151D33] to-cyan-950/30 p-7 sm:p-9"
        >
          <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-violet-500/20 blur-3xl" />

          <div className="relative z-10">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/10 px-3 py-1.5 text-xs font-semibold text-violet-300">
                <Sparkles size={14} />
                ANALYSIS REPORT
              </span>

              <span className="rounded-full border border-amber-400/20 bg-amber-400/10 px-3 py-1.5 text-xs text-amber-300">
                Rule-based analysis · Human review required
              </span>
            </div>

            <h1 className="mt-6 text-2xl font-bold sm:text-3xl">
              Analysis Results
            </h1>

            <p className="mt-2 text-sm text-slate-400">
              Project: {projectTitle || "Your project"}
            </p>

            <p className="mt-5 max-w-3xl text-sm leading-7 text-slate-300">
              {analysis.summary ||
                "Your analysis report is ready for review."}
            </p>

            <p className="mt-5 flex items-center gap-2 text-xs text-slate-500">
              <CalendarDays size={14} />

              Analyzed{" "}
              {analysis.createdAt
                ? new Date(analysis.createdAt).toLocaleString()
                : "Recently"}
            </p>
          </div>
        </motion.section>

        {/* READINESS */}

        <section className="mt-8">
          <SectionHeading
            icon={Gauge}
            title="Project readiness intelligence"
            description="Backend-generated project readiness estimate."
          />

          <div className="grid gap-5 lg:grid-cols-5">
            <div className="rounded-2xl border border-violet-400/20 bg-[#11182B] p-6 lg:col-span-2">
              <p className="text-sm font-semibold text-slate-300">
                Overall readiness score
              </p>

              <div className="flex flex-col items-center py-7">
                <div
                  className="relative flex h-48 w-48 items-center justify-center rounded-full"
                  style={{
                    background: `conic-gradient(#8B5CF6 ${score * 3.6}deg, #263047 0deg)`
                  }}
                >
                  <div className="absolute inset-3 flex flex-col items-center justify-center rounded-full bg-[#11182B]">
                    <span className="text-5xl font-bold">
                      {score}
                    </span>

                    <span className="mt-1 text-xs text-slate-500">
                      OUT OF 100
                    </span>
                  </div>
                </div>

                <span
                  className={`mt-6 rounded-full border px-4 py-2 text-sm font-semibold ${level.color} ${level.background} ${level.border}`}
                >
                  {readiness.level}
                </span>

                <p className="mt-3 max-w-xs text-center text-sm leading-6 text-slate-400">
                  {level.description}
                </p>
              </div>

              <p className="border-t border-white/10 pt-4 text-xs leading-5 text-slate-500">
                This heuristic score is an estimate, not a validated
                measure of development readiness.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#11182B] p-6 lg:col-span-3">
              <h3 className="mb-6 font-bold">
                Readiness breakdown
              </h3>

              {!readiness.dimensions?.length ? (
                <p className="py-8 text-sm text-slate-400">
                  No readiness breakdown is available.
                </p>
              ) : (
                <div className="space-y-6">
                  {readiness.dimensions.map(
                    (dimension, index) => (
                      <div key={dimension.key || index}>
                        <div className="mb-2 flex justify-between gap-2">
                          <div>
                            <p className="text-sm font-semibold">
                              {dimension.label}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                              Weight: {dimension.weight}%
                            </p>
                          </div>

                          <span className="text-sm font-bold">
                            {dimension.score}%
                          </span>
                        </div>

                        <div className="h-2 overflow-hidden rounded-full bg-white/5">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400"
                            style={{
                              width: `${dimension.score}%`
                            }}
                          />
                        </div>
                      </div>
                    )
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="mt-5 flex items-start gap-3 rounded-2xl border border-cyan-400/15 bg-cyan-400/5 p-5">
            <Lightbulb
              className="mt-0.5 shrink-0 text-cyan-300"
              size={21}
            />

            <p className="text-sm leading-6 text-slate-400">
              Review missing information, clarify vague requirements,
              collect client evidence and resolve identified contradictions.
            </p>
          </div>
        </section>

        {/* OVERVIEW */}

        <section className="mt-8">
          <h2 className="mb-5 text-xl font-bold">
            Analysis overview
          </h2>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Requirements found"
              value={requirements.length}
              icon={FileSearch}
              color="text-violet-300"
              note="Extracted requirement statements"
            />

            <StatCard
              label="Missing information"
              value={missing.length}
              icon={AlertTriangle}
              color="text-amber-300"
              note="Items needing clarification"
            />

            <StatCard
              label="Questions answered"
              value={`${answeredCount}/${questions.length}`}
              icon={ClipboardCheck}
              color="text-cyan-300"
              note="Saved client responses"
            />

            <StatCard
              label="Unresolved conflicts"
              value={conflicts.length - resolvedCount}
              icon={GitBranch}
              color="text-orange-300"
              note={`${resolvedCount} of ${conflicts.length} resolved`}
            />
          </div>
        </section>
       {/* SCOPE GUARD */}
<ScopeGuard analysis={analysis} />

<TraceabilityMatrix analysis={analysis} />

<TestCaseManager
  analysis={analysis}
  onRefresh={loadAnalysis}
/>


{/* PROJECT BRIEF */}
<ProjectBrief analysisId={analysis._id} />

<ChangeImpactManager
  analysis={analysis}
  onRefresh={loadAnalysis}
/>

        {/* ==================================
            SCOPE GUARD
        ================================== */}

        <section className="mt-12">
          <SectionHeading
            icon={ScanSearch}
            title="Scope Guard"
            description="Identify requirements that may fall outside the agreed project scope."
            color="text-cyan-300"
          />

          <div className="mb-5 rounded-2xl border border-cyan-400/15 bg-cyan-500/5 p-5">
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-cyan-500/10 p-3 text-cyan-300">
                <ShieldCheck size={22} />
              </div>

              <div>
                <h3 className="font-bold text-white">
                  Protect the project from scope creep
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-400">
                  Scope Guard compares extracted requirements with
                  the project's description. Review each suggestion
                  and confirm the actual scope with project stakeholders.
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-green-400/10 bg-green-500/5 p-4">
                <p className="text-xs text-slate-400">In Scope</p>
                <p className="mt-2 text-2xl font-bold text-green-300">
                  {scopeCounts.inScope}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Confirmed within scope
                </p>
              </div>

              <div className="rounded-xl border border-red-400/10 bg-red-500/5 p-4">
                <p className="text-xs text-slate-400">Out of Scope</p>
                <p className="mt-2 text-2xl font-bold text-red-300">
                  {scopeCounts.outOfScope}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Confirmed outside scope
                </p>
              </div>

              <div className="rounded-xl border border-amber-400/10 bg-amber-500/5 p-4">
                <p className="text-xs text-slate-400">Needs Review</p>
                <p className="mt-2 text-2xl font-bold text-amber-300">
                  {scopeCounts.needsReview}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Waiting for human decision
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-white/10 bg-[#080B16]/60 p-4">
              <div className="flex items-start gap-3">
                <CircleHelp
                  size={18}
                  className="mt-0.5 shrink-0 text-cyan-300"
                />

                <p className="text-xs leading-6 text-slate-400">
                  <strong className="text-slate-200">
                    Important:
                  </strong>{" "}
                  Scope Guard uses rule-based keyword similarity.
                  A low keyword match does not automatically mean
                  a requirement is out of scope. Human confirmation
                  is required before saving a final decision.
                </p>
              </div>
            </div>
          </div>

          {scopeItems.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#11182B] p-7">
              <ScanSearch
                size={30}
                className="mb-3 text-cyan-300"
              />

              <h3 className="font-semibold text-white">
                No scope items available
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-400">
                This analysis does not contain Scope Guard records.
                Run a new analysis after enabling Scope Guard to
                generate scope suggestions.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {scopeItems.map((item, index) => (
                <ScopeGuardCard
                  key={item.scopeCode || index}
                  item={item}
                  index={index}
                  scopeUpdate={scopeUpdates[item.scopeCode]}
                  saving={Boolean(savingScope[item.scopeCode])}
                  onStatusChange={handleScopeStatusChange}
                  onNoteChange={handleScopeNoteChange}
                  onSave={handleSaveScopeUpdate}
                />
              ))}
            </div>
          )}
        </section>

        {/* REQUIREMENTS */}

        <section className="mt-10">
          <SectionHeading
            icon={FileSearch}
            title="Extracted requirements"
            description="Review evidence, classification and confidence."
          />

          {requirements.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#11182B] p-7 text-sm text-slate-400">
              No requirement-like statements were found.
            </div>
          ) : (
            <div className="space-y-4">
              {requirements.map((requirement, index) => {
                const confidence = Math.round(
                  Math.max(
                    0,
                    Math.min(1, requirement.confidence || 0)
                  ) * 100
                );

                return (
                  <motion.article
                    key={requirement.requirementCode || index}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-2xl border border-white/10 bg-[#11182B] p-5 sm:p-6"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="text-xs font-bold text-violet-300">
                        {requirement.requirementCode ||
                          `REQ-${index + 1}`}
                      </span>

                      <div className="flex flex-wrap gap-2">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            categoryColors[requirement.category] ||
                            "bg-white/5 text-slate-300"
                          }`}
                        >
                          {requirement.category || "Uncategorized"}
                        </span>

                        <span className="rounded-full bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-300">
                          {requirement.status || "Identified"}
                        </span>
                      </div>
                    </div>

                    <h3 className="mt-4 text-base font-bold">
                      {requirement.title}
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-slate-400">
                      {requirement.description}
                    </p>

                    <div className="mt-5 rounded-xl border border-cyan-400/10 bg-cyan-400/5 p-4">
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <p className="flex items-center gap-2 text-xs font-semibold text-cyan-300">
                          <Quote size={14} />
                          SOURCE EVIDENCE
                        </p>

                        <EvidenceBadge
                          type={requirement.evidence?.type}
                        />
                      </div>

                      <p className="text-sm leading-6 text-slate-300">
                        “
                        {requirement.evidence?.quote ||
                          "No direct evidence"}
                        ”
                      </p>
                    </div>

                    <div className="mt-5">
                      <div className="mb-2 flex justify-between text-xs">
                        <span className="text-slate-400">
                          Confidence
                        </span>

                        <span className="font-bold text-cyan-300">
                          {confidence}%
                        </span>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-white/5">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-violet-500"
                          style={{ width: `${confidence}%` }}
                        />
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}
        </section>

        {/* EVIDENCE EXPLANATION */}

        <section className="mt-8 rounded-2xl border border-violet-400/15 bg-[#11182B] p-6">
          <h2 className="flex items-center gap-2 font-bold">
            <ShieldCheck
              className="text-violet-300"
              size={20}
            />
            Understanding evidence classification
          </h2>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["direct", "Explicitly stated in client communication."],
              ["partial", "Mentioned, but details are incomplete."],
              ["inferred", "Suggested by context."],
              ["none", "No supporting source evidence."]
            ].map(([type, description]) => (
              <div
                key={type}
                className="rounded-xl bg-white/[0.03] p-4"
              >
                <EvidenceBadge type={type} />

                <p className="mt-3 text-xs leading-5 text-slate-400">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* CONFLICT RESOLUTION CENTER */}

        <section className="mt-10">
          <SectionHeading
            icon={Layers3}
            title="Conflict resolution center"
            description="Review contradictions and record the agreed resolution."
            color="text-orange-300"
          />

          <div className="mb-5 rounded-2xl border border-violet-400/15 bg-violet-500/5 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold">
                  Resolution progress
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  {resolvedCount} resolved out of {conflicts.length} detected conflicts
                </p>
              </div>

              <span className="text-xl font-bold text-violet-300">
                {conflicts.length
                  ? Math.round(
                      (resolvedCount / conflicts.length) * 100
                    )
                  : 100}
                %
              </span>
            </div>

            <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/5">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400 transition-all"
                style={{
                  width: `${
                    conflicts.length
                      ? (resolvedCount / conflicts.length) * 100
                      : 100
                  }%`
                }}
              />
            </div>
          </div>

          {conflicts.length === 0 ? (
            <div className="rounded-2xl border border-green-400/15 bg-[#11182B] p-6">
              <CheckCircle2
                className="mb-3 text-green-300"
                size={25}
              />

              <h3 className="font-semibold text-green-300">
                No conflicts recorded
              </h3>

              <p className="mt-2 text-sm text-slate-400">
                The current rule-based engine did not detect contradictions.
                This does not guarantee the communication is contradiction-free.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {conflicts.map((conflict, index) => {
                const first = getRequirement(conflict.requirementA);
                const second = getRequirement(conflict.requirementB);

                const isResolved = conflict.status === "resolved";
                const isSaving =
                  resolvingCode === conflict.conflictCode;

                return (
                  <motion.article
                    key={conflict.conflictCode || index}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="overflow-hidden rounded-2xl border border-orange-400/20 bg-[#11182B]"
                  >
                    <div className="border-b border-white/10 bg-orange-400/5 p-5">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs font-bold text-orange-300">
                          {conflict.conflictCode ||
                            `CON-${index + 1}`}
                        </span>

                        <div className="flex flex-wrap gap-2">
                          <SeverityBadge severity={conflict.severity} />

                          <span
                            className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                              isResolved
                                ? "border-green-400/20 bg-green-500/10 text-green-300"
                                : "border-amber-400/20 bg-amber-500/10 text-amber-300"
                            }`}
                          >
                            {isResolved ? "Resolved" : "Unresolved"}
                          </span>
                        </div>
                      </div>

                      <h3 className="mt-4 text-lg font-bold">
                        {conflict.title ||
                          "Potential requirement conflict"}
                      </h3>

                      <p className="mt-2 text-sm leading-6 text-slate-400">
                        {conflict.explanation}
                      </p>
                    </div>

                    <div className="grid gap-4 p-5 md:grid-cols-2">
                      <div className="rounded-xl border border-red-400/15 bg-red-400/5 p-4">
                        <p className="mb-3 text-xs font-bold text-red-300">
                          REQUIREMENT A
                        </p>

                        <p className="text-xs text-slate-500">
                          {conflict.requirementA}
                        </p>

                        <p className="mt-3 text-sm leading-6 text-slate-300">
                          {first?.description ||
                            first?.title ||
                            "Reference unavailable"}
                        </p>
                      </div>

                      <div className="rounded-xl border border-amber-400/15 bg-amber-400/5 p-4">
                        <p className="mb-3 text-xs font-bold text-amber-300">
                          REQUIREMENT B
                        </p>

                        <p className="text-xs text-slate-500">
                          {conflict.requirementB}
                        </p>

                        <p className="mt-3 text-sm leading-6 text-slate-300">
                          {second?.description ||
                            second?.title ||
                            "Reference unavailable"}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4 border-t border-white/10 p-5">
                      <div className="rounded-xl border border-cyan-400/15 bg-cyan-400/5 p-4">
                        <p className="flex items-center gap-2 text-xs font-bold text-cyan-300">
                          <HelpCircle size={15} />
                          SUGGESTED CLARIFICATION
                        </p>

                        <p className="mt-3 text-sm leading-6 text-slate-300">
                          {conflict.suggestedQuestion ||
                            "Ask the client to clarify which requirement should take priority."}
                        </p>
                      </div>

                      {isResolved ? (
                        <div className="rounded-xl border border-green-400/20 bg-green-500/5 p-4">
                          <div className="flex items-center gap-2 text-sm font-bold text-green-300">
                            <CheckCircle2 size={18} />
                            Conflict resolved
                          </div>

                          <p className="mt-3 text-sm leading-6 text-slate-300">
                            {conflict.resolutionNote ||
                              "Resolved without an additional note."}
                          </p>

                          {conflict.resolvedAt && (
                            <p className="mt-3 text-xs text-slate-500">
                              Resolved on:{" "}
                              {new Date(
                                conflict.resolvedAt
                              ).toLocaleString()}
                            </p>
                          )}
                        </div>
                      ) : (
                        <div>
                          <label
                            htmlFor={`resolution-${index}`}
                            className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-200"
                          >
                            <MessageSquareText
                              size={16}
                              className="text-violet-300"
                            />
                            Resolution note
                          </label>

                          <textarea
                            id={`resolution-${index}`}
                            rows={3}
                            maxLength={1000}
                            value={
                              resolutionNotes[conflict.conflictCode] || ""
                            }
                            onChange={(event) =>
                              setResolutionNotes((previous) => ({
                                ...previous,
                                [conflict.conflictCode]:
                                  event.target.value
                              }))
                            }
                            placeholder="Enter the client's confirmed decision or agreed resolution..."
                            disabled={Boolean(resolvingCode)}
                            className="w-full resize-y rounded-xl border border-white/10 bg-[#080B16] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-violet-400/50 disabled:opacity-50"
                          />

                          <div className="mt-2 flex justify-between text-xs text-slate-500">
                            <span>
                              Record the decision confirmed by the client.
                            </span>

                            <span>
                              {(resolutionNotes[conflict.conflictCode] || "").length}/1000
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              handleResolveConflict(conflict)
                            }
                            disabled={Boolean(resolvingCode)}
                            className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-500 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {isSaving ? (
                              <>
                                <LoaderCircle
                                  size={17}
                                  className="animate-spin"
                                />
                                Saving resolution...
                              </>
                            ) : (
                              <>
                                <Check size={17} />
                                Mark as resolved
                              </>
                            )}
                          </button>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/5 pt-4">
                        <p className="text-xs text-slate-500">
                          Detection confidence:{" "}
                          {Math.round(
                            (conflict.confidence || 0) * 100
                          )}
                          %
                        </p>

                        {isResolved && (
                          <span className="flex items-center gap-1 text-xs text-green-300">
                            <Lock size={12} />
                            Saved in database
                          </span>
                        )}
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}
        </section>

        {/* MISSING INFORMATION */}

        <section className="mt-10 rounded-2xl border border-amber-400/15 bg-[#11182B] p-6">
          <h2 className="flex items-center gap-2 font-bold">
            <AlertTriangle
              className="text-amber-300"
              size={20}
            />
            Missing information
          </h2>

          {missing.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              No missing-information flags were identified.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {missing.map((item, index) => (
                <li
                  key={index}
                  className="rounded-xl bg-amber-400/5 p-3 text-sm leading-6 text-slate-300"
                >
                  {typeof item === "string"
                    ? item
                    : item.description ||
                      item.title ||
                      JSON.stringify(item)}
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* CLARIFICATION CENTER */}

        <section className="mt-10">
          <SectionHeading
            icon={MessageSquareText}
            title="Clarification center"
            description="Answer unanswered questions and record client decisions."
            color="text-cyan-300"
          />

          <div className="mb-5 rounded-2xl border border-cyan-400/15 bg-cyan-500/5 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold">
                  Clarification progress
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  {answeredCount} of {questions.length} questions answered
                </p>
              </div>

              <span className="text-xl font-bold text-cyan-300">
                {questions.length
                  ? Math.round(
                      (answeredCount / questions.length) * 100
                    )
                  : 100}
                %
              </span>
            </div>

            <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/5">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-violet-500 transition-all"
                style={{
                  width: `${
                    questions.length
                      ? (answeredCount / questions.length) * 100
                      : 100
                  }%`
                }}
              />
            </div>
          </div>

          {questions.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#11182B] p-7">
              <CheckCircle2
                size={28}
                className="mb-3 text-green-300"
              />

              <h3 className="font-semibold">
                No clarification questions
              </h3>

              <p className="mt-2 text-sm text-slate-400">
                The current analysis did not generate any clarification
                questions.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {questions.map((question, index) => {
                const questionText =
                  typeof question === "string"
                    ? question
                    : question.question || question.text || "";

                const savedResponse = clarificationResponses.find(
                  (item) => item.question === questionText
                );

                const isAnswered =
                  savedResponse?.status === "answered";

                const isSaving = savingQuestion === questionText;

                return (
                  <motion.article
                    key={`${questionText}-${index}`}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="overflow-hidden rounded-2xl border border-white/10 bg-[#11182B]"
                  >
                    <div className="border-b border-white/10 p-5">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs font-bold text-cyan-300">
                          QUESTION {index + 1}
                        </span>

                        <span
                          className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                            isAnswered
                              ? "border-green-400/20 bg-green-500/10 text-green-300"
                              : "border-amber-400/20 bg-amber-500/10 text-amber-300"
                          }`}
                        >
                          {isAnswered ? "Answered" : "Pending"}
                        </span>
                      </div>

                      <h3 className="mt-4 text-base font-semibold leading-7 text-white">
                        {questionText}
                      </h3>
                    </div>

                    <div className="p-5">
                      <label
                        htmlFor={`clarification-${index}`}
                        className="mb-3 block text-sm font-semibold text-slate-300"
                      >
                        Client answer
                      </label>

                      <textarea
                        id={`clarification-${index}`}
                        rows={4}
                        maxLength={2000}
                        value={clarificationAnswers[questionText] || ""}
                        onChange={(event) =>
                          setClarificationAnswers((previous) => ({
                            ...previous,
                            [questionText]: event.target.value
                          }))
                        }
                        disabled={Boolean(savingQuestion)}
                        placeholder="Enter the answer received from your client..."
                        className="w-full resize-y rounded-xl border border-white/10 bg-[#080B16] px-4 py-4 text-sm leading-6 text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-400/50 disabled:opacity-50"
                      />

                      <div className="mt-2 flex justify-between text-xs text-slate-500">
                        <span>
                          Save the actual answer confirmed by your client.
                        </span>

                        <span>
                          {(clarificationAnswers[questionText] || "").length}/2000
                        </span>
                      </div>

                      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                        {isAnswered ? (
                          <span className="flex items-center gap-2 text-xs text-green-300">
                            <Lock size={13} />
                            Answer saved in database
                          </span>
                        ) : (
                          <span className="text-xs text-amber-300">
                            Waiting for client response
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={() =>
                            handleSaveClarification(questionText)
                          }
                          disabled={Boolean(savingQuestion)}
                          className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-cyan-500 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isSaving ? (
                            <>
                              <LoaderCircle
                                size={17}
                                className="animate-spin"
                              />
                              Saving...
                            </>
                          ) : (
                            <>
                              <Send size={16} />
                              {isAnswered
                                ? "Update answer"
                                : "Save answer"}
                            </>
                          )}
                        </button>
                      </div>

                      {isAnswered && savedResponse?.answeredAt && (
                        <p className="mt-4 border-t border-white/5 pt-3 text-xs text-slate-500">
                          Last saved:{" "}
                          {new Date(
                            savedResponse.answeredAt
                          ).toLocaleString()}
                        </p>
                      )}
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}
        </section>

        {/* ==================================
            RISK INTELLIGENCE DASHBOARD
        ================================== */}

        <section className="mt-12">
          <SectionHeading
            icon={ShieldAlert}
            title="Risk intelligence dashboard"
            description="Evaluate project risks using likelihood, impact and evidence."
            color="text-red-300"
          />

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <RiskSummaryCard
              label="Total risks"
              value={riskCounts.total}
              color="text-violet-300"
              icon={Activity}
            />

            <RiskSummaryCard
              label="Critical"
              value={riskCounts.critical}
              color="text-red-300"
              icon={ShieldAlert}
            />

            <RiskSummaryCard
              label="High"
              value={riskCounts.high}
              color="text-orange-300"
              icon={AlertTriangle}
            />

            <RiskSummaryCard
              label="Medium"
              value={riskCounts.medium}
              color="text-amber-300"
              icon={AlertCircle}
            />

            <RiskSummaryCard
              label="Low"
              value={riskCounts.low}
              color="text-green-300"
              icon={ShieldCheck}
            />
          </div>

          <div className="mt-5 rounded-2xl border border-red-400/15 bg-[#11182B] p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm font-bold">
                  Average risk score
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Average score across identified project risks.
                </p>
              </div>

              <span className="text-3xl font-bold text-red-300">
                {averageRiskScore}
                <span className="text-sm text-slate-500"> / 100</span>
              </span>
            </div>

            <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/5">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-500 to-red-500 transition-all"
                style={{
                  width: `${averageRiskScore}%`
                }}
              />
            </div>
          </div>

          <div className="mt-5 rounded-2xl border border-violet-400/15 bg-violet-500/5 p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-violet-300">
              <Target size={18} />
              Risk scoring methodology
            </h3>

            <p className="mt-3 text-sm leading-6 text-slate-400">
              Risk score is calculated from likelihood and impact using
              the formula:
            </p>

            <div className="mt-3 rounded-xl border border-white/10 bg-[#080B16] p-4 text-center">
              <p className="font-mono text-sm font-bold text-white">
                (Likelihood × Impact ÷ 25) × 100
              </p>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-white/[0.03] p-3">
                <p className="text-xs font-semibold text-amber-300">
                  Likelihood: 1–5
                </p>

                <p className="mt-1 text-xs leading-5 text-slate-400">
                  Estimated chance of the risk occurring.
                </p>
              </div>

              <div className="rounded-xl bg-white/[0.03] p-3">
                <p className="text-xs font-semibold text-orange-300">
                  Impact: 1–5
                </p>

                <p className="mt-1 text-xs leading-5 text-slate-400">
                  Estimated consequence if the risk occurs.
                </p>
              </div>
            </div>

            <p className="mt-4 text-xs leading-5 text-slate-500">
              Scores are rule-based estimates. They should be reviewed
              by project stakeholders and are not statistical predictions.
            </p>
          </div>

          <div className="mt-6 space-y-5">
            {riskAssessments.length > 0 ? (
              riskAssessments.map((risk, index) => (
                <RiskCard
                  key={risk.riskCode || index}
                  risk={risk}
                  index={index}
                  riskUpdate={riskUpdates[risk.riskCode]}
                  saving={Boolean(savingRisk[risk.riskCode])}
                  onStatusChange={handleRiskStatusChange}
                  onNoteChange={handleRiskNoteChange}
                  onSave={handleSaveRiskUpdate}
                />
              ))
            ) : legacyRisks.length > 0 ? (
              <div className="rounded-2xl border border-amber-400/15 bg-[#11182B] p-6">
                <p className="flex items-center gap-2 font-semibold text-amber-300">
                  <AlertTriangle size={19} />
                  Legacy risk records
                </p>

                <p className="mt-2 text-xs leading-5 text-slate-500">
                  These risks were stored before structured risk scoring
                  was introduced. Run a new analysis to generate
                  likelihood and impact scores.
                </p>

                <ul className="mt-4 space-y-3">
                  {legacyRisks.map((risk, index) => (
                    <li
                      key={index}
                      className="rounded-xl bg-white/[0.03] p-4 text-sm text-slate-300"
                    >
                      {typeof risk === "string"
                        ? risk
                        : risk.title || risk.description || "Project risk"}
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="rounded-2xl border border-green-400/15 bg-[#11182B] p-7">
                <CheckCircle2
                  size={30}
                  className="mb-3 text-green-300"
                />

                <h3 className="font-semibold text-green-300">
                  No structured risks identified
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-400">
                  The current rule-based engine did not identify any
                  risks in the supplied communication. This does not
                  guarantee that the project is risk-free.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* FOOTER */}

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/analysis/new"
            className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold transition hover:bg-violet-500"
          >
            <RefreshCw size={16} />
            Analyze another conversation
          </Link>

          <Link
            to="/projects"
            className="rounded-xl border border-white/10 px-5 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/5"
          >
            My Projects
          </Link>

          <Link
            to="/dashboard"
            className="rounded-xl border border-white/10 px-5 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/5"
          >
            Dashboard
          </Link>
        </div>

        <p className="mt-8 text-center text-xs text-slate-600">
          BriefReady AI · From scattered conversations to development-ready clarity.
        </p>
      </div>
    </div>
  );
}
