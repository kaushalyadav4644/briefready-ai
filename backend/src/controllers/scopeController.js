
import mongoose from "mongoose";
import Analysis from "../models/Analysis.js";

// ==========================================
// PATCH /api/scope/:analysisId/:scopeCode
// UPDATE SCOPE REVIEW STATUS
// ==========================================

export const updateScopeStatus = async (req, res) => {
  try {
    const { analysisId, scopeCode } = req.params;

    const {
      scopeStatus,
      reviewNote = ""
    } = req.body || {};

    // STEP 1: VALIDATE ANALYSIS ID

    if (!mongoose.isValidObjectId(analysisId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid analysis ID."
      });
    }

    // STEP 2: VALIDATE SCOPE CODE

    if (
      typeof scopeCode !== "string" ||
      !scopeCode.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid scope code."
      });
    }

    // STEP 3: VALIDATE STATUS

    const allowedStatuses = [
      "needs_review",
      "in_scope",
      "out_of_scope"
    ];

    if (!allowedStatuses.includes(scopeStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid scope status."
      });
    }

    // STEP 4: VALIDATE REVIEW NOTE

    if (
      typeof reviewNote !== "string" ||
      reviewNote.length > 2000
    ) {
      return res.status(400).json({
        success: false,
        message: "Review note must be a string under 2000 characters."
      });
    }

    // STEP 5: VERIFY USER

    if (!req.user?._id) {
      return res.status(401).json({
        success: false,
        message: "Authentication required."
      });
    }

    // STEP 6: FIND USER'S ANALYSIS

    const analysis = await Analysis.findOne({
      _id: analysisId,
      owner: req.user._id
    });

    if (!analysis) {
      return res.status(404).json({
        success: false,
        message: "Analysis not found or access denied."
      });
    }

    // STEP 7: FIND SCOPE ITEM

    const scopeItem = analysis.scopeItems.find(
      (item) => item.scopeCode === scopeCode
    );

    if (!scopeItem) {
      return res.status(404).json({
        success: false,
        message: "Scope item not found."
      });
    }

    // STEP 8: UPDATE REVIEW

    scopeItem.scopeStatus = scopeStatus;

    scopeItem.reviewNote = reviewNote.trim();

    scopeItem.reviewedBy = req.user._id;

    scopeItem.reviewedAt = new Date();

    analysis.markModified("scopeItems");

    await analysis.save();

    // STEP 9: RETURN UPDATED SCOPE ITEM

    return res.status(200).json({
      success: true,

      message: "Scope review updated successfully.",

      scopeItem: scopeItem.toObject
        ? scopeItem.toObject()
        : scopeItem,

      scopeSummary: {
        total: analysis.scopeItems.length,

        inScope: analysis.scopeItems.filter(
          (item) => item.scopeStatus === "in_scope"
        ).length,

        outOfScope: analysis.scopeItems.filter(
          (item) => item.scopeStatus === "out_of_scope"
        ).length,

        needsReview: analysis.scopeItems.filter(
          (item) => item.scopeStatus === "needs_review"
        ).length
      }
    });

  } catch (error) {
    console.error("Scope update error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not update scope review."
    });
  }
};
