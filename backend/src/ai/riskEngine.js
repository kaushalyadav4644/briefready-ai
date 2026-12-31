
// ==========================================
// BRIEFREADY AI - ADVANCED RISK ENGINE
// ==========================================

// ------------------------------------------
// NORMALIZE INPUT
// ------------------------------------------

const normalizeText = (text) => {
  return String(text || "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
};

// ------------------------------------------
// CHECK KEYWORDS
// ------------------------------------------

const containsKeyword = (text, keywords) => {
  return keywords.some((keyword) => {
    return text.includes(keyword);
  });
};

// ------------------------------------------
// SPLIT INTO SENTENCES
// ------------------------------------------

const splitSentences = (text) => {
  return String(text || "")
    .split(/[.!?\n]+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean);
};

// ------------------------------------------
// UNCERTAINTY PATTERNS
// ------------------------------------------

const uncertaintyPatterns = [
  "not decided",
  "not selected",
  "not confirmed",
  "not defined",
  "not specified",
  "not finalized",
  "not available",
  "not sure",
  "unknown",
  "undecided",
  "pending",
  "to be decided",
  "to be confirmed",
  "yet to decide",
  "yet to be decided",
  "might",
  "maybe",
  "possibly",
  "probably",
  "unclear",
  "need to decide",
  "need to confirm",
  "need to define",
  "need to select",
  "will decide later"
];

// ------------------------------------------
// CONFIRMED CONTROL PATTERNS
// ------------------------------------------

const confirmedControlPatterns = [
  "is confirmed",
  "has been confirmed",
  "is implemented",
  "has been implemented",
  "is configured",
  "has been configured",
  "is finalized",
  "has been finalized",
  "is selected",
  "has been selected",
  "is defined",
  "has been defined",
  "is available",
  "has been tested",
  "is tested",
  "is secured",
  "is protected"
];

// ------------------------------------------
// RISK DETECTION RULES
// ------------------------------------------

const riskRules = [
  {
    riskCode: "RISK_SECURITY",
    title: "Security requirements may be insufficient",
    category: "security",

    keywords: [
      "security",
      "authentication",
      "authorization",
      "password",
      "login",
      "user account",
      "access control",
      "encryption",
      "data protection"
    ],

    likelihood: 4,
    impact: 5,

    description:
      "Security requirements may be incomplete. This can expose the application and user information to unauthorized access.",

    mitigation:
      "Define authentication, authorization, password policies, encryption, access control and security testing."
  },

  {
    riskCode: "RISK_PERFORMANCE",
    title: "Performance requirements are unclear",
    category: "performance",

    keywords: [
      "performance",
      "response time",
      "loading time",
      "slow",
      "scalability",
      "concurrent users",
      "high traffic",
      "latency"
    ],

    likelihood: 4,
    impact: 4,

    description:
      "Performance expectations may not be sufficiently defined. This can lead to slow responses and poor user experience.",

    mitigation:
      "Define response-time targets, expected concurrent users, load-testing requirements and scalability expectations."
  },

  {
    riskCode: "RISK_PAYMENT",
    title: "Payment integration requirements are unclear",
    category: "integration",

    keywords: [
      "payment",
      "payment gateway",
      "razorpay",
      "stripe",
      "paypal",
      "transaction",
      "refund",
      "checkout",
      "billing"
    ],

    likelihood: 4,
    impact: 5,

    description:
      "Payment processing details are not sufficiently specified. This can cause integration delays and transaction-handling problems.",

    mitigation:
      "Confirm the payment provider, payment methods, transaction flow, refund policy and failure-handling process."
  },

  {
    riskCode: "RISK_DELIVERY",
    title: "Project delivery expectations are unclear",
    category: "delivery",

    keywords: [
      "deadline",
      "delivery date",
      "timeline",
      "schedule",
      "milestone",
      "release",
      "launch",
      "completion date"
    ],

    likelihood: 4,
    impact: 4,

    description:
      "Delivery expectations may not be sufficiently defined. This can create scheduling conflicts and project delays.",

    mitigation:
      "Confirm project deadlines, milestones, delivery responsibilities and release expectations."
  },

  {
    riskCode: "RISK_SCOPE",
    title: "Project scope may be incomplete",
    category: "scope",

    keywords: [
      "scope",
      "feature",
      "functionality",
      "requirement",
      "module",
      "additional feature",
      "out of scope",
      "future enhancement"
    ],

    likelihood: 4,
    impact: 4,

    description:
      "The project scope may contain unclear or incomplete requirements. This can cause scope changes and development rework.",

    mitigation:
      "Document included features, excluded features, assumptions, dependencies and change approval procedures."
  },

  {
    riskCode: "RISK_INTEGRATION",
    title: "Third-party integration requirements are unclear",
    category: "integration",

    keywords: [
      "third party",
      "api integration",
      "external api",
      "integration",
      "webhook",
      "external service",
      "software integration"
    ],

    likelihood: 4,
    impact: 4,

    description:
      "External integration details may be incomplete. This can cause compatibility issues and implementation delays.",

    mitigation:
      "Identify external systems, API documentation, authentication methods, data formats and integration responsibilities."
  },

  {
    riskCode: "RISK_DATA",
    title: "Data management requirements are unclear",
    category: "data",

    keywords: [
      "database",
      "data storage",
      "data backup",
      "data recovery",
      "data migration",
      "data retention",
      "personal data",
      "user data"
    ],

    likelihood: 4,
    impact: 5,

    description:
      "Data storage, protection or recovery requirements may be incomplete. This can lead to data loss or data-handling problems.",

    mitigation:
      "Define database requirements, backup frequency, recovery procedures, retention policies and data access permissions."
  },

  {
    riskCode: "RISK_TESTING",
    title: "Testing requirements are insufficient",
    category: "operational",

    keywords: [
      "testing",
      "test cases",
      "quality assurance",
      "qa",
      "unit testing",
      "integration testing",
      "acceptance testing",
      "bug testing"
    ],

    likelihood: 3,
    impact: 4,

    description:
      "Testing expectations may not be sufficiently defined. This can allow defects to reach production.",

    mitigation:
      "Define unit, integration, system and acceptance testing requirements with measurable success criteria."
  }
];

// ------------------------------------------
// DETECT UNCERTAINTY
// ------------------------------------------

const hasUncertainty = (sentence) => {
  return containsKeyword(sentence, uncertaintyPatterns);
};

// ------------------------------------------
// DETECT CONFIRMED CONTROLS
// ------------------------------------------

const hasConfirmedControl = (sentence) => {
  return containsKeyword(sentence, confirmedControlPatterns);
};

// ------------------------------------------
// CALCULATE LIKELIHOOD
// ------------------------------------------

const calculateLikelihood = (baseLikelihood, uncertain) => {
  let likelihood = baseLikelihood;

  if (uncertain) {
    likelihood += 1;
  }

  return Math.min(5, Math.max(1, likelihood));
};

// ------------------------------------------
// CALCULATE RISK SCORE
// ------------------------------------------

const calculateRiskScore = (likelihood, impact) => {
  return Math.round((likelihood * impact / 25) * 100);
};

// ------------------------------------------
// DETERMINE SEVERITY
// ------------------------------------------

const determineSeverity = (score) => {
  if (score >= 70) {
    return "critical";
  }

  if (score >= 40) {
    return "high";
  }

  if (score >= 20) {
    return "medium";
  }

  return "low";
};

// ------------------------------------------
// ANALYZE PROJECT RISKS
// ------------------------------------------

export const analyzeProjectRisks = (content) => {
  const sentences = splitSentences(content);

  const normalizedSentences = sentences.map((sentence) => ({
    original: sentence,
    normalized: normalizeText(sentence)
  }));

  const riskAssessments = [];

  for (const rule of riskRules) {
    const relevantSentences = normalizedSentences.filter(
      ({ normalized }) =>
        containsKeyword(normalized, rule.keywords)
    );

    if (relevantSentences.length === 0) {
      continue;
    }

    const uncertainSentences = relevantSentences.filter(
      ({ normalized }) => hasUncertainty(normalized)
    );

    const confirmedControlSentences = relevantSentences.filter(
      ({ normalized }) => hasConfirmedControl(normalized)
    );

    // Skip risk only when there is a confirmed control
    // and no uncertainty statement.

    if (
      confirmedControlSentences.length > 0 &&
      uncertainSentences.length === 0
    ) {
      continue;
    }

    const evidenceSentence =
      uncertainSentences[0] || relevantSentences[0];

    const isUncertain = uncertainSentences.length > 0;

    const likelihood = calculateLikelihood(
      rule.likelihood,
      isUncertain
    );

    const impact = rule.impact;

    const score = calculateRiskScore(
      likelihood,
      impact
    );

    const severity = determineSeverity(score);

    riskAssessments.push({
      riskCode: rule.riskCode,

      title: rule.title,

      description: rule.description,

      category: rule.category,

      likelihood,

      impact,

      score,

      severity,

      explanation: isUncertain
        ? `${rule.description} The source communication explicitly indicates uncertainty.`
        : rule.description,

      mitigation: rule.mitigation,

      sourceEvidence: evidenceSentence.original,

      status: "open",

      reviewedAt: null
    });
  }

  // ----------------------------------------
  // SORT RISKS BY SCORE
  // ----------------------------------------

  riskAssessments.sort(
    (a, b) => b.score - a.score
  );

  // ----------------------------------------
  // LEGACY RISK TITLES
  // ----------------------------------------

  const risks = riskAssessments.map(
    (risk) => risk.title
  );

  // ----------------------------------------
  // RISK SUMMARY
  // ----------------------------------------

  const total = riskAssessments.length;

  const critical = riskAssessments.filter(
    (risk) => risk.severity === "critical"
  ).length;

  const high = riskAssessments.filter(
    (risk) => risk.severity === "high"
  ).length;

  const medium = riskAssessments.filter(
    (risk) => risk.severity === "medium"
  ).length;

  const low = riskAssessments.filter(
    (risk) => risk.severity === "low"
  ).length;

  const averageScore =
    total > 0
      ? Math.round(
          riskAssessments.reduce(
            (sum, risk) => sum + risk.score,
            0
          ) / total
        )
      : 0;

  const riskSummary = {
    total,
    critical,
    high,
    medium,
    low,
    averageScore
  };

  return {
    risks,
    riskAssessments,
    riskSummary
  };
};
