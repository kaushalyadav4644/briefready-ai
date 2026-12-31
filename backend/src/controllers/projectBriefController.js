
import mongoose from "mongoose";
import Analysis from "../models/Analysis.js";
import Project from "../models/Project.js";
import { generateProjectBrief } from "../ai/projectBriefEngine.js";

// ==========================================
// GET PROJECT BRIEF
// GET /api/briefs/:analysisId
// ==========================================

export const getProjectBrief = async (req, res) => {
  try {
    const { analysisId } = req.params;

    // Validate analysis ID
    if (!mongoose.isValidObjectId(analysisId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid analysis ID."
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

    // Find associated project belonging to user
    const project = await Project.findOne({
      _id: analysis.projectId,
      createdBy: req.user._id
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Associated project not found."
      });
    }

    // Generate structured project brief
    const brief = generateProjectBrief(
      analysis,
      project
    );

    return res.status(200).json({
      success: true,
      message: "Project brief generated successfully.",
      brief
    });

  } catch (error) {
    console.error("Project brief error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to generate project brief."
    });
  }
};
