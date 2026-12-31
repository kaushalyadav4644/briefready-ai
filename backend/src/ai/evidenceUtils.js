
/**
 * Extract original evidence from a requirement.
 *
 * Supports the current MongoDB schema and legacy
 * evidence field names.
 */

export const getRequirementEvidence = (requirement = {}) => {
  const possibleEvidence = [
    requirement.evidence?.quote,
    requirement.evidenceQuote,
    requirement.sourceEvidence,
    requirement.evidence
  ];

  for (const evidence of possibleEvidence) {
    if (typeof evidence === "string" && evidence.trim()) {
      return evidence.trim();
    }
  }

  return "";
};

/**
 * Extract evidence classification.
 */

export const getEvidenceType = (requirement = {}) => {
  const type =
    requirement.evidence?.type ||
    requirement.evidenceType ||
    "none";

  const allowedTypes = [
    "direct",
    "partial",
    "inferred",
    "none"
  ];

  return allowedTypes.includes(type) ? type : "none";
};
