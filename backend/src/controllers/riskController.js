
import mongoose from "mongoose";
import Analysis from "../models/Analysis.js";

// ==========================================
// PATCH /api/risks/:analysisId/:riskCode/status
// UPDATE RISK STATUS
// ==========================================

export const updateRiskStatus = async (req, res) => {
  try {
    const { analysisId, riskCode } = req.params;
    const { status, reviewNote = "" } = req.body;

    // ======================================
    // VALIDATE ANALYSIS ID
    // ======================================

    if (!mongoose.isValidObjectId(analysisId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid analysis ID."
      });
    }

    // ======================================
    // VALIDATE RISK CODE
    // ======================================

    if (!riskCode || !riskCode.trim()) {
      return res.status(400).json({
        success: false,
        message: "Risk code is required."
      });
    }

    // ======================================
    // VALIDATE RISK STATUS
    // ======================================

    const allowedStatuses = [
      "open",
      "mitigating",
      "accepted",
      "resolved"
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid risk status. Allowed statuses are open, mitigating, accepted, and resolved."
      });
    }

    // ======================================
    // VALIDATE REVIEW NOTE
    // ======================================

    if (typeof reviewNote !== "string") {
      return res.status(400).json({
        success: false,
        message: "Review note must be text."
      });
    }

    if (reviewNote.trim().length > 2000) {
      return res.status(400).json({
        success: false,
        message: "Review note cannot exceed 2000 characters."
      });
    }

    // ======================================
    // CHECK AUTHENTICATED USER
    // ======================================

    if (!req.user || !req.user._id) {
      return res.status(401).json({
        success: false,
        message: "Authentication required."
      });
    }

    // ======================================
    // FIND ANALYSIS BELONGING TO USER
    // ======================================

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

    // ======================================
    // FIND RISK INSIDE ANALYSIS
    // ======================================

    const risk = analysis.riskAssessments.find(
      (item) => item.riskCode === riskCode
    );

    if (!risk) {
      return res.status(404).json({
        success: false,
        message: "Risk not found."
      });
    }

    // ======================================
    // UPDATE RISK MANAGEMENT INFORMATION
    // ======================================

    risk.status = status;

    risk.reviewNote = reviewNote.trim();

    // Store the logged-in reviewer ID
    risk.reviewedBy = req.user._id;

    // Store review date and time
    risk.reviewedAt = new Date();

    // ======================================
    // SAVE UPDATED RISK IN MONGODB
    // ======================================

    analysis.markModified("riskAssessments");

    await analysis.save();

    // ======================================
    // SUCCESS RESPONSE
    // ======================================

    return res.status(200).json({
      success: true,
      message: "Risk status updated successfully.",
      risk: risk.toObject()
    });

  } catch (error) {
    console.error("Update risk status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update risk status."
    });
  }
};
