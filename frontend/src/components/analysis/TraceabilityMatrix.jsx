
import { useMemo, useState } from "react";

import {
  GitBranch,
  FileText,
  CheckCircle2,
  AlertTriangle,
  FlaskConical,
  ShieldCheck,
  Search,
  ChevronDown,
  ChevronUp,
  Target,
  Activity
} from "lucide-react";

import ImplementationTracker from "./ImplementationTracker";

// ==========================================
// STATUS BADGE
// ==========================================

const StatusBadge = ({ children, color = "slate" }) => {
  const styles = {
    green: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    red: "bg-red-500/10 text-red-400 border-red-500/20",
    yellow: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    blue: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
    purple: "bg-violet-500/10 text-violet-400 border-violet-500/20",
    slate: "bg-slate-500/10 text-slate-400 border-slate-500/20"
  };

  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${
        styles[color] || styles.slate
      }`}
    >
      {children}
    </span>
  );
};

// ==========================================
// STAT CARD
// ==========================================

const StatCard = ({ label, value, icon: Icon, color }) => (
  <div className="rounded-2xl border border-white/10 bg-[#151D33] p-4">
    <div className="flex items-center justify-between gap-2">
      <p className="text-sm text-slate-400">{label}</p>
      <Icon className={`h-5 w-5 ${color}`} />
    </div>

    <p className="mt-3 text-2xl font-bold text-white">
      {value}
    </p>
  </div>
);

// ==========================================
// PROGRESS BAR
// ==========================================

const ProgressBar = ({
  value,
  color = "bg-violet-500"
}) => (
  <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
    <div
      className={`h-full rounded-full transition-all duration-500 ${color}`}
      style={{
        width: `${Math.max(0, Math.min(100, value))}%`
      }}
    />
  </div>
);

// ==========================================
// REQUIREMENT ROW
// ==========================================

const RequirementRow = ({
  requirement,
  analysisId,
  onRefresh
}) => {
  const [expanded, setExpanded] = useState(false);

  const criteria = requirement.acceptanceCriteria || [];
  const testCases = requirement.testCases || [];

  const evidenceQuote =
    requirement.evidence?.quote ||
    requirement.evidenceQuote ||
    requirement.sourceEvidence ||
    "";

  const approvedCriteria = criteria.filter(
    (item) => item.status === "approved"
  ).length;

  const approvedTests = testCases.filter(
    (item) => item.status === "approved"
  ).length;

  const passedTests = testCases.filter(
    (item) => item.executionStatus === "passed"
  ).length;

  const failedTests = testCases.filter(
    (item) => item.executionStatus === "failed"
  ).length;

  const executedTests = testCases.filter(
    (item) =>
      ["passed", "failed"].includes(item.executionStatus)
  ).length;

  const implementationStatus =
    requirement.implementationStatus || "not_started";

  const implementationColors = {
    not_started: "slate",
    in_progress: "yellow",
    completed: "green",
    blocked: "red"
  };

  const evidenceType = requirement.evidence?.type || "none";

  const evidenceColors = {
    direct: "green",
    partial: "yellow",
    inferred: "purple",
    none: "red"
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#101629]">

      {/* MAIN ROW */}

      <button
        type="button"
        onClick={() => setExpanded((previous) => !previous)}
        aria-expanded={expanded}
        className="w-full p-4 text-left transition hover:bg-white/[0.02]"
      >
        <div className="grid gap-4 lg:grid-cols-12 lg:items-center">

          {/* REQUIREMENT */}

          <div className="lg:col-span-4">
            <div className="flex items-center gap-2">
              <span className="rounded-lg bg-violet-500/10 px-2 py-1 text-xs font-bold text-violet-300">
                {requirement.requirementCode || "REQ"}
              </span>

              <span className="text-xs text-slate-500">
                {requirement.category || "Uncategorized"}
              </span>
            </div>

            <h4 className="mt-2 font-semibold text-white">
              {requirement.title}
            </h4>

            <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-400">
              {requirement.description || "No description provided."}
            </p>
          </div>

          {/* EVIDENCE */}

          <div className="lg:col-span-2">
            <p className="mb-2 text-xs text-slate-500">
              Evidence
            </p>

            <StatusBadge color={evidenceColors[evidenceType] || "slate"}>
              {evidenceType}
            </StatusBadge>

            <p className="mt-2 text-xs text-slate-400">
              {evidenceQuote ? "Evidence linked" : "No evidence"}
            </p>
          </div>

          {/* ACCEPTANCE CRITERIA */}

          <div className="lg:col-span-2">
            <p className="mb-2 text-xs text-slate-500">
              Acceptance criteria
            </p>

            <p className="font-semibold text-white">
              {approvedCriteria}/{criteria.length}
            </p>

            <p className="mt-1 text-xs text-slate-400">
              Approved
            </p>
          </div>

          {/* TEST CASES */}

          <div className="lg:col-span-2">
            <p className="mb-2 text-xs text-slate-500">
              Test cases
            </p>

            <p className="font-semibold text-white">
              {passedTests}/{testCases.length}
            </p>

            <p className="mt-1 text-xs text-slate-400">
              Passed
            </p>
          </div>

          {/* IMPLEMENTATION */}

          <div className="flex items-center justify-between gap-2 lg:col-span-2">
            <div>
              <p className="mb-2 text-xs text-slate-500">
                Implementation
              </p>

              <StatusBadge
                color={implementationColors[implementationStatus] || "slate"}
              >
                {implementationStatus.replace("_", " ")}
              </StatusBadge>
            </div>

            {expanded ? (
              <ChevronUp className="h-5 w-5 text-slate-400" />
            ) : (
              <ChevronDown className="h-5 w-5 text-slate-400" />
            )}
          </div>

        </div>
      </button>

      {/* EXPANDED DETAILS */}

      {expanded && (
        <div className="space-y-6 border-t border-white/10 p-5">

          {/* SOURCE EVIDENCE */}

          <div>
            <h5 className="mb-2 flex items-center gap-2 text-sm font-semibold text-white">
              <FileText size={16} className="text-cyan-400" />
              Source evidence
            </h5>

            <div className="rounded-xl border border-cyan-500/10 bg-cyan-500/5 p-4">
              <p className="text-sm leading-6 text-slate-300">
                {evidenceQuote ||
                  "No source evidence was recorded for this requirement."}
              </p>
            </div>
          </div>

          {/* ACCEPTANCE CRITERIA */}

          <div>
            <h5 className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
              <Target size={16} className="text-violet-400" />
              Acceptance criteria ({criteria.length})
            </h5>

            {criteria.length === 0 ? (
              <p className="text-sm text-slate-500">
                No acceptance criteria generated.
              </p>
            ) : (
              <div className="space-y-2">
                {criteria.map((criterion, index) => (
                  <div
                    key={criterion.criterionCode || index}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 p-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-violet-300">
                        {criterion.criterionCode || `AC-${index + 1}`}
                      </p>

                      <p className="mt-1 text-sm text-slate-300">
                        {criterion.description}
                      </p>
                    </div>

                    <StatusBadge
                      color={
                        criterion.status === "approved"
                          ? "green"
                          : criterion.status === "rejected"
                            ? "red"
                            : "yellow"
                      }
                    >
                      {criterion.status || "generated"}
                    </StatusBadge>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* TEST CASES */}

          <div>
            <h5 className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
              <FlaskConical size={16} className="text-emerald-400" />
              Test cases ({testCases.length})
            </h5>

            {testCases.length === 0 ? (
              <p className="text-sm text-slate-500">
                No test cases generated.
              </p>
            ) : (
              <div className="space-y-3">
                {testCases.map((testCase, index) => (
                  <div
                    key={testCase.testCaseCode || index}
                    className="rounded-xl border border-white/10 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold text-violet-300">
                          {testCase.testCaseCode || `TC-${index + 1}`}
                        </p>

                        <p className="mt-1 text-sm font-semibold text-white">
                          {testCase.title}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <StatusBadge
                          color={
                            testCase.status === "approved"
                              ? "green"
                              : testCase.status === "rejected"
                                ? "red"
                                : "yellow"
                          }
                        >
                          {testCase.status || "generated"}
                        </StatusBadge>

                        <StatusBadge
                          color={
                            testCase.executionStatus === "passed"
                              ? "green"
                              : testCase.executionStatus === "failed"
                                ? "red"
                                : testCase.executionStatus === "blocked"
                                  ? "yellow"
                                  : "slate"
                          }
                        >
                          {(testCase.executionStatus || "not_run").replace("_", " ")}
                        </StatusBadge>
                      </div>
                    </div>

                    <p className="mt-2 text-xs leading-5 text-slate-400">
                      {testCase.description}
                    </p>

                    {testCase.steps?.length > 0 && (
                      <div className="mt-3 rounded-lg bg-white/[0.03] p-3">
                        <p className="text-xs font-semibold text-slate-300">
                          Test steps
                        </p>

                        <ol className="mt-2 list-inside list-decimal space-y-1">
                          {testCase.steps.map((step, stepIndex) => (
                            <li
                              key={stepIndex}
                              className="text-xs leading-5 text-slate-400"
                            >
                              {step}
                            </li>
                          ))}
                        </ol>
                      </div>
                    )}

                    <div className="mt-3 rounded-lg bg-white/[0.03] p-3">
                      <p className="text-xs font-semibold text-emerald-400">
                        Expected result
                      </p>

                      <p className="mt-1 text-xs text-slate-300">
                        {testCase.expectedResult || "Not specified"}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* TEST SUMMARY */}

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl bg-white/[0.03] p-3">
              <p className="text-xs text-slate-500">Approved tests</p>
              <p className="mt-1 font-bold text-emerald-400">
                {approvedTests}
              </p>
            </div>

            <div className="rounded-xl bg-white/[0.03] p-3">
              <p className="text-xs text-slate-500">Passed</p>
              <p className="mt-1 font-bold text-emerald-400">
                {passedTests}
              </p>
            </div>

            <div className="rounded-xl bg-white/[0.03] p-3">
              <p className="text-xs text-slate-500">Failed</p>
              <p className="mt-1 font-bold text-red-400">
                {failedTests}
              </p>
            </div>

            <div className="rounded-xl bg-white/[0.03] p-3">
              <p className="text-xs text-slate-500">Executed</p>
              <p className="mt-1 font-bold text-cyan-400">
                {executedTests}/{testCases.length}
              </p>
            </div>
          </div>

          {/* IMPLEMENTATION TRACKER */}

          <div className="border-t border-white/10 pt-5">
            <ImplementationTracker
              analysisId={analysisId}
              requirement={requirement}
              onUpdated={onRefresh}
            />
          </div>

        </div>
      )}
    </div>
  );
};

// ==========================================
// MAIN TRACEABILITY MATRIX
// ==========================================

export default function TraceabilityMatrix({
  analysis,
  onRefresh
}) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const requirements = analysis?.extractedRequirements || [];

  // ==========================================
  // TRACEABILITY STATISTICS
  // ==========================================

  const stats = useMemo(() => {
    const total = requirements.length;

    const withEvidence = requirements.filter((item) =>
      Boolean(
        item.evidence?.quote ||
        item.evidenceQuote ||
        item.sourceEvidence
      )
    ).length;

    const withCriteria = requirements.filter(
      (item) => (item.acceptanceCriteria || []).length > 0
    ).length;

    const withTests = requirements.filter(
      (item) => (item.testCases || []).length > 0
    ).length;

    const allTests = requirements.flatMap(
      (item) => item.testCases || []
    );

    const passed = allTests.filter(
      (item) => item.executionStatus === "passed"
    ).length;

    const failed = allTests.filter(
      (item) => item.executionStatus === "failed"
    ).length;

    const executed = passed + failed;

    const completed = requirements.filter(
      (item) => item.implementationStatus === "completed"
    ).length;

    return {
      total,
      withEvidence,
      withCriteria,
      withTests,
      totalTests: allTests.length,
      passed,
      failed,
      executed,
      completed,

      evidenceCoverage: total
        ? Math.round((withEvidence / total) * 100)
        : 0,

      criteriaCoverage: total
        ? Math.round((withCriteria / total) * 100)
        : 0,

      testCoverage: total
        ? Math.round((withTests / total) * 100)
        : 0,

      executionCoverage: allTests.length
        ? Math.round((executed / allTests.length) * 100)
        : 0,

      implementationCoverage: total
        ? Math.round((completed / total) * 100)
        : 0
    };
  }, [requirements]);

  // ==========================================
  // SEARCH AND FILTER
  // ==========================================

  const filteredRequirements = useMemo(() => {
    return requirements.filter((item) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        (item.title || "").toLowerCase().includes(searchText) ||
        (item.requirementCode || "").toLowerCase().includes(searchText) ||
        (item.description || "").toLowerCase().includes(searchText);

      const hasEvidence = Boolean(
        item.evidence?.quote ||
        item.evidenceQuote ||
        item.sourceEvidence
      );

      const hasCriteria =
        (item.acceptanceCriteria || []).length > 0;

      const hasTests =
        (item.testCases || []).length > 0;

      const matchesFilter =
        filter === "all" ||
        (filter === "missing_evidence" && !hasEvidence) ||
        (filter === "missing_criteria" && !hasCriteria) ||
        (filter === "missing_tests" && !hasTests) ||
        (filter === "completed" &&
          item.implementationStatus === "completed") ||
        (filter === "not_started" &&
          (!item.implementationStatus ||
            item.implementationStatus === "not_started")) ||
        (filter === "in_progress" &&
          item.implementationStatus === "in_progress") ||
        (filter === "blocked" &&
          item.implementationStatus === "blocked");

      return matchesSearch && matchesFilter;
    });
  }, [requirements, search, filter]);

  // ==========================================
  // EMPTY STATES
  // ==========================================

  if (!analysis) return null;

  if (requirements.length === 0) {
    return (
      <section className="mt-8 rounded-2xl border border-white/10 bg-[#101629] p-8 text-center">
        <GitBranch className="mx-auto h-10 w-10 text-violet-400" />

        <h3 className="mt-4 text-lg font-bold text-white">
          No requirements to trace
        </h3>

        <p className="mt-2 text-sm text-slate-400">
          Run an analysis to generate your Requirements Traceability Matrix.
        </p>
      </section>
    );
  }

  // ==========================================
  // MAIN UI
  // ==========================================

  return (
    <section className="mt-8 space-y-6">

      {/* HEADER */}

      <div className="flex flex-wrap items-center gap-3">
        <div className="rounded-xl bg-violet-500/10 p-3">
          <GitBranch className="h-6 w-6 text-violet-400" />
        </div>

        <div>
          <h2 className="text-xl font-bold text-white">
            Requirements Traceability Matrix
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Trace every requirement from source evidence to testing and implementation.
          </p>
        </div>
      </div>

      {/* STATISTICS */}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Total requirements"
          value={stats.total}
          icon={FileText}
          color="text-violet-400"
        />

        <StatCard
          label="Evidence coverage"
          value={`${stats.evidenceCoverage}%`}
          icon={ShieldCheck}
          color="text-cyan-400"
        />

        <StatCard
          label="Test coverage"
          value={`${stats.testCoverage}%`}
          icon={FlaskConical}
          color="text-emerald-400"
        />

        <StatCard
          label="Tests passed"
          value={`${stats.passed}/${stats.totalTests}`}
          icon={CheckCircle2}
          color="text-emerald-400"
        />
      </div>

      {/* COVERAGE BREAKDOWN */}

      <div className="rounded-2xl border border-white/10 bg-[#151D33] p-5">
        <div className="mb-5 flex items-center gap-2">
          <Activity className="h-5 w-5 text-cyan-400" />

          <h3 className="font-semibold text-white">
            Traceability coverage
          </h3>
        </div>

        <div className="space-y-5">
          {[
            {
              label: "Source evidence",
              value: stats.evidenceCoverage,
              color: "bg-cyan-400"
            },
            {
              label: "Acceptance criteria",
              value: stats.criteriaCoverage,
              color: "bg-violet-500"
            },
            {
              label: "Generated test cases",
              value: stats.testCoverage,
              color: "bg-emerald-400"
            },
            {
              label: "Test execution",
              value: stats.executionCoverage,
              color: "bg-amber-400"
            },
            {
              label: "Completed implementation",
              value: stats.implementationCoverage,
              color: "bg-sky-400"
            }
          ].map((item) => (
            <div key={item.label}>
              <div className="mb-2 flex justify-between gap-3">
                <span className="text-sm text-slate-300">
                  {item.label}
                </span>

                <span className="text-sm font-bold text-white">
                  {item.value}%
                </span>
              </div>

              <ProgressBar
                value={item.value}
                color={item.color}
              />
            </div>
          ))}
        </div>

        <p className="mt-5 text-xs leading-5 text-slate-500">
          Coverage measures the proportion of requirements with linked
          evidence, criteria, or tests. Execution coverage measures test
          cases with a Passed or Failed result. These metrics do not imply
          that tests were automatically executed.
        </p>
      </div>

      {/* SEARCH AND FILTER */}

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />

          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search requirements..."
            className="w-full rounded-xl border border-white/10 bg-[#101629] py-3 pl-10 pr-4 text-sm text-white outline-none focus:border-violet-500"
          />
        </div>

        <select
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          className="rounded-xl border border-white/10 bg-[#101629] px-4 py-3 text-sm text-slate-300 outline-none focus:border-violet-500"
        >
          <option value="all">All requirements</option>
          <option value="missing_evidence">Missing evidence</option>
          <option value="missing_criteria">Missing criteria</option>
          <option value="missing_tests">Missing test cases</option>
          <option value="completed">Completed implementation</option>
          <option value="in_progress">In progress</option>
          <option value="blocked">Blocked</option>
          <option value="not_started">Not started</option>
        </select>
      </div>

      {/* MATRIX HEADER */}

      <div className="hidden grid-cols-12 gap-4 px-4 text-xs font-semibold uppercase tracking-wide text-slate-500 lg:grid">
        <div className="col-span-4">Requirement</div>
        <div className="col-span-2">Evidence</div>
        <div className="col-span-2">Criteria</div>
        <div className="col-span-2">Test cases</div>
        <div className="col-span-2">Implementation</div>
      </div>

      {/* REQUIREMENT ROWS */}

      <div className="space-y-3">
        {filteredRequirements.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#101629] p-8 text-center">
            <AlertTriangle className="mx-auto h-8 w-8 text-amber-400" />

            <p className="mt-3 text-sm text-slate-400">
              No requirements match your search or filter.
            </p>
          </div>
        ) : (
          filteredRequirements.map((requirement, index) => (
            <RequirementRow
              key={requirement.requirementCode || index}
              requirement={requirement}
              analysisId={analysis._id}
              onRefresh={onRefresh}
            />
          ))
        )}
      </div>

      {/* FOOTER */}

      <div className="flex items-start gap-3 rounded-2xl border border-violet-500/10 bg-violet-500/5 p-4">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-violet-400" />

        <p className="text-xs leading-5 text-slate-400">
          This matrix displays saved analysis data. Generated test cases
          are proposed scenarios, not proof of successful execution.
          Implementation status is saved separately for each requirement.
        </p>
      </div>

    </section>
  );
}
