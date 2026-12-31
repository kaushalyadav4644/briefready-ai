
import { useEffect, useMemo, useState } from "react";

import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  FileSearch,
  GitBranch,
  LoaderCircle,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Target,
  TestTube2,
  Layers3,
  Lightbulb
} from "lucide-react";

import {
  createChangeImpactReport,
  getChangeImpactReports
} from "../../services/changeImpactService";

// ==========================================
// HELPERS
// ==========================================

const getLevelStyles = (level) => {
  const styles = {
    critical: "border-red-500/30 bg-red-500/10 text-red-300",
    high: "border-orange-500/30 bg-orange-500/10 text-orange-300",
    medium: "border-amber-500/30 bg-amber-500/10 text-amber-300",
    low: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
  };

  return styles[level] || styles.low;
};

const formatDate = (date) => {
  if (!date) return "Recently";

  return new Date(date).toLocaleString();
};

// ==========================================
// STAT CARD
// ==========================================

const ImpactStat = ({ icon: Icon, label, value, color }) => (
  <div className="rounded-2xl border border-white/10 bg-[#111A30] p-4">
    <div className="flex items-center justify-between">
      <p className="text-sm text-slate-400">{label}</p>

      <Icon className={`h-5 w-5 ${color}`} />
    </div>

    <p className="mt-3 text-2xl font-bold text-white">
      {value}
    </p>
  </div>
);

// ==========================================
// AFFECTED ITEM SECTION
// ==========================================

const AffectedSection = ({
  title,
  icon: Icon,
  items = [],
  getTitle,
  getDescription
}) => {
  const [expanded, setExpanded] = useState(false);

  if (!items.length) return null;

  return (
    <div className="rounded-2xl border border-white/10 bg-[#111A30] p-4">
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center justify-between gap-3 text-left"
      >
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-violet-500/10 p-2">
            <Icon className="h-5 w-5 text-violet-300" />
          </div>

          <div>
            <h4 className="font-semibold text-white">
              {title}
            </h4>

            <p className="text-xs text-slate-400">
              {items.length} affected item(s)
            </p>
          </div>
        </div>

        {expanded ? (
          <ChevronUp className="h-5 w-5 text-slate-400" />
        ) : (
          <ChevronDown className="h-5 w-5 text-slate-400" />
        )}
      </button>

      {expanded && (
        <div className="mt-4 space-y-3">
          {items.map((item, index) => (
            <div
              key={
                item.requirementCode ||
                item.testCaseCode ||
                item.criterionCode ||
                item.riskCode ||
                item.scopeCode ||
                index
              }
              className="rounded-xl border border-white/10 bg-[#0B1222] p-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-medium text-white">
                  {getTitle(item)}
                </p>

                {typeof item.relevance === "number" && (
                  <span className="text-xs text-cyan-300">
                    {item.relevance}% relevance
                  </span>
                )}
              </div>

              {getDescription(item) && (
                <p className="mt-2 text-sm leading-6 text-slate-400">
                  {getDescription(item)}
                </p>
              )}

              {item.action && (
                <p className="mt-2 text-xs text-violet-300">
                  Suggested action: {item.action}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ==========================================
// MAIN COMPONENT
// ==========================================

export default function ChangeImpactManager({
  analysis,
  onRefresh
}) {
  const requirements = useMemo(
    () => analysis?.extractedRequirements || [],
    [analysis]
  );

  const [selectedCode, setSelectedCode] = useState(
    requirements[0]?.requirementCode || ""
  );

  const [updatedDescription, setUpdatedDescription] = useState("");

  const [reports, setReports] = useState([]);

  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const selectedRequirement = requirements.find(
    (item) => item.requirementCode === selectedCode
  );

  const loadReports = async () => {
    if (!analysis?._id) return;

    try {
      setLoading(true);
      setError("");

      const result = await getChangeImpactReports(analysis._id);

      setReports(result.reports || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load change impact reports."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, [analysis?._id]);

  useEffect(() => {
    setSelectedCode(requirements[0]?.requirementCode || "");
    setUpdatedDescription("");
  }, [requirements]);

  const handleGenerate = async (event) => {
    event.preventDefault();

    if (!selectedCode || !updatedDescription.trim()) {
      setError("Select a requirement and enter its proposed description.");
      return;
    }

    try {
      setGenerating(true);
      setError("");
      setSuccess("");

      const result = await createChangeImpactReport(
        analysis._id,
        selectedCode,
        updatedDescription.trim()
      );

      setReports((previous) => [
        result.report,
        ...previous
      ]);

      setSuccess("Change impact report generated successfully.");
      setUpdatedDescription("");

      if (onRefresh) {
        await onRefresh();
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to generate the impact report."
      );
    } finally {
      setGenerating(false);
    }
  };

  if (!analysis) return null;

  return (
    <section className="mt-10 space-y-6">
      {/* HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <div className="rounded-xl bg-violet-500/10 p-2">
              <GitBranch className="h-5 w-5 text-violet-300" />
            </div>

            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-300">
              Advanced Intelligence
            </span>
          </div>

          <h2 className="text-2xl font-bold text-white">
            Change Impact Intelligence
          </h2>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
            Understand how a proposed requirement change could affect
            related requirements, tests, risks and project scope.
          </p>
        </div>

        <button
          type="button"
          onClick={loadReports}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#151D33] px-4 py-2.5 text-sm text-white transition hover:bg-white/10 disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refresh reports
        </button>
      </div>

      {/* CHANGE FORM */}

      <form
        onSubmit={handleGenerate}
        className="rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-500/10 to-cyan-500/5 p-5 sm:p-6"
      >
        <div className="mb-5 flex items-center gap-3">
          <Sparkles className="h-5 w-5 text-violet-300" />

          <h3 className="font-semibold text-white">
            Simulate a requirement change
          </h3>
        </div>

        <div className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">
              Select requirement
            </label>

            <select
              value={selectedCode}
              onChange={(event) => setSelectedCode(event.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#0B1222] px-4 py-3 text-sm text-white outline-none focus:border-violet-400"
            >
              {requirements.map((requirement) => (
                <option
                  key={requirement.requirementCode}
                  value={requirement.requirementCode}
                >
                  {requirement.requirementCode} — {requirement.title}
                </option>
              ))}
            </select>
          </div>

          {selectedRequirement && (
            <div className="rounded-xl border border-white/10 bg-[#0B1222] p-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Current requirement
              </p>

              <p className="text-sm leading-6 text-slate-300">
                {selectedRequirement.description || selectedRequirement.title}
              </p>
            </div>
          )}

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">
              Proposed new description
            </label>

            <textarea
              value={updatedDescription}
              onChange={(event) => setUpdatedDescription(event.target.value)}
              rows={5}
              maxLength={5000}
              placeholder="Describe the new requirement or the change requested by the client..."
              className="w-full resize-y rounded-xl border border-white/10 bg-[#0B1222] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-violet-400"
            />

            <p className="mt-2 text-right text-xs text-slate-500">
              {updatedDescription.length}/5000 characters
            </p>
          </div>

          {error && (
            <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">
              {error}
            </div>
          )}

          {success && (
            <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-300">
              {success}
            </div>
          )}

          <button
            type="submit"
            disabled={
              generating ||
              !selectedCode ||
              !updatedDescription.trim()
            }
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            {generating ? (
              <>
                <LoaderCircle className="h-5 w-5 animate-spin" />
                Analyzing impact...
              </>
            ) : (
              <>
                <Activity className="h-5 w-5" />
                Generate impact report
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </form>

      {/* REPORTS */}

      <div className="space-y-5">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-lg font-bold text-white">
            Impact reports
          </h3>

          <span className="rounded-full border border-white/10 bg-[#151D33] px-3 py-1 text-xs text-slate-400">
            {reports.length} reports
          </span>
        </div>

        {loading && reports.length === 0 ? (
          <div className="flex items-center justify-center gap-3 rounded-2xl border border-white/10 bg-[#111A30] p-10 text-slate-400">
            <LoaderCircle className="h-5 w-5 animate-spin" />
            Loading reports...
          </div>
        ) : reports.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/10 bg-[#111A30] p-10 text-center">
            <GitBranch className="mx-auto h-10 w-10 text-slate-600" />

            <h4 className="mt-4 font-semibold text-white">
              No change reports yet
            </h4>

            <p className="mt-2 text-sm text-slate-400">
              Submit a proposed requirement change to see its potential impact.
            </p>
          </div>
        ) : (
          reports.map((report) => (
            <ImpactReportCard
              key={report._id || report.impactId}
              report={report}
            />
          ))
        )}
      </div>
    </section>
  );
}

// ==========================================
// IMPACT REPORT CARD
// ==========================================

function ImpactReportCard({ report }) {
  const [expanded, setExpanded] = useState(false);

  const counts = report.impactCounts || {};
  const items = report.affectedItems || {};

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#10182B]">
      <div className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-violet-500/10 px-2 py-1 text-xs font-semibold text-violet-300">
                {report.requirementCode}
              </span>

              <span className={`rounded-md border px-2 py-1 text-xs font-semibold capitalize ${getLevelStyles(report.impactLevel)}`}>
                {report.impactLevel} impact
              </span>

              <span className="rounded-md border border-amber-500/20 bg-amber-500/10 px-2 py-1 text-xs text-amber-300">
                {report.status || "pending"} review
              </span>
            </div>

            <h4 className="mt-3 font-semibold text-white">
              {report.requirementTitle}
            </h4>

            <p className="mt-2 text-xs text-slate-500">
              Generated {formatDate(report.createdAt)}
            </p>
          </div>

          <div className="text-right">
            <p className="text-3xl font-bold text-white">
              {report.impactScore}
              <span className="text-sm text-slate-500">/100</span>
            </p>

            <p className="text-xs text-slate-400">
              Impact score
            </p>
          </div>
        </div>

        {/* SCORE BAR */}

        <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/10">
          <div
            className={`h-full rounded-full ${
              report.impactLevel === "critical"
                ? "bg-red-500"
                : report.impactLevel === "high"
                ? "bg-orange-500"
                : report.impactLevel === "medium"
                ? "bg-amber-500"
                : "bg-emerald-500"
            }`}
            style={{
              width: `${Math.min(100, Math.max(0, report.impactScore || 0))}%`
            }}
          />
        </div>

        {/* AFFECTED COUNTS */}

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <ImpactStat
            icon={FileSearch}
            label="Requirements"
            value={counts.requirements || 0}
            color="text-cyan-300"
          />

          <ImpactStat
            icon={Target}
            label="Criteria"
            value={counts.acceptanceCriteria || 0}
            color="text-violet-300"
          />

          <ImpactStat
            icon={TestTube2}
            label="Test cases"
            value={counts.testCases || 0}
            color="text-emerald-300"
          />

          <ImpactStat
            icon={ShieldAlert}
            label="Risks"
            value={counts.risks || 0}
            color="text-red-300"
          />

          <ImpactStat
            icon={Layers3}
            label="Scope items"
            value={counts.scopeItems || 0}
            color="text-amber-300"
          />
        </div>

        {/* EXPAND BUTTON */}

        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-slate-300 transition hover:bg-white/10"
        >
          {expanded ? "Hide impact details" : "View impact details"}

          {expanded ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </button>
      </div>

      {expanded && (
        <div className="space-y-5 border-t border-white/10 bg-[#0B1222] p-5">
          {/* CHANGE COMPARISON */}

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-white/10 bg-[#111A30] p-4">
              <p className="mb-2 text-xs font-semibold uppercase text-slate-500">
                Previous description
              </p>

              <p className="text-sm leading-6 text-slate-300">
                {report.oldDescription || "No previous description"}
              </p>
            </div>

            <div className="rounded-xl border border-violet-500/20 bg-violet-500/5 p-4">
              <p className="mb-2 text-xs font-semibold uppercase text-violet-300">
                Proposed description
              </p>

              <p className="text-sm leading-6 text-slate-300">
                {report.newDescription}
              </p>
            </div>
          </div>

          {/* CHANGE MAGNITUDE */}

          <div className="rounded-xl border border-white/10 bg-[#111A30] p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-400">
                Change magnitude (heuristic)
              </span>

              <span className="font-bold text-white">
                {report.changeMagnitude || 0}%
              </span>
            </div>
          </div>

          {/* AFFECTED ITEMS */}

          <h4 className="font-semibold text-white">
            Potentially affected items
          </h4>

          <AffectedSection
            title="Related requirements"
            icon={FileSearch}
            items={items.requirements || []}
            getTitle={(item) => item.title || item.requirementCode}
            getDescription={(item) => item.reason}
          />

          <AffectedSection
            title="Acceptance criteria"
            icon={Target}
            items={items.acceptanceCriteria || []}
            getTitle={(item) => item.criterionCode || "Acceptance criterion"}
            getDescription={(item) => item.description}
          />

          <AffectedSection
            title="Test cases"
            icon={TestTube2}
            items={items.testCases || []}
            getTitle={(item) => item.title || item.testCaseCode}
            getDescription={(item) => `Execution: ${item.executionStatus || "not_run"}`}
          />

          <AffectedSection
            title="Project risks"
            icon={AlertTriangle}
            items={items.risks || []}
            getTitle={(item) => item.title}
            getDescription={(item) => `${item.severity || "Unknown"} severity`}
          />

          <AffectedSection
            title="Scope items"
            icon={Layers3}
            items={items.scopeItems || []}
            getTitle={(item) => item.scopeCode}
            getDescription={(item) => `Current scope status: ${item.scopeStatus}`}
          />

          {/* RECOMMENDATIONS */}

          <div className="rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-4">
            <div className="mb-3 flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-cyan-300" />

              <h4 className="font-semibold text-white">
                Recommended actions
              </h4>
            </div>

            <div className="space-y-3">
              {(report.recommendations || []).map((item, index) => (
                <div key={index} className="flex gap-3">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />

                  <p className="text-sm leading-6 text-slate-300">
                    {item}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* HUMAN REVIEW */}

          <div className="flex items-start gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
            <Clock className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />

            <div>
              <p className="font-medium text-amber-200">
                Human review required
              </p>

              <p className="mt-1 text-sm leading-6 text-slate-400">
                This report is a heuristic impact preview, not a confirmed
                dependency analysis. Review affected items with the project
                stakeholders before approving a requirement change.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
