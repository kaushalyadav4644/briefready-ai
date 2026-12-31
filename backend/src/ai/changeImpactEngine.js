
const STOP_WORDS = new Set([
  "the", "and", "for", "with", "from", "that", "this",
  "will", "shall", "must", "should", "can", "could",
  "would", "into", "onto", "their", "they", "them",
  "user", "users", "system", "using", "used", "when",
  "where", "what", "which", "who", "how", "are",
  "is", "was", "were", "be", "been", "being", "has",
  "have", "had", "a", "an", "to", "of", "in", "on",
  "at", "by", "as", "or", "if", "it", "its"
]);

// ==========================================
// TEXT UTILITIES
// ==========================================

const tokenize = (text = "") => {
  return new Set(
    String(text)
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter(
        (word) => word.length > 2 && !STOP_WORDS.has(word)
      )
  );
};

const calculateSimilarity = (textA = "", textB = "") => {
  const wordsA = tokenize(textA);
  const wordsB = tokenize(textB);

  if (!wordsA.size || !wordsB.size) return 0;

  let common = 0;

  for (const word of wordsA) {
    if (wordsB.has(word)) common++;
  }

  return common / new Set([...wordsA, ...wordsB]).size;
};

const getRequirementText = (requirement = {}) => {
  const criteria = (requirement.acceptanceCriteria || [])
    .map((item) => item.description || "")
    .join(" ");

  const tests = (requirement.testCases || [])
    .map((item) => `${item.title || ""} ${item.description || ""}`)
    .join(" ");

  return [
    requirement.title,
    requirement.description,
    criteria,
    tests
  ]
    .filter(Boolean)
    .join(" ");
};

const getChangeKeywords = (oldText, newText) => {
  const oldWords = tokenize(oldText);
  const newWords = tokenize(newText);

  return {
    added: [...newWords].filter((word) => !oldWords.has(word)),
    removed: [...oldWords].filter((word) => !newWords.has(word))
  };
};

// ==========================================
// IMPACT LEVEL
// ==========================================

const getImpactLevel = (score) => {
  if (score >= 70) return "critical";
  if (score >= 45) return "high";
  if (score >= 20) return "medium";
  return "low";
};

// ==========================================
// CHANGE IMPACT ANALYSIS
// ==========================================

export const analyzeRequirementChange = ({
  analysis,
  requirementCode,
  updatedDescription
}) => {
  if (!analysis) {
    throw new Error("Analysis is required.");
  }

  if (!requirementCode || typeof requirementCode !== "string") {
    throw new Error("A valid requirement code is required.");
  }

  if (
    typeof updatedDescription !== "string" ||
    !updatedDescription.trim()
  ) {
    throw new Error("Updated requirement description is required.");
  }

  const requirements = analysis.extractedRequirements || [];
  const risks = analysis.riskAssessments || [];
  const scopeItems = analysis.scopeItems || [];

  const changedRequirement = requirements.find(
    (item) => item.requirementCode === requirementCode
  );

  if (!changedRequirement) {
    throw new Error("Requirement not found.");
  }

  const oldText = getRequirementText(changedRequirement);
  const newText = updatedDescription.trim();

  const similarity = calculateSimilarity(oldText, newText);

  const changeKeywords = getChangeKeywords(oldText, newText);

  const changeMagnitude = Math.round((1 - similarity) * 100);

  // ==========================================
  // FIND RELATED REQUIREMENTS
  // ==========================================

  const impactedRequirements = requirements
    .filter(
      (item) =>
        item.requirementCode !== requirementCode
    )
    .map((item) => {
      const relatedText = getRequirementText(item);

      const relevance = calculateSimilarity(
        newText,
        relatedText
      );

      return {
        requirementCode: item.requirementCode,
        title: item.title,
        category: item.category || "Uncategorized",
        relevance: Math.round(relevance * 100),
        reason:
          relevance >= 0.35
            ? "Strong keyword relationship with the updated requirement."
            : "Possible relationship requiring manual review."
      };
    })
    .filter((item) => item.relevance >= 15)
    .sort((a, b) => b.relevance - a.relevance);

  // ==========================================
  // IDENTIFY AFFECTED ACCEPTANCE CRITERIA
  // ==========================================

  const impactedCriteria = (
    changedRequirement.acceptanceCriteria || []
  ).map((item) => ({
    criterionCode: item.criterionCode || "",
    description: item.description || "",
    status: item.status || "generated",
    action: "Review against the updated requirement."
  }));

  // ==========================================
  // IDENTIFY AFFECTED TEST CASES
  // ==========================================

  const impactedTestCases = (
    changedRequirement.testCases || []
  ).map((item) => ({
    testCaseCode: item.testCaseCode || "",
    title: item.title || "",
    executionStatus: item.executionStatus || "not_run",
    action: "Review and update this test case if necessary."
  }));

  // ==========================================
  // IDENTIFY RELATED RISKS
  // ==========================================

  const impactedRisks = risks
    .map((risk) => {
      const riskText = [
        risk.title,
        risk.explanation,
        risk.mitigation,
        risk.sourceEvidence
      ]
        .filter(Boolean)
        .join(" ");

      const relevance = calculateSimilarity(
        newText,
        riskText
      );

      return {
        riskCode: risk.riskCode,
        title: risk.title || "Untitled risk",
        severity: risk.severity || "unknown",
        relevance: Math.round(relevance * 100),
        action: "Review whether this risk needs reassessment."
      };
    })
    .filter((risk) => risk.relevance >= 15)
    .sort((a, b) => b.relevance - a.relevance);

  // ==========================================
  // IDENTIFY RELATED SCOPE ITEMS
  // ==========================================

  const impactedScopeItems = scopeItems
    .map((item) => {
      const scopeText = [
        item.title,
        item.description,
        item.reason,
        item.evidence
      ]
        .filter(Boolean)
        .join(" ");

      const relevance = calculateSimilarity(
        newText,
        scopeText
      );

      return {
        scopeCode: item.scopeCode,
        scopeStatus: item.scopeStatus || "needs_review",
        relevance: Math.round(relevance * 100),
        action: "Review scope classification after this change."
      };
    })
    .filter((item) => item.relevance >= 15)
    .sort((a, b) => b.relevance - a.relevance);

  // ==========================================
  // CALCULATE IMPACT SCORE
  // ==========================================

  const impactScore = Math.min(
    100,
    Math.round(
      changeMagnitude * 0.4 +
      Math.min(impactedRequirements.length * 10, 20) +
      Math.min(impactedCriteria.length * 5, 15) +
      Math.min(impactedTestCases.length * 5, 15) +
      Math.min(impactedRisks.length * 5, 5) +
      Math.min(impactedScopeItems.length * 5, 5)
    )
  );

  const impactLevel = getImpactLevel(impactScore);

  // ==========================================
  // RECOMMENDATIONS
  // ==========================================

  const recommendations = [];

  if (impactedRequirements.length > 0) {
    recommendations.push(
      "Review related requirements for dependency changes."
    );
  }

  if (impactedCriteria.length > 0) {
    recommendations.push(
      "Review existing acceptance criteria against the new requirement."
    );
  }

  if (impactedTestCases.length > 0) {
    recommendations.push(
      "Review existing test cases and regenerate scenarios where needed."
    );
  }

  if (impactedRisks.length > 0) {
    recommendations.push(
      "Reassess related project risks and mitigation plans."
    );
  }

  if (impactedScopeItems.length > 0) {
    recommendations.push(
      "Review affected scope classifications."
    );
  }

  if (!recommendations.length) {
    recommendations.push(
      "No strong dependencies were detected. Request stakeholder review before approving the change."
    );
  }

  // ==========================================
  // FINAL RESULT
  // ==========================================

  return {
    requirementCode,
    requirementTitle: changedRequirement.title,

    changeSummary: {
      oldDescription:
        changedRequirement.description || "",
      newDescription,
      changeMagnitude,
      addedKeywords: changeKeywords.added,
      removedKeywords: changeKeywords.removed
    },

    impact: {
      score: impactScore,
      level: impactLevel
    },

    affectedItems: {
      requirements: impactedRequirements,
      acceptanceCriteria: impactedCriteria,
      testCases: impactedTestCases,
      risks: impactedRisks,
      scopeItems: impactedScopeItems
    },

    impactCounts: {
      requirements: impactedRequirements.length,
      acceptanceCriteria: impactedCriteria.length,
      testCases: impactedTestCases.length,
      risks: impactedRisks.length,
      scopeItems: impactedScopeItems.length
    },

    recommendations,

    requiresHumanReview: true,

    generatedAt: new Date()
  };
};
