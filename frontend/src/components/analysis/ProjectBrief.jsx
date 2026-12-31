
import { useEffect, useState } from "react";
import {
  FileText,
  RefreshCw,
  LoaderCircle,
  AlertTriangle,
  CheckCircle2,
  Target,
  ShieldAlert,
  GitBranch,
  ClipboardList,
  Sparkles,
  Gauge,
  Download
} from "lucide-react";

import { getProjectBrief } from "../../services/projectBriefService";

const StatCard = ({ label, value, icon: Icon, color }) => (
  <div className="rounded-xl border border-slate-700/70 bg-[#151D33] p-4">
    <div className="flex items-center justify-between">
      <p className="text-sm text-slate-400">{label}</p>
      <Icon className={`h-5 w-5 ${color}`} />
    </div>

    <p className="mt-3 text-2xl font-bold text-white">
      {value}
    </p>
  </div>
);

const Section = ({ title, icon: Icon, children }) => (
  <section className="rounded-2xl border border-slate-700/70 bg-[#101629] p-5">
    <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-white">
      <Icon className="h-5 w-5 text-violet-400" />
      {title}
    </h3>

    {children}
  </section>
);

export default function ProjectBrief({ analysisId }) {
  const [brief, setBrief] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadBrief = async () => {
    if (!analysisId) {
      setError("Analysis ID is missing.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await getProjectBrief(analysisId);

      if (!response?.success || !response.brief) {
        throw new Error("Unable to generate project brief.");
      }

      setBrief(response.brief);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Failed to load project brief."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBrief();
  }, [analysisId]);

  const downloadBrief = () => {
    if (!brief) return;

    const content = [
      "BRIEFREADY AI - PROJECT BRIEF",
      "",
      `Project: ${brief.project?.title || "Untitled"}`,
      `Client: ${brief.project?.clientName || "Not specified"}`,
      `Status: ${brief.project?.status || "Not specified"}`,
      `Priority: ${brief.project?.priority || "Not specified"}`,
      "",
      "PROJECT OVERVIEW",
      `Total requirements: ${brief.overview?.totalRequirements || 0}`,
      `Functional requirements: ${brief.overview?.functionalRequirements || 0}`,
      `Non-functional requirements: ${brief.overview?.nonFunctionalRequirements || 0}`,
      `Missing information: ${brief.overview?.missingInformation || 0}`,
      `Unresolved conflicts: ${brief.overview?.unresolvedConflicts || 0}`,
      `Open risks: ${brief.overview?.openRisks || 0}`,
      "",
      "READINESS",
      `Score: ${brief.readiness?.score || 0}/100`,
      `Level: ${brief.readiness?.level || "Not calculated"}`,
      "",
      "REQUIREMENTS",
      ...(brief.requirements || []).flatMap((item) => [
        `${item.requirementCode || ""} - ${item.title || "Untitled"}`,
        `Category: ${item.category || "Not specified"}`,
        `Priority: ${item.priority || "Not specified"}`,
        `Description: ${item.description || ""}`,
        `Evidence: ${item.evidenceQuote || "Not available"}`,
        ""
      ]),
      "SCOPE SUMMARY",
      `In scope: ${brief.scopeSummary?.inScope || 0}`,
      `Out of scope: ${brief.scopeSummary?.outOfScope || 0}`,
      `Needs review: ${brief.scopeSummary?.needsReview || 0}`,
      "",
      "RECOMMENDED NEXT STEPS",
      ...(brief.recommendations || []).map(
        (item, index) => `${index + 1}. ${item}`
      )
    ];

    const blob = new Blob(
      [content.join("\n")],
      { type: "text/plain;charset=utf-8" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "BriefReady-Project-Brief.txt";
    link.click();

    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="mt-8 flex min-h-60 items-center justify-center rounded-2xl border border-slate-700 bg-[#101629]">
        <div className="text-center">
          <LoaderCircle className="mx-auto h-8 w-8 animate-spin text-violet-400" />
          <p className="mt-3 text-sm text-slate-400">
            Generating your project brief...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mt-8 rounded-2xl border border-red-500/30 bg-red-500/10 p-6">
        <div className="flex items-center gap-3 text-red-300">
          <AlertTriangle className="h-6 w-6" />
          <p className="font-semibold">Project brief unavailable</p>
        </div>

        <p className="mt-2 text-sm text-slate-300">
          {error}
        </p>

        <button
          onClick={loadBrief}
          className="mt-4 flex items-center gap-2 rounded-lg bg-red-500/20 px-4 py-2 text-sm text-red-200 hover:bg-red-500/30"
        >
          <RefreshCw className="h-4 w-4" />
          Try again
        </button>
      </div>
    );
  }

  if (!brief) return null;

  return (
    <div className="mt-8 space-y-6">

      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-500/10 via-[#101629] to-cyan-500/10 p-6 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-violet-300">
            <Sparkles className="h-4 w-4" />
            BRIEFREADY AI GENERATED REPORT
          </div>

          <h2 className="text-2xl font-bold text-white">
            Project Brief
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            {brief.project?.title}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={loadBrief}
            className="flex items-center gap-2 rounded-lg border border-slate-600 px-4 py-2 text-sm text-slate-200 hover:bg-slate-800"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>

          <button
            onClick={downloadBrief}
            className="flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-500"
          >
            <Download className="h-4 w-4" />
            Export Brief
          </button>
        </div>
      </div>

      {/* PROJECT DETAILS */}
      <Section title="Project information" icon={FileText}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-xs text-slate-500">Project name</p>
            <p className="mt-1 font-medium text-white">
              {brief.project?.title || "Not specified"}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">Client</p>
            <p className="mt-1 font-medium text-white">
              {brief.project?.clientName || "Not specified"}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">Status</p>
            <p className="mt-1 font-medium text-white">
              {brief.project?.status || "Not specified"}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">Priority</p>
            <p className="mt-1 font-medium text-white">
              {brief.project?.priority || "Not specified"}
            </p>
          </div>
        </div>

        <p className="mt-5 border-t border-slate-700 pt-4 text-sm leading-7 text-slate-300">
          {brief.project?.description || "No project description provided."}
        </p>
      </Section>

      {/* OVERVIEW */}
      <Section title="Analysis summary" icon={ClipboardList}>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <StatCard
            label="Requirements"
            value={brief.overview?.totalRequirements || 0}
            icon={FileText}
            color="text-violet-400"
          />

          <StatCard
            label="Functional"
            value={brief.overview?.functionalRequirements || 0}
            icon={CheckCircle2}
            color="text-green-400"
          />

          <StatCard
            label="Missing information"
            value={brief.overview?.missingInformation || 0}
            icon={AlertTriangle}
            color="text-amber-400"
          />

          <StatCard
            label="Unresolved conflicts"
            value={brief.overview?.unresolvedConflicts || 0}
            icon={GitBranch}
            color="text-orange-400"
          />

          <StatCard
            label="Open risks"
            value={brief.overview?.openRisks || 0}
            icon={ShieldAlert}
            color="text-red-400"
          />

          <StatCard
            label="Non-functional"
            value={brief.overview?.nonFunctionalRequirements || 0}
            icon={Target}
            color="text-cyan-400"
          />
        </div>
      </Section>

      {/* READINESS */}
      <Section title="Project readiness" icon={Gauge}>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-5xl font-bold text-white">
              {brief.readiness?.score || 0}
              <span className="text-xl text-slate-500">/100</span>
            </p>

            <p className="mt-2 text-sm text-violet-300">
              {brief.readiness?.level || "Not calculated"}
            </p>
          </div>

          <div className="flex-1">
            <div className="h-3 overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400"
                style={{
                  width: `${Math.max(
                    0,
                    Math.min(100, Number(brief.readiness?.score) || 0)
                  )}%`
                }}
              />
            </div>

            <p className="mt-2 text-xs text-slate-500">
              Based on completeness, clarity, evidence, conflict resolution and scope.
            </p>
          </div>
        </div>
      </Section>

      {/* REQUIREMENTS */}
      <Section title="Extracted requirements" icon={CheckCircle2}>
        <div className="space-y-3">
          {(brief.requirements || []).length === 0 && (
            <p className="text-sm text-slate-400">
              No requirements found.
            </p>
          )}

          {(brief.requirements || []).map((item, index) => (
            <div
              key={item.requirementCode || index}
              className="rounded-xl border border-slate-700 bg-[#151D33] p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="font-semibold text-white">
                  {item.requirementCode} — {item.title}
                </h4>

                <span className="rounded-full bg-violet-500/10 px-3 py-1 text-xs text-violet-300">
                  {item.priority || "Normal"}
                </span>
              </div>

              <p className="mt-2 text-sm leading-6 text-slate-400">
                {item.description || "No description available."}
              </p>

              {item.evidenceQuote && (
                <p className="mt-3 border-l-2 border-cyan-400 pl-3 text-xs italic text-cyan-200">
                  Evidence: "{item.evidenceQuote}"
                </p>
              )}
            </div>
          ))}
        </div>
      </Section>

      {/* SCOPE SUMMARY */}
      <Section title="Scope summary" icon={Target}>
        <div className="grid gap-3 sm:grid-cols-3">
          <StatCard
            label="In scope"
            value={brief.scopeSummary?.inScope || 0}
            icon={CheckCircle2}
            color="text-green-400"
          />

          <StatCard
            label="Out of scope"
            value={brief.scopeSummary?.outOfScope || 0}
            icon={ShieldAlert}
            color="text-red-400"
          />

          <StatCard
            label="Needs review"
            value={brief.scopeSummary?.needsReview || 0}
            icon={AlertTriangle}
            color="text-amber-400"
          />
        </div>
      </Section>

      {/* RECOMMENDATIONS */}
      <Section title="Recommended next steps" icon={Sparkles}>
        <div className="space-y-3">
          {(brief.recommendations || []).map((item, index) => (
            <div
              key={index}
              className="flex gap-3 rounded-xl bg-[#151D33] p-4"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-violet-500/20 text-sm font-bold text-violet-300">
                {index + 1}
              </span>

              <p className="text-sm leading-6 text-slate-300">
                {item}
              </p>
            </div>
          ))}
        </div>
      </Section>

      <p className="text-center text-xs text-slate-500">
        Generated from the current BriefReady AI analysis. Review findings with stakeholders before making project decisions.
      </p>
    </div>
  );
}
