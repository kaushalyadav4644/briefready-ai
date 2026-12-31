
import mongoose from "mongoose";
import Analysis from "../models/Analysis.js";

import {
  analyzeRequirementChange
} from "../ai/changeImpactEngine.js";

// ==========================================
// CREATE CHANGE IMPACT REPORT
// ==========================================

export const createChangeImpactReport = async (req, res) => {
  try {
    const { analysisId } = req.params;
    const { requirementCode, updatedDescription } = req.body;

    if (!mongoose.isValidObjectId(analysisId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid analysis ID."
      });
    }

    if (
      typeof requirementCode !== "string" ||
      !requirementCode.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Requirement code is required."
      });
    }

    if (
      typeof updatedDescription !== "string" ||
      !updatedDescription.trim() ||
      updatedDescription.trim().length > 5000
    ) {
      return res.status(400).json({
        success: false,
        message: "Updated description must contain 1 to 5000 characters."
      });
    }

    if (!req.user?._id) {
      return res.status(401).json({
        success: false,
        message: "Authentication required."
      });
    }

    const analysis = await Analysis.findOne({
      _id: analysisId,
      owner: req.user._id
    });

    if (!analysis) {
      return res.status(404).json({
        success: false,
        message: "Analysis not found."
      });
    }

    const result = analyzeRequirementChange({
      analysis,
      requirementCode: requirementCode.trim(),
      updatedDescription: updatedDescription.trim()
    });

    const report = {
      impactId: new mongoose.Types.ObjectId().toString(),

      requirementCode: result.requirementCode,
      requirementTitle: result.requirementTitle,

      oldDescription: result.changeSummary.oldDescription,
      newDescription: result.changeSummary.newDescription,

      changeMagnitude: result.changeSummary.changeMagnitude,

      impactScore: result.impact.score,
      impactLevel: result.impact.level,

      affectedItems: result.affectedItems,
      impactCounts: result.impactCounts,

      recommendations: result.recommendations,

      requiresHumanReview: true,
      status: "pending",

      createdBy: req.user._id,
      createdAt: new Date()
    };

    analysis.changeImpactReports.push(report);

    await analysis.save();

    return res.status(201).json({
      success: true,
      message: "Change impact report generated successfully.",
      report
    });

  } catch (error) {
    console.error("Change impact error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Unable to generate change impact report."
    });
  }
};

// ==========================================
// GET CHANGE IMPACT REPORTS
// ==========================================

export const getChangeImpactReports = async (req, res) => {
  try {
    const { analysisId } = req.params;

    if (!mongoose.isValidObjectId(analysisId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid analysis ID."
      });
    }

    const analysis = await Analysis.findOne({
      _id: analysisId,
      owner: req.user._id
    }).select("changeImpactReports");

    if (!analysis) {
      return res.status(404).json({
        success: false,
        message: "Analysis not found."
      });
    }

    return res.status(200).json({
      success: true,
      count: analysis.changeImpactReports.length,
      reports: analysis.changeImpactReports
    });

  } catch (error) {
    console.error("Get change impact reports error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve change impact reports."
    });
  }
};
