
import mongoose from "mongoose";
import Analysis from "../models/Analysis.js";

// ==========================================
// PATCH /api/test-cases/:analysisId/:requirementCode/:testCaseCode/review
// APPROVE OR REJECT TEST CASE
// ==========================================

export const reviewTestCase = async (req, res) => {
  try {
    const {
      analysisId,
      requirementCode,
      testCaseCode
    } = req.params;

    const {
      status,
      reviewNote = ""
    } = req.body || {};

    // Validate IDs and parameters

    if (!mongoose.isValidObjectId(analysisId)) {
      return res.status(400).json({
        message: "Invalid analysis ID."
      });
    }

    if (
      typeof requirementCode !== "string" ||
      !requirementCode.trim() ||
      typeof testCaseCode !== "string" ||
      !testCaseCode.trim()
    ) {
      return res.status(400).json({
        message: "Invalid requirement or test case code."
      });
    }

    // Validate review status

    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({
        message: "Status must be approved or rejected."
      });
    }

    if (
      typeof reviewNote !== "string" ||
      reviewNote.length > 2000
    ) {
      return res.status(400).json({
        message: "Review note cannot exceed 2000 characters."
      });
    }

    // Find user's analysis

    const analysis = await Analysis.findOne({
      _id: analysisId,
      owner: req.user._id
    });

    if (!analysis) {
      return res.status(404).json({
        message: "Analysis not found."
      });
    }

    // Find requirement

    const requirement = analysis.extractedRequirements.find(
      (item) =>
        item.requirementCode === requirementCode
    );

    if (!requirement) {
      return res.status(404).json({
        message: "Requirement not found."
      });
    }

    // Find test case

    const testCase = requirement.testCases.find(
      (item) =>
        item.testCaseCode === testCaseCode
    );

    if (!testCase) {
      return res.status(404).json({
        message: "Test case not found."
      });
    }

    // Update review information

    testCase.status = status;

    testCase.reviewNote = reviewNote.trim();

    testCase.reviewedBy = req.user._id;

    testCase.reviewedAt = new Date();

    analysis.markModified("extractedRequirements");

    await analysis.save();

    return res.status(200).json({
      success: true,
      message: `Test case ${status} successfully.`,
      testCase
    });

  } catch (error) {
    console.error("Review test case error:", error);

    return res.status(500).json({
      message: "Could not update test case review."
    });
  }
};

// ==========================================
// PATCH /api/test-cases/:analysisId/:requirementCode/:testCaseCode/execution
// UPDATE TEST EXECUTION STATUS
// ==========================================

export const updateTestExecution = async (req, res) => {
  try {
    const {
      analysisId,
      requirementCode,
      testCaseCode
    } = req.params;

    const {
      executionStatus,
      reviewNote
    } = req.body || {};

    // Validate analysis ID

    if (!mongoose.isValidObjectId(analysisId)) {
      return res.status(400).json({
        message: "Invalid analysis ID."
      });
    }

    // Validate parameters

    if (
      typeof requirementCode !== "string" ||
      !requirementCode.trim() ||
      typeof testCaseCode !== "string" ||
      !testCaseCode.trim()
    ) {
      return res.status(400).json({
        message: "Invalid requirement or test case code."
      });
    }

    // Validate execution status

    const allowedStatuses = [
      "not_run",
      "passed",
      "failed",
      "blocked"
    ];

    if (!allowedStatuses.includes(executionStatus)) {
      return res.status(400).json({
        message: "Invalid test execution status."
      });
    }

    if (
      reviewNote !== undefined &&
      (
        typeof reviewNote !== "string" ||
        reviewNote.length > 2000
      )
    ) {
      return res.status(400).json({
        message: "Execution note cannot exceed 2000 characters."
      });
    }

    // Find analysis owned by current user

    const analysis = await Analysis.findOne({
      _id: analysisId,
      owner: req.user._id
    });

    if (!analysis) {
      return res.status(404).json({
        message: "Analysis not found."
      });
    }

    // Find requirement

    const requirement = analysis.extractedRequirements.find(
      (item) =>
        item.requirementCode === requirementCode
    );

    if (!requirement) {
      return res.status(404).json({
        message: "Requirement not found."
      });
    }

    // Find test case

    const testCase = requirement.testCases.find(
      (item) =>
        item.testCaseCode === testCaseCode
    );

    if (!testCase) {
      return res.status(404).json({
        message: "Test case not found."
      });
    }

    // Update execution information

    testCase.executionStatus = executionStatus;

    if (reviewNote !== undefined) {
      testCase.reviewNote = reviewNote.trim();
    }

    testCase.executedBy = req.user._id;

    testCase.executedAt = new Date();

    analysis.markModified("extractedRequirements");

    await analysis.save();

    return res.status(200).json({
      success: true,
      message: "Test execution status updated successfully.",
      testCase
    });

  } catch (error) {
    console.error("Update test execution error:", error);

    return res.status(500).json({
      message: "Could not update test execution."
    });
  }
};
