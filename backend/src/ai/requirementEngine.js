
const categoryRules = [
  {
    category: "security",
    keywords: ["security", "secure", "encryption", "password", "authentication", "authorization", "access control", "login"]
  },
  {
    category: "performance",
    keywords: ["performance", "response time", "fast", "latency", "load time", "concurrent users"]
  },
  {
    category: "integration",
    keywords: ["integration", "integrate", "api", "third-party", "payment gateway"]
  },
  {
    category: "user experience",
    keywords: ["responsive", "mobile friendly", "accessible", "user-friendly", "easy to use", "interface"]
  },
  {
    category: "non-functional",
    keywords: ["reliable", "scalable", "availability", "backup", "maintainable"]
  },
  {
    category: "business",
    keywords: ["business", "revenue", "customer", "sales", "admin panel", "management"]
  },
  {
    category: "technical",
    keywords: ["database", "technology", "cloud", "hosting", "server", "framework"]
  }
];

const requirementIndicators = [
  "must", "should", "shall", "need", "needs",
  "require", "requires", "want", "wants",
  "will", "can", "able to", "support", "supports",
  "allow", "allows", "provide", "provides",
  "include", "includes", "integrate", "integrates"
];

const missingTopicRules = [
  {
    topic: "Payment",
    keywords: ["payment", "pay online", "checkout"],
    questions: [
      "Which payment gateway should be integrated?",
      "Which currencies should the platform support?",
      "Are refunds and payment cancellations required?"
    ]
  },
  {
    topic: "Authentication",
    keywords: ["login", "log in", "register", "sign up", "account"],
    questions: [
      "Which login methods should be supported?",
      "Is password reset required?",
      "Are different user roles and permissions needed?"
    ]
  },
  {
    topic: "Delivery",
    keywords: ["delivery", "shipping", "tracking"],
    questions: [
      "How should delivery tracking work?",
      "Should customers receive delivery status notifications?"
    ]
  },
  {
    topic: "Performance",
    keywords: ["performance", "fast", "response time", "users"],
    questions: [
      "What is the expected maximum response time?",
      "How many concurrent users should the system support?"
    ]
  }
];

const normalize = (text) =>
  text.replace(/\r\n/g, "\n").replace(/[ \t]+/g, " ").trim();

const classifySentence = (sentence) => {
  const lower = sentence.toLowerCase();

  for (const rule of categoryRules) {
    if (rule.keywords.some((keyword) => lower.includes(keyword))) {
      return rule.category;
    }
  }

  return "functional";
};

const makeTitle = (sentence) => {
  const cleaned = sentence
    .replace(/^(the client|client|users|user|customers|customer)\s+/i, "")
    .replace(/[.!?]+$/, "")
    .trim();

  return cleaned.split(/\s+/).slice(0, 9).join(" ").slice(0, 90)
    || "Untitled requirement";
};

const detectPriority = (sentence) => {
  const lower = sentence.toLowerCase();

  if (
    lower.includes("must") ||
    lower.includes("critical") ||
    lower.includes("essential") ||
    lower.includes("security")
  ) {
    return "high";
  }

  if (lower.includes("optional") || lower.includes("future")) {
    return "low";
  }

  return "medium";
};

// ==========================================
// EVIDENCE CLASSIFICATION
// ==========================================

const classifyEvidence = (sentence) => {
  const lower = sentence.toLowerCase();

  const directIndicators = [
    "must", "shall", "will", "requires",
    "require", "the system should"
  ];

  const partialIndicators = [
    "might", "may", "possibly", "probably",
    "ideally", "as soon as possible", "fast",
    "easy to use", "user-friendly"
  ];

  if (partialIndicators.some((word) => lower.includes(word))) {
    return "partial";
  }

  if (directIndicators.some((word) => lower.includes(word))) {
    return "direct";
  }

  return "partial";
};

// ==========================================
// CONFIDENCE SCORING
// ==========================================

const calculateConfidence = (sentence, evidenceType) => {
  let score = 0.5;

  if (evidenceType === "direct") score += 0.3;
  if (evidenceType === "partial") score += 0.1;

  if (sentence.length >= 40) score += 0.05;

  if (sentence.length >= 80) score += 0.05;

  const vagueWords = [
    "somehow", "maybe", "probably",
    "as soon as possible", "easy", "good"
  ];

  if (vagueWords.some((word) => sentence.toLowerCase().includes(word))) {
    score -= 0.15;
  }

  return Math.max(0.1, Math.min(0.99, Number(score.toFixed(2))));
};

// ==========================================
// CONTRADICTION DETECTION
// ==========================================

// These checks are deliberately conservative.
// They detect a few explicit opposite pairs,
// not every possible semantic contradiction.

const contradictionRules = [
  {
    topic: "Authentication",
    positive: [
      "must require login",
      "login is required",
      "users must log in",
      "authentication is required"
    ],
    negative: [
      "no login required",
      "without logging in",
      "without login",
      "guest checkout",
      "users do not need to log in"
    ],
    question:
      "Should users be required to log in, or should guest access also be available?"
  },
  {
    topic: "Payment",
    positive: [
      "online payment is required",
      "must accept online payment",
      "must support online payments"
    ],
    negative: [
      "cash only",
      "online payment is not required",
      "does not support online payment"
    ],
    question:
      "Should the system support online payments, cash payments, or both?"
  },
  {
    topic: "Delivery",
    positive: [
      "must provide delivery",
      "delivery is required",
      "must support shipping"
    ],
    negative: [
      "no delivery",
      "delivery is not required",
      "pickup only",
      "collection only"
    ],
    question:
      "Should the platform provide delivery, pickup only, or both?"
  },
  {
    topic: "Mobile Support",
    positive: [
      "must support mobile",
      "mobile app is required",
      "mobile application is required"
    ],
    negative: [
      "desktop only",
      "mobile is not supported",
      "no mobile support"
    ],
    question:
      "Should the product support mobile devices as well as desktop devices?"
  }
];

const detectConflicts = (requirements) => {
  const conflicts = [];

  for (const rule of contradictionRules) {
    const positiveRequirement = requirements.find((item) =>
      rule.positive.some((phrase) =>
        item.description.toLowerCase().includes(phrase)
      )
    );

    const negativeRequirement = requirements.find((item) =>
      rule.negative.some((phrase) =>
        item.description.toLowerCase().includes(phrase)
      )
    );

    if (positiveRequirement && negativeRequirement) {
      conflicts.push({
        conflictCode: `CON-${String(conflicts.length + 1).padStart(3, "0")}`,

        title: `${rule.topic} requirements conflict`,

        explanation:
          `One statement requires ${rule.topic.toLowerCase()} support, ` +
          "while another statement appears to restrict or reject it.",

        severity: "high",

        requirementA: positiveRequirement.requirementCode,

        requirementB: negativeRequirement.requirementCode,

        suggestedQuestion: rule.question,

        status: "unresolved",

        confidence: 0.9
      });

      positiveRequirement.status = "conflicting";
      negativeRequirement.status = "conflicting";
    }
  }

  return conflicts;
};

// ==========================================
// MAIN REQUIREMENT ANALYSIS
// ==========================================

export const analyzeRequirements = (rawInput) => {
  const originalInput = normalize(rawInput);

  if (!originalInput || originalInput.length < 20) {
    throw new Error(
      "Please provide at least 20 characters of client communication."
    );
  }

  if (originalInput.length > 100000) {
    throw new Error("Input cannot exceed 100,000 characters.");
  }

  const sentences = originalInput
    .split(/(?<=[.!?])\s+|\n+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean);

  const candidates = sentences.filter((sentence) => {
    const lower = sentence.toLowerCase();

    return requirementIndicators.some((indicator) =>
      lower.includes(indicator)
    );
  });

  // Extract requirements with evidence and confidence.
  const requirements = candidates.map((sentence, index) => {
    const evidenceType = classifyEvidence(sentence);

    return {
      requirementCode: `REQ-${String(index + 1).padStart(3, "0")}`,

      title: makeTitle(sentence),

      description: sentence,

      category: classifySentence(sentence),

      status: "ai suggested",

      priority: detectPriority(sentence),

      evidence: {
        quote: sentence,
        type: evidenceType
      },

      confidence: calculateConfidence(sentence, evidenceType)
    };
  });

  // Detect possible contradictions.
  const conflicts = detectConflicts(requirements);

  const lowerInput = originalInput.toLowerCase();

  const missingInformation = [];
  const clarificationQuestions = [];

  for (const topic of missingTopicRules) {
    const mentioned = topic.keywords.some((keyword) =>
      lowerInput.includes(keyword)
    );

    if (mentioned) {
      missingInformation.push(
        `${topic.topic} details need further clarification.`
      );

      clarificationQuestions.push(...topic.questions);
    }
  }

  // Add conflict clarification questions.
  for (const conflict of conflicts) {
    clarificationQuestions.push(conflict.suggestedQuestion);

    missingInformation.push(
      `Resolve the ${conflict.title.toLowerCase()}.`
    );
  }

  const risks = [];

  if (
    lowerInput.includes("payment") &&
    !lowerInput.includes("gateway")
  ) {
    risks.push("Payment provider has not been identified.");
  }

  if (
    lowerInput.includes("delivery") &&
    !lowerInput.includes("tracking")
  ) {
    risks.push("Delivery tracking expectations may be incomplete.");
  }

  if (!lowerInput.includes("security")) {
    risks.push(
      "Explicit security requirements were not found in the supplied text."
    );
  }

  if (requirements.length === 0) {
    missingInformation.push(
      "No clear requirement statements were identified. The input may need more detail."
    );
  }

  return {
    summary:
      `The submitted communication contains ${requirements.length} ` +
      "requirement-like statements and " +
      `${conflicts.length} potential conflicts. Human review is required before approval.`,

    requirements,

    conflicts,

    missingInformation: [...new Set(missingInformation)],

    clarificationQuestions: [...new Set(clarificationQuestions)],

    risks,

    analysisMode: "deterministic_fallback"
  };
};
