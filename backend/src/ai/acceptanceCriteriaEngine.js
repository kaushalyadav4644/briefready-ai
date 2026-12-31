
import { getRequirementEvidence } from "./evidenceUtils.js";

const VAGUE_WORDS = [
  "fast",
  "easy",
  "quickly",
  "user friendly",
  "simple",
  "efficient",
  "seamless",
  "flexible",
  "secure"
];

// ==========================================
// CREATE CRITERION
// ==========================================

const createCriterion = (
  requirementCode,
  index,
  description,
  type,
  confidence
) => ({
  criterionCode: `${requirementCode}-AC${String(index + 1).padStart(2, "0")}`,
  description,
  type,
  status: "generated",
  confidence
});

// ==========================================
// GENERATE CRITERIA FOR ONE REQUIREMENT
// ==========================================

const generateCriteriaForRequirement = (requirement) => {
  const title = String(requirement.title || "").trim();
  const description = String(requirement.description || "").trim();

  const text = `${title} ${description}`.toLowerCase();

  const requirementCode =
    requirement.requirementCode || "REQ-UNKNOWN";

  const evidence = getRequirementEvidence(requirement);

  const criteria = [];

  const add = (description, type, confidence = 0.8) => {
    criteria.push(
      createCriterion(
        requirementCode,
        criteria.length,
        description,
        type,
        confidence
      )
    );
  };

  // ======================================
  // 1. BASIC FUNCTIONAL CRITERION
  // ======================================

  if (title || description) {
    add(
      `The system must satisfy the requirement: "${title || description}". The expected behavior should be observable and verifiable during testing.`,
      "functional",
      0.75
    );
  }

  // ======================================
  // 2. AUTHENTICATION
  // ======================================

  if (
    text.includes("login") ||
    text.includes("log in") ||
    text.includes("authentication") ||
    text.includes("sign in")
  ) {
    add(
      "Given a registered user, when valid login credentials are submitted, then the system should authenticate the user and allow access.",
      "functional",
      0.95
    );

    add(
      "Given invalid credentials, when the user attempts to log in, then the system should reject the request and display an appropriate error message.",
      "negative",
      0.95
    );

    add(
      "Given empty required login fields, when the login form is submitted, then the system should display field validation messages.",
      "validation",
      0.9
    );
  }

  // ======================================
  // 3. REGISTRATION
  // ======================================

  if (
    text.includes("register") ||
    text.includes("registration") ||
    text.includes("sign up") ||
    text.includes("signup")
  ) {
    add(
      "Given a new user with valid registration details, when the registration form is submitted, then the system should create the user account.",
      "functional",
      0.95
    );

    add(
      "Given an email address that is already registered, when registration is attempted, then the system should prevent duplicate account creation.",
      "validation",
      0.9
    );

    add(
      "Given missing or invalid registration fields, when the form is submitted, then the system should display appropriate validation messages.",
      "validation",
      0.95
    );
  }

  // ======================================
  // 4. PAYMENT
  // ======================================

  if (
    text.includes("payment") ||
    text.includes("checkout") ||
    text.includes("transaction")
  ) {
    add(
      "Given valid payment information, when the payment is submitted, then the system should process the payment and display its result.",
      "functional",
      0.9
    );

    add(
      "Given a failed payment, when the payment provider rejects the transaction, then the system should display a failure message and avoid marking the order as paid.",
      "negative",
      0.9
    );

    add(
      "Given a completed payment, when the payment result is recorded, then the system should prevent the same transaction from being processed twice.",
      "security",
      0.85
    );
  }

  // ======================================
  // 5. SEARCH
  // ======================================

  if (
    text.includes("search") ||
    text.includes("find") ||
    text.includes("filter")
  ) {
    add(
      "Given a search query, when the user submits it, then the system should display matching results.",
      "functional",
      0.9
    );

    add(
      "Given a query with no matching records, when the search is performed, then the system should display an appropriate no-results message.",
      "negative",
      0.9
    );
  }

  // ======================================
  // 6. CRUD OPERATIONS
  // ======================================

  if (
    text.includes("create") ||
    text.includes("add") ||
    text.includes("insert")
  ) {
    add(
      "Given valid input data, when the user submits a create request, then the system should save the new record successfully.",
      "functional",
      0.85
    );
  }

  if (
    text.includes("update") ||
    text.includes("edit") ||
    text.includes("modify")
  ) {
    add(
      "Given an existing record and valid updated data, when the user saves the changes, then the system should update the record correctly.",
      "functional",
      0.85
    );
  }

  if (
    text.includes("delete") ||
    text.includes("remove")
  ) {
    add(
      "Given an existing record, when an authorized user confirms deletion, then the system should remove the record.",
      "functional",
      0.85
    );

    add(
      "Given a deletion request without the required authorization, when the request is submitted, then the system should reject the operation.",
      "security",
      0.85
    );
  }

  // ======================================
  // 7. SECURITY
  // ======================================

  if (
    text.includes("security") ||
    text.includes("secure") ||
    text.includes("authorization") ||
    text.includes("permission") ||
    text.includes("access control")
  ) {
    add(
      "Given an unauthorized user, when a protected resource is requested, then the system should deny access.",
      "security",
      0.9
    );
  }

  // ======================================
  // 8. PERFORMANCE
  // ======================================

  if (
    text.includes("performance") ||
    text.includes("response time") ||
    text.includes("load") ||
    text.includes("scalability")
  ) {
    add(
      "Given the agreed workload and test environment, when the feature is executed, then its response time and resource usage should be measured against the project's defined performance targets.",
      "performance",
      0.8
    );
  }

  // ======================================
  // 9. VAGUE REQUIREMENT WARNING
  // ======================================

  const containsVagueWord = VAGUE_WORDS.some((word) =>
    text.includes(word)
  );

  if (containsVagueWord) {
    add(
      "The project team must define measurable acceptance conditions for vague terms such as speed, usability, efficiency, or security before the requirement can be fully verified.",
      "validation",
      0.6
    );
  }

  // ======================================
  // 10. REMOVE DUPLICATE CRITERIA
  // ======================================

  const uniqueCriteria = [];
  const seen = new Set();

  for (const criterion of criteria) {
    const normalized = criterion.description
      .toLowerCase()
      .replace(/\s+/g, " ")
      .trim();

    if (!seen.has(normalized)) {
      seen.add(normalized);
      uniqueCriteria.push(criterion);
    }
  }

  // ======================================
  // 11. EVIDENCE-AWARE CONFIDENCE
  // ======================================

  return uniqueCriteria.map((criterion) => ({
    ...criterion,
    confidence: evidence
      ? criterion.confidence
      : Math.min(criterion.confidence, 0.55)
  }));
};

// ==========================================
// MAIN ACCEPTANCE CRITERIA ENGINE
// ==========================================

export const generateAcceptanceCriteria = (requirements = []) => {
  if (!Array.isArray(requirements)) {
    throw new Error("Requirements must be an array.");
  }

  return requirements.map((requirement) => {
    if (!requirement || typeof requirement !== "object") {
      return {
        requirementCode: "REQ-UNKNOWN",
        acceptanceCriteria: []
      };
    }

    return {
      ...requirement,

      acceptanceCriteria:
        generateCriteriaForRequirement(requirement)
    };
  });
};
