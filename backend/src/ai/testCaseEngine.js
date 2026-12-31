
import { getRequirementEvidence } from "./evidenceUtils.js";

// ==========================================
// GENERATE TEST CASE CODE
// ==========================================

const createTestCaseCode = (requirementCode, index) => {
  return `${requirementCode || "REQ-UNKNOWN"}-TC${String(index + 1).padStart(2, "0")}`;
};

// ==========================================
// TEST CASE BUILDER
// ==========================================

const createTestCase = (
  requirementCode,
  index,
  title,
  description,
  steps,
  expectedResult,
  type
) => ({
  testCaseCode: createTestCaseCode(
    requirementCode,
    index
  ),

  title,
  description,

  steps,

  expectedResult,

  type,

  status: "generated",

  executionStatus: "not_run"
});

// ==========================================
// GENERATE TESTS FOR ONE REQUIREMENT
// ==========================================

const generateTestsForRequirement = (requirement) => {
  const title = String(
    requirement.title || ""
  ).trim();

  const description = String(
    requirement.description || ""
  ).trim();

  const text = `${title} ${description}`.toLowerCase();

  const requirementCode =
    requirement.requirementCode || "REQ-UNKNOWN";

  const tests = [];

  const add = (
    title,
    description,
    steps,
    expectedResult,
    type
  ) => {
    tests.push(
      createTestCase(
        requirementCode,
        tests.length,
        title,
        description,
        steps,
        expectedResult,
        type
      )
    );
  };

  // ======================================
  // 1. BASIC REQUIREMENT TEST
  // ======================================

  if (title || description) {
    add(
      `Verify ${title || "requirement"}`,
      "Verify that the requested requirement behaves as specified.",

      [
        "Prepare the application and required test data.",
        "Perform the actions described in the requirement.",
        "Observe the system response."
      ],

      `The system should satisfy the requirement: ${title || description}.`,

      "positive"
    );
  }

  // ======================================
  // 2. LOGIN TEST CASES
  // ======================================

  if (
    text.includes("login") ||
    text.includes("log in") ||
    text.includes("sign in") ||
    text.includes("authentication")
  ) {
    add(
      "Verify login with valid credentials",

      "Check whether a registered user can authenticate successfully.",

      [
        "Open the login page.",
        "Enter a registered email address.",
        "Enter the correct password.",
        "Click the Login button."
      ],

      "The system should authenticate the user and allow access.",

      "positive"
    );

    add(
      "Verify login with invalid credentials",

      "Check whether invalid credentials are rejected.",

      [
        "Open the login page.",
        "Enter a registered email address.",
        "Enter an incorrect password.",
        "Click the Login button."
      ],

      "The system should reject authentication and display an appropriate error.",

      "negative"
    );

    add(
      "Verify empty login fields",

      "Check required-field validation.",

      [
        "Open the login page.",
        "Leave the email and password fields empty.",
        "Click the Login button."
      ],

      "The system should display required-field validation messages.",

      "validation"
    );
  }

  // ======================================
  // 3. REGISTRATION TEST CASES
  // ======================================

  if (
    text.includes("register") ||
    text.includes("registration") ||
    text.includes("sign up") ||
    text.includes("signup")
  ) {
    add(
      "Verify successful registration",

      "Check account creation with valid registration details.",

      [
        "Open the registration page.",
        "Enter valid user details.",
        "Submit the registration form."
      ],

      "The system should create the account successfully.",

      "positive"
    );

    add(
      "Verify duplicate email registration",

      "Check duplicate account prevention.",

      [
        "Open the registration page.",
        "Enter an email address that is already registered.",
        "Submit the registration form."
      ],

      "The system should prevent duplicate account creation.",

      "negative"
    );
  }

  // ======================================
  // 4. PAYMENT TEST CASES
  // ======================================

  if (
    text.includes("payment") ||
    text.includes("checkout") ||
    text.includes("transaction")
  ) {
    add(
      "Verify successful payment",

      "Check payment processing with valid payment details.",

      [
        "Open the checkout page.",
        "Enter valid payment information.",
        "Submit the payment.",
        "Check the transaction result."
      ],

      "The system should display the confirmed payment result.",

      "positive"
    );

    add(
      "Verify failed payment",

      "Check how the system handles a declined transaction.",

      [
        "Open the checkout page.",
        "Use a payment test scenario that produces a declined transaction.",
        "Submit the payment."
      ],

      "The system should show a failure message and must not mark the order as paid.",

      "negative"
    );

    add(
      "Verify duplicate payment prevention",

      "Check that repeated transaction requests do not create duplicate charges.",

      [
        "Submit a payment using a test payment provider.",
        "Repeat the same transaction request using the same idempotency key.",
        "Inspect the resulting transactions."
      ],

      "The same transaction should not be processed twice.",

      "security"
    );
  }

  // ======================================
  // 5. SEARCH TEST CASES
  // ======================================

  if (
    text.includes("search") ||
    text.includes("find") ||
    text.includes("filter")
  ) {
    add(
      "Verify search with matching results",

      "Check search functionality with an existing record.",

      [
        "Open the search interface.",
        "Enter a query that matches an existing record.",
        "Submit the search."
      ],

      "The system should display matching records.",

      "positive"
    );

    add(
      "Verify search with no results",

      "Check search behavior when no matching record exists.",

      [
        "Open the search interface.",
        "Enter a query with no matching records.",
        "Submit the search."
      ],

      "The system should display a suitable no-results message.",

      "negative"
    );
  }

  // ======================================
  // 6. CRUD TEST CASES
  // ======================================

  if (
    text.includes("create") ||
    text.includes("add") ||
    text.includes("insert")
  ) {
    add(
      "Verify record creation",

      "Check whether valid information can be saved.",

      [
        "Open the create form.",
        "Enter valid information.",
        "Submit the form.",
        "Verify the saved record."
      ],

      "A new record should be created successfully.",

      "positive"
    );
  }

  if (
    text.includes("update") ||
    text.includes("edit") ||
    text.includes("modify")
  ) {
    add(
      "Verify record update",

      "Check whether an existing record can be modified.",

      [
        "Open an existing record.",
        "Choose Edit.",
        "Modify the required fields.",
        "Save the changes."
      ],

      "The record should contain the updated information.",

      "positive"
    );
  }

  if (
    text.includes("delete") ||
    text.includes("remove")
  ) {
    add(
      "Verify record deletion",

      "Check whether an authorized user can delete a record.",

      [
        "Open an existing record.",
        "Choose Delete.",
        "Confirm the deletion.",
        "Check whether the record still exists."
      ],

      "The record should be deleted according to the defined deletion policy.",

      "positive"
    );
  }

  // ======================================
  // 7. SECURITY TEST CASE
  // ======================================

  if (
    text.includes("security") ||
    text.includes("authorization") ||
    text.includes("permission") ||
    text.includes("access control")
  ) {
    add(
      "Verify unauthorized access prevention",

      "Check access restrictions for unauthorized users.",

      [
        "Sign in as a user without the required permission.",
        "Attempt to access the protected resource.",
        "Observe the response."
      ],

      "The system should deny unauthorized access.",

      "security"
    );
  }

  // ======================================
  // 8. PERFORMANCE TEST CASE
  // ======================================

  if (
    text.includes("performance") ||
    text.includes("response time") ||
    text.includes("scalability") ||
    text.includes("load")
  ) {
    add(
      "Verify performance under agreed workload",

      "Measure system performance against defined project targets.",

      [
        "Prepare the agreed performance test environment.",
        "Configure the expected workload.",
        "Execute the performance test.",
        "Record response time and resource usage."
      ],

      "The system should meet the agreed measurable performance targets.",

      "performance"
    );
  }

  // ======================================
  // 9. EVIDENCE CHECK
  // ======================================

  const evidence = getRequirementEvidence(requirement);

  if (!evidence) {
    return tests.map((test) => ({
      ...test,
      description:
        `${test.description} Source evidence is unavailable; verify this scenario with the stakeholder.`
    }));
  }

  return tests;
};

// ==========================================
// MAIN TEST CASE ENGINE
// ==========================================

export const generateTestCases = (requirements = []) => {
  if (!Array.isArray(requirements)) {
    throw new Error("Requirements must be an array.");
  }

  return requirements.map((requirement) => {
    if (!requirement || typeof requirement !== "object") {
      return {
        requirementCode: "REQ-UNKNOWN",
        testCases: []
      };
    }

    const testCases =
      generateTestsForRequirement(requirement);

    return {
      requirementCode:
        requirement.requirementCode || "",

      testCases
    };
  });
};
