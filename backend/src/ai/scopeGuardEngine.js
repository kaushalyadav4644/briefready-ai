
import { getRequirementEvidence } from "./evidenceUtils.js";

// ==========================================
// STOP WORDS
// ==========================================

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "from", "that", "this",
  "shall", "should", "must", "will", "can", "could",
  "would", "user", "users", "system", "application",
  "project", "feature", "function", "allow", "allows",
  "enable", "enables", "provide", "provides", "support",
  "supports", "using", "into", "when", "where", "which",
  "their", "they", "them", "have", "has", "been", "being",
  "are", "was", "were", "is", "a", "an", "of", "to",
  "in", "on", "at", "by", "as", "or", "it", "its"
]);

// ==========================================
// TOKENIZE TEXT
// ==========================================

const tokenize = (value = "") => {
  return String(value)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(
      (word) =>
        word.length > 2 && !STOP_WORDS.has(word)
    );
};

// ==========================================
// CALCULATE KEYWORD SIMILARITY
// ==========================================

const calculateSimilarity = (
  requirementText,
  scopeText
) => {
  const requirementWords = new Set(
    tokenize(requirementText)
  );

  const scopeWords = new Set(
    tokenize(scopeText)
  );

  if (!requirementWords.size || !scopeWords.size) {
    return 0;
  }

  let matchingWords = 0;

  for (const word of requirementWords) {
    if (scopeWords.has(word)) {
      matchingWords++;
    }
  }

  return matchingWords / requirementWords.size;
};

// ==========================================
// GENERATE SCOPE CODE
// ==========================================

const createScopeCode = (index) =>
  `SCOPE-${String(index + 1).padStart(3, "0")}`;

// ==========================================
// ANALYZE PROJECT SCOPE
// ==========================================

export const analyzeProjectScope = (
  project,
  requirements = []
) => {
  if (!project) {
    throw new Error("Project information is required.");
  }

  if (!Array.isArray(requirements)) {
    throw new Error("Requirements must be an array.");
  }

  const projectScope = [
    project.title || "",
    project.description || ""
  ].join(" ").trim();

  const hasDefinedScope =
    String(project.description || "").trim().length >= 30;

  return requirements.map((requirement, index) => {
    const title =
      requirement.title || "Untitled requirement";

    const description =
      requirement.description || "";

    const requirementText =
      `${title} ${description}`.trim();

    // FIX: Read evidence from the actual nested schema.
    const sourceEvidence =
      getRequirementEvidence(requirement);

    const similarity = calculateSimilarity(
      requirementText,
      projectScope
    );

    let scopeStatus = "needs_review";
    let reason = "";
    let confidence = 0.5;

    if (!hasDefinedScope) {
      reason =
        "The project does not contain enough scope information to make a reliable scope decision.";

      confidence = 0.3;
    } else if (similarity >= 0.35) {
      scopeStatus = "in_scope";

      reason =
        "The requirement shares relevant keywords with the project's defined description.";

      confidence = Math.min(
        0.95,
        0.65 + similarity * 0.3
      );
    } else {
      scopeStatus = "needs_review";

      reason =
        "The requirement has limited keyword overlap with the project description. Manual review is needed to determine whether it belongs to the agreed scope.";

      confidence = Math.max(
        0.3,
        Math.min(0.7, 0.7 - similarity)
      );
    }

    return {
      scopeCode: createScopeCode(index),

      requirementCode:
        requirement.requirementCode || "",

      title,
      description,

      // Original evidence is now correctly preserved.
      sourceEvidence,

      reason,
      scopeStatus,

      confidence: Number(
        confidence.toFixed(2)
      ),

      reviewNote: "",
      reviewedBy: null,
      reviewedAt: null
    };
  });
};
