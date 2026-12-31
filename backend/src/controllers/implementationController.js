
import mongoose from "mongoose";
import Analysis from "../models/Analysis.js";

// ==========================================
// UPDATE REQUIREMENT IMPLEMENTATION STATUS
// PATCH /api/implementation/:analysisId/:requirementCode
// ==========================================

export const updateImplementationStatus = async (req, res) => {
  try {
    const { analysisId, requirementCode } = req.params;

    const {
      implementationStatus,
      implementationNote = ""
    } = req.body;

    const allowedStatuses = [
      "not_started",
      "in_progress",
      "completed",
      "blocked"
    ];

    // Validate analysis ID
    if (!mongoose.isValidObjectId(analysisId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid analysis ID."
      });
    }

    // Validate requirement code
    if (
      typeof requirementCode !== "string" ||
      !requirementCode.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid requirement code."
      });
    }

    // Validate status
    if (!allowedStatuses.includes(implementationStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid implementation status."
      });
    }

    // Validate note
    if (
      typeof implementationNote !== "string" ||
      implementationNote.length > 2000
    ) {
      return res.status(400).json({
        success: false,
        message: "Implementation note must be 2000 characters or fewer."
      });
    }

    if (!req.user?._id) {
      return res.status(401).json({
        success: false,
        message: "Authentication required."
      });
    }

    // Find analysis belonging to current user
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

    // Find requirement
    const requirement = analysis.extractedRequirements.find(
      (item) =>
        item.requirementCode === requirementCode
    );

    if (!requirement) {
      return res.status(404).json({
        success: false,
        message: "Requirement not found."
      });
    }

    // Update implementation information
    requirement.implementationStatus = implementationStatus;
    requirement.implementationNote = implementationNote.trim();
    requirement.implementationUpdatedBy = req.user._id;
    requirement.implementationUpdatedAt = new Date();

    analysis.markModified("extractedRequirements");

    await analysis.save();

    return res.status(200).json({
      success: true,
      message: "Implementation status updated successfully.",
      requirement: {
        requirementCode: requirement.requirementCode,
        implementationStatus: requirement.implementationStatus,
        implementationNote: requirement.implementationNote,
        implementationUpdatedBy: requirement.implementationUpdatedBy,
        implementationUpdatedAt: requirement.implementationUpdatedAt
      }
    });

  } catch (error) {
    console.error("Update implementation status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update implementation status."
    });
  }
};
