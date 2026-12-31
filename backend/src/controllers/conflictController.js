
import mongoose from "mongoose";
import Analysis from "../models/Analysis.js";

// PATCH /api/conflicts/:analysisId/:conflictCode/resolve

export const resolveConflict = async (req, res) => {
  try {
    const { analysisId, conflictCode } = req.params;
    const { resolutionNote = "" } = req.body;

    // Validate analysis ID
    if (!mongoose.isValidObjectId(analysisId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid analysis ID."
      });
    }

    // Validate resolution note
    if (typeof resolutionNote !== "string") {
      return res.status(400).json({
        success: false,
        message: "Resolution note must be text."
      });
    }

    if (resolutionNote.length > 1000) {
      return res.status(400).json({
        success: false,
        message: "Resolution note cannot exceed 1000 characters."
      });
    }

    // Find analysis belonging to logged-in user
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

    // Find conflict
    const conflict = analysis.detectedConflicts.find(
      (item) => item.conflictCode === conflictCode
    );

    if (!conflict) {
      return res.status(404).json({
        success: false,
        message: "Conflict not found."
      });
    }

    if (conflict.status === "resolved") {
      return res.status(400).json({
        success: false,
        message: "This conflict is already resolved."
      });
    }

    // Update conflict
    conflict.status = "resolved";
    conflict.resolutionNote = resolutionNote.trim();
    conflict.resolvedAt = new Date();
    conflict.resolvedBy = req.user._id;

    await analysis.save();

    return res.status(200).json({
      success: true,
      message: "Conflict resolved successfully.",
      conflict
    });

  } catch (error) {
    console.error("Resolve conflict error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to resolve conflict."
    });
  }
};
