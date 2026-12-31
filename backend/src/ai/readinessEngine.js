const clamp = (value) => Math.max(0, Math.min(100, value));

const getText = (value) => {
  if (typeof value === "string") return value;
  return "";
};

export const calculateReadiness = (analysis) => {
  const requirements = analysis.extractedRequirements || [];
  const missing = analysis.missingInformation || [];
  const conflicts = analysis.detectedConflicts || [];

  // 1. Completeness – 30%
  const totalItems = requirements.length + missing.length;

  const completeness =
    totalItems === 0
      ? 0
      : clamp((requirements.length / totalItems) * 100);

  // 2. Clarity – 25%
  const vagueWords = [
    "fast",
    "easy",
    "simple",
    "user-friendly",
    "etc",
    "soon",
    "better",
    "good"
  ];

  const clearRequirements = requirements.filter((item) => {
    const text = `${getText(item.title)} ${getText(item.description)}`
      .toLowerCase();

    return (
      text.length >= 25 &&
      !vagueWords.some((word) => text.includes(word))
    );
  });

  const clarity =
    requirements.length === 0
      ? 0
      : (clearRequirements.length / requirements.length) * 100;

  // 3. Evidence coverage – 20%
  const evidenceCount = requirements.filter(
    (item) => getText(item.evidence?.quote).trim().length > 0
  ).length;

  const evidenceCoverage =
    requirements.length === 0
      ? 0
      : (evidenceCount / requirements.length) * 100;

  // 4. Conflict resolution – 15%
  const unresolvedConflicts = conflicts.filter((conflict) => {
    const status = getText(conflict.status).toLowerCase();

    return !["resolved", "closed"].includes(status);
  });

  const conflictResolution =
    conflicts.length === 0
      ? 100
      : ((conflicts.length - unresolvedConflicts.length) /
          conflicts.length) *
        100;

  // 5. Scope definition – 10%
  const categories = requirements.map((item) =>
    getText(item.category).toLowerCase()
  );

  const scopeSignals = [
    categories.some((c) => c.includes("functional")),
    categories.some((c) => c.includes("business")),
    categories.some(
      (c) => c.includes("technical") || c.includes("non-functional")
    ),
    getText(analysis.originalInput).length >= 200
  ];

  const scopeDefinition =
    (scopeSignals.filter(Boolean).length / scopeSignals.length) * 100;

  // Weighted overall score
  const score = Math.round(
    completeness * 0.3 +
      clarity * 0.25 +
      evidenceCoverage * 0.2 +
      conflictResolution * 0.15 +
      scopeDefinition * 0.1
  );

  let level = "Early Discovery";

  if (score >= 80) {
    level = "Development Ready";
  } else if (score >= 60) {
    level = "Nearly Ready";
  } else if (score >= 40) {
    level = "Needs Clarification";
  }

  return {
    score,
    level,
    dimensions: [
      {
        key: "completeness",
        label: "Completeness",
        score: Math.round(completeness),
        weight: 30
      },
      {
        key: "clarity",
        label: "Clarity",
        score: Math.round(clarity),
        weight: 25
      },
      {
        key: "evidenceCoverage",
        label: "Evidence Coverage",
        score: Math.round(evidenceCoverage),
        weight: 20
      },
      {
        key: "conflictResolution",
        label: "Conflict Resolution",
        score: Math.round(conflictResolution),
        weight: 15
      },
      {
        key: "scopeDefinition",
        label: "Scope Definition",
        score: Math.round(scopeDefinition),
        weight: 10
      }
    ],
    calculatedAt: new Date()
  };
};