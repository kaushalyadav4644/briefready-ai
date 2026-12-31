
import { getRequirementEvidence } from "./evidenceUtils.js";

// ==========================================
// HELPER FUNCTIONS
// ==========================================

const getCount = (items = []) =>
  Array.isArray(items) ? items.length : 0;

const getStatusCount = (
  items = [],
  statusField,
  status
) => {
  if (!Array.isArray(items)) return 0;

  return items.filter(
    (item) => item[statusField] === status
  ).length;
};

// ==========================================
// GENERATE PROJECT BRIEF
// ==========================================

export const generateProjectBrief = (
  analysis,
  project
) => {
  if (!analysis || !project) {
    throw new Error(
      "Analysis and project information are required."
    );
  }

  const requirements =
    analysis.extractedRequirements || [];

  const missing =
    analysis.missingInformation || [];

  const conflicts =
    analysis.detectedConflicts || [];

  const risks =
    analysis.riskAssessments || [];

  const scopeItems =
    analysis.scopeItems || [];

  const readiness =
    analysis.readiness || {};

  // ==========================================
  // REQUIREMENT CLASSIFICATION
  // ==========================================

  const functionalRequirements =
    requirements.filter(
      (item) => item.category === "functional"
    );

  const nonFunctionalRequirements =
    requirements.filter(
      (item) =>
        item.category === "non-functional" ||
        item.category === "technical"
    );

  // ==========================================
  // CONFLICT AND RISK COUNTS
  // ==========================================

  const unresolvedConflicts =
    conflicts.filter(
      (item) =>
        !["resolved", "closed"].includes(item.status)
    );

  const openRisks =
    risks.filter(
      (item) => item.status !== "resolved"
    );

  // ==========================================
  // SCOPE SUMMARY
  // ==========================================

  const inScope = getStatusCount(
    scopeItems,
    "scopeStatus",
    "in_scope"
  );

  const outOfScope = getStatusCount(
    scopeItems,
    "scopeStatus",
    "out_of_scope"
  );

  const needsReview = getStatusCount(
    scopeItems,
    "scopeStatus",
    "needs_review"
  );

  // ==========================================
  // RECOMMENDATIONS
  // ==========================================

  const recommendations = [];

  if (missing.length > 0) {
    recommendations.push(
      "Resolve missing information and obtain clear client answers."
    );
  }

  if (unresolvedConflicts.length > 0) {
    recommendations.push(
      "Review and resolve conflicting requirements before development."
    );
  }

  if (openRisks.length > 0) {
    recommendations.push(
      "Review open project risks and assign mitigation actions."
    );
  }

  if (needsReview > 0) {
    recommendations.push(
      "Manually review scope items that still need a decision."
    );
  }

  if (recommendations.length === 0) {
    recommendations.push(
      "Review the final requirements with stakeholders before development."
    );
  }

  // ==========================================
  // FINAL PROJECT BRIEF
  // ==========================================

  return {
    generatedAt: new Date(),

    project: {
      id: project._id,
      title: project.title,
      description: project.description || "",
      clientName: project.clientName || "",
      status: project.status,
      priority: project.priority
    },

    overview: {
      totalRequirements: getCount(requirements),
      functionalRequirements:
        functionalRequirements.length,
      nonFunctionalRequirements:
        nonFunctionalRequirements.length,
      missingInformation: missing.length,
      unresolvedConflicts:
        unresolvedConflicts.length,
      openRisks: openRisks.length
    },

    // Original requirement evidence is now included.
    requirements: requirements.map((item) => ({
      requirementCode: item.requirementCode,
      title: item.title,
      description: item.description,
      category: item.category,
      priority: item.priority,

      evidenceQuote:
        getRequirementEvidence(item),

      evidenceType:
        item.evidence?.type || "none"
    })),

    missingInformation: missing,

    conflicts,

    risks,

    scopeSummary: {
      total: scopeItems.length,
      inScope,
      outOfScope,
      needsReview
    },

    readiness: {
      score: readiness.score ?? 0,
      level: readiness.level || "Not calculated",
      dimensions: readiness.dimensions || []
    },

    recommendations
  };
};
