
import { useMemo, useState } from "react";

import {
  CheckCircle2,
  XCircle,
  Clock3,
  PlayCircle,
  ShieldCheck,
  FlaskConical,
  AlertCircle,
  LoaderCircle,
  RefreshCw,
  ClipboardCheck
} from "lucide-react";

import {
  reviewTestCase,
  updateTestExecution
} from "../../services/testCaseService";

// ==========================================
// STATUS STYLES
// ==========================================

const executionStyles = {
  not_run: "bg-slate-500/10 text-slate-400 border-slate-500/20",
  passed: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  failed: "bg-red-500/10 text-red-400 border-red-500/20",
  blocked: "bg-amber-500/10 text-amber-400 border-amber-500/20"
};

const reviewStyles = {
  generated: "bg-violet-500/10 text-violet-300",
  approved: "bg-emerald-500/10 text-emerald-400",
  rejected: "bg-red-500/10 text-red-400"
};

const typeStyles = {
  positive: "text-emerald-400",
  negative: "text-red-400",
  validation: "text-amber-400",
  security: "text-violet-400",
  performance: "text-cyan-400"
};

// ==========================================
// SUMMARY CARD
// ==========================================

const SummaryCard = ({
  label,
  value,
  icon: Icon,
  color
}) => (
  <div className="rounded-2xl border border-white/10 bg-[#151D33] p-4">
    <div className="flex items-center justify-between">
      <span className="text-sm text-slate-400">
        {label}
      </span>

      <Icon className={`h-5 w-5 ${color}`} />
    </div>

    <p className="mt-3 text-2xl font-bold text-white">
      {value}
    </p>
  </div>
);

// ==========================================
// TEST CASE CARD
// ==========================================

const TestCaseCard = ({
  analysisId,
  requirementCode,
  testCase,
  onUpdated
}) => {
  const [reviewNote, setReviewNote] = useState(
    testCase.reviewNote || ""
  );

  const [loadingAction, setLoadingAction] = useState("");

  const [error, setError] = useState("");

  const handleReview = async (status) => {
    try {
      setLoadingAction(status);
      setError("");

      await reviewTestCase(
        analysisId,
        requirementCode,
        testCase.testCaseCode,
        status,
        reviewNote
      );

      onUpdated();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not update test case review."
      );
    } finally {
      setLoadingAction("");
    }
  };

  const handleExecution = async (executionStatus) => {
    try {
      setLoadingAction(executionStatus);
      setError("");

      await updateTestExecution(
        analysisId,
        requirementCode,
        testCase.testCaseCode,
        executionStatus,
        reviewNote
      );

      onUpdated();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not update execution status."
      );
    } finally {
      setLoadingAction("");
    }
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-[#101629] p-5">

      {/* HEADER */}

      <div className="flex flex-wrap items-start justify-between gap-3">

        <div>
          <p className="text-xs font-semibold text-violet-400">
            {testCase.testCaseCode}
          </p>

          <h4 className="mt-1 text-base font-bold text-white">
            {testCase.title}
          </h4>

          <p className={`mt-2 text-xs font-semibold uppercase ${typeStyles[testCase.type] || "text-slate-400"}`}>
            {testCase.type || "positive"} test
          </p>
        </div>

        <div className="flex flex-wrap gap-2">

          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${reviewStyles[testCase.status] || reviewStyles.generated}`}>
            {testCase.status || "generated"}
          </span>

          <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${executionStyles[testCase.executionStatus] || executionStyles.not_run}`}>
            {(testCase.executionStatus || "not_run").replace("_", " ")}
          </span>

        </div>

      </div>

      {/* DESCRIPTION */}

      {testCase.description && (
        <p className="mt-4 text-sm leading-6 text-slate-400">
          {testCase.description}
        </p>
      )}

      {/* ACCEPTANCE CRITERION LINK */}

      {testCase.acceptanceCriterionCode && (
        <div className="mt-3 text-xs text-cyan-400">
          Acceptance criterion: {testCase.acceptanceCriterionCode}
        </div>
      )}

      {/* TEST STEPS */}

      <div className="mt-5">

        <h5 className="mb-3 text-sm font-semibold text-white">
          Test steps
        </h5>

        <ol className="space-y-2">

          {(testCase.steps || []).map((step, index) => (
            <li
              key={`${testCase.testCaseCode}-${index}`}
              className="flex gap-3 text-sm text-slate-400"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-violet-500/10 text-xs font-bold text-violet-300">
                {index + 1}
              </span>

              <span className="pt-0.5">
                {step}
              </span>
            </li>
          ))}

        </ol>

      </div>

      {/* EXPECTED RESULT */}

      <div className="mt-5 rounded-xl border border-emerald-500/10 bg-emerald-500/5 p-4">

        <p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase text-emerald-400">
          <CheckCircle2 size={15} />
          Expected result
        </p>

        <p className="text-sm leading-6 text-slate-300">
          {testCase.expectedResult || "No expected result defined."}
        </p>

      </div>

      {/* REVIEW NOTE */}

      <div className="mt-5">

        <label className="mb-2 block text-sm font-medium text-slate-300">
          Review / execution note
        </label>

        <textarea
          value={reviewNote}
          onChange={(event) => setReviewNote(event.target.value)}
          maxLength={2000}
          rows={2}
          placeholder="Add your review or execution notes..."
          className="w-full resize-y rounded-xl border border-white/10 bg-[#080B16] p-3 text-sm text-white outline-none transition focus:border-violet-500"
        />

      </div>

      {/* ERROR */}

      {error && (
        <div className="mt-3 flex items-center gap-2 rounded-xl bg-red-500/10 p-3 text-sm text-red-400">
          <AlertCircle size={16} />
          {error}
        </div>
      )}

      {/* ACTIONS */}

      <div className="mt-4 flex flex-wrap gap-2">

        <button
          type="button"
          onClick={() => handleReview("approved")}
          disabled={Boolean(loadingAction)}
          className="flex items-center gap-2 rounded-xl bg-emerald-500/10 px-4 py-2 text-sm font-semibold text-emerald-400 transition hover:bg-emerald-500/20 disabled:opacity-50"
        >
          {loadingAction === "approved" ? (
            <LoaderCircle size={16} className="animate-spin" />
          ) : (
            <CheckCircle2 size={16} />
          )}

          Approve
        </button>

        <button
          type="button"
          onClick={() => handleReview("rejected")}
          disabled={Boolean(loadingAction)}
          className="flex items-center gap-2 rounded-xl bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-400 transition hover:bg-red-500/20 disabled:opacity-50"
        >
          {loadingAction === "rejected" ? (
            <LoaderCircle size={16} className="animate-spin" />
          ) : (
            <XCircle size={16} />
          )}

          Reject
        </button>

      </div>

      {/* EXECUTION */}

      <div className="mt-5 border-t border-white/10 pt-4">

        <p className="mb-3 text-sm font-semibold text-white">
          Record execution result
        </p>

        <div className="flex flex-wrap gap-2">

          {[
            {
              value: "passed",
              label: "Passed",
              icon: CheckCircle2,
              style: "text-emerald-400 bg-emerald-500/10"
            },
            {
              value: "failed",
              label: "Failed",
              icon: XCircle,
              style: "text-red-400 bg-red-500/10"
            },
            {
              value: "blocked",
              label: "Blocked",
              icon: ShieldCheck,
              style: "text-amber-400 bg-amber-500/10"
            },
            {
              value: "not_run",
              label: "Not Run",
              icon: Clock3,
              style: "text-slate-400 bg-slate-500/10"
            }
          ].map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.value}
                type="button"
                onClick={() => handleExecution(item.value)}
                disabled={Boolean(loadingAction)}
                className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition hover:brightness-125 disabled:opacity-50 ${item.style}`}
              >
                {loadingAction === item.value ? (
                  <LoaderCircle size={14} className="animate-spin" />
                ) : (
                  <Icon size={14} />
                )}

                {item.label}
              </button>
            );
          })}

        </div>

      </div>

    </div>
  );
};

// ==========================================
// MAIN TEST CASE MANAGER
// ==========================================

export default function TestCaseManager({
  analysis,
  onRefresh
}) {
  const [filter, setFilter] = useState("all");

  const [refreshing, setRefreshing] = useState(false);

  const requirements = analysis?.extractedRequirements || [];

  const testCases = useMemo(() => {
    return requirements.flatMap((requirement) =>
      (requirement.testCases || []).map((testCase) => ({
        requirementCode: requirement.requirementCode,
        requirementTitle: requirement.title,
        testCase
      }))
    );
  }, [requirements]);

  const stats = useMemo(() => ({
    total: testCases.length,

    approved: testCases.filter(
      (item) => item.testCase.status === "approved"
    ).length,

    rejected: testCases.filter(
      (item) => item.testCase.status === "rejected"
    ).length,

    passed: testCases.filter(
      (item) => item.testCase.executionStatus === "passed"
    ).length,

    failed: testCases.filter(
      (item) => item.testCase.executionStatus === "failed"
    ).length,

    notRun: testCases.filter(
      (item) => item.testCase.executionStatus === "not_run"
    ).length,

    blocked: testCases.filter(
      (item) => item.testCase.executionStatus === "blocked"
    ).length
  }), [testCases]);

  const filteredCases = useMemo(() => {
    if (filter === "all") return testCases;

    if (filter === "approved" || filter === "rejected") {
      return testCases.filter(
        (item) => item.testCase.status === filter
      );
    }

    return testCases.filter(
      (item) => item.testCase.executionStatus === filter
    );
  }, [testCases, filter]);

  const handleRefresh = async () => {
    try {
      setRefreshing(true);
      await onRefresh?.();
    } finally {
      setRefreshing(false);
    }
  };

  if (!analysis) return null;

  if (testCases.length === 0) {
    return (
      <section className="mt-8 rounded-2xl border border-white/10 bg-[#101629] p-8 text-center">

        <FlaskConical className="mx-auto h-10 w-10 text-violet-400" />

        <h3 className="mt-4 text-lg font-bold text-white">
          No test cases generated
        </h3>

        <p className="mt-2 text-sm text-slate-400">
          Test scenarios will appear here when requirements are analyzed.
        </p>

      </section>
    );
  }

  const completionRate = stats.total
    ? Math.round(
        ((stats.passed + stats.failed) / stats.total) * 100
      )
    : 0;

  return (
    <section className="mt-8 space-y-6">

      {/* SECTION HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <div className="flex items-center gap-2">

            <div className="rounded-xl bg-violet-500/10 p-2">
              <FlaskConical className="h-5 w-5 text-violet-400" />
            </div>

            <h2 className="text-xl font-bold text-white">
              Test Case Management
            </h2>

          </div>

          <p className="mt-2 text-sm text-slate-400">
            Review generated test scenarios and track execution progress.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2 text-sm text-slate-300 transition hover:bg-white/5 disabled:opacity-50"
        >
          <RefreshCw
            size={15}
            className={refreshing ? "animate-spin" : ""}
          />

          Refresh
        </button>

      </div>

      {/* STATISTICS */}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">

        <SummaryCard
          label="Total test cases"
          value={stats.total}
          icon={ClipboardCheck}
          color="text-violet-400"
        />

        <SummaryCard
          label="Approved"
          value={stats.approved}
          icon={CheckCircle2}
          color="text-emerald-400"
        />

        <SummaryCard
          label="Passed"
          value={stats.passed}
          icon={CheckCircle2}
          color="text-emerald-400"
        />

        <SummaryCard
          label="Failed"
          value={stats.failed}
          icon={XCircle}
          color="text-red-400"
        />

      </div>

      {/* EXECUTION PROGRESS */}

      <div className="rounded-2xl border border-white/10 bg-[#151D33] p-5">

        <div className="flex flex-wrap justify-between gap-3">

          <div>
            <h3 className="font-semibold text-white">
              Execution progress
            </h3>

            <p className="mt-1 text-xs text-slate-400">
              {stats.passed + stats.failed} of {stats.total} test cases have a final execution result.
            </p>
          </div>

          <p className="text-xl font-bold text-cyan-400">
            {completionRate}%
          </p>

        </div>

        <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">

          <div
            className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400 transition-all"
            style={{ width: `${completionRate}%` }}
          />

        </div>

        <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-400">

          <span>Passed: {stats.passed}</span>

          <span>Failed: {stats.failed}</span>

          <span>Blocked: {stats.blocked}</span>

          <span>Not run: {stats.notRun}</span>

        </div>

      </div>

      {/* FILTER */}

      <div className="flex flex-wrap gap-2">

        {[
          ["all", "All"],
          ["generated", "Generated"],
          ["approved", "Approved"],
          ["rejected", "Rejected"],
          ["passed", "Passed"],
          ["failed", "Failed"],
          ["blocked", "Blocked"],
          ["not_run", "Not Run"]
        ].map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => setFilter(value)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
              filter === value
                ? "bg-violet-500 text-white"
                : "border border-white/10 bg-[#101629] text-slate-400 hover:bg-white/5"
            }`}
          >
            {label}
          </button>
        ))}

      </div>

      {/* TEST CASE LIST */}

      <div className="space-y-5">

        {filteredCases.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#101629] p-8 text-center text-sm text-slate-400">
            No test cases found for this filter.
          </div>
        ) : (
          filteredCases.map((item) => (
            <div
              key={`${item.requirementCode}-${item.testCase.testCaseCode}`}
              className="space-y-3"
            >

              <div className="flex items-center gap-2">

                <span className="rounded-lg bg-violet-500/10 px-2 py-1 text-xs font-bold text-violet-300">
                  {item.requirementCode}
                </span>

                <span className="text-sm font-medium text-slate-300">
                  {item.requirementTitle}
                </span>

              </div>

              <TestCaseCard
                analysisId={analysis._id}
                requirementCode={item.requirementCode}
                testCase={item.testCase}
                onUpdated={handleRefresh}
              />

            </div>
          ))
        )}

      </div>

    </section>
  );
}
