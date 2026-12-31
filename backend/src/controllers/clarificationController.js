
import mongoose from "mongoose";
import Analysis from "../models/Analysis.js";

// ==========================================
// SAVE CLARIFICATION ANSWER
// ==========================================

// PATCH /api/clarifications/:analysisId/answer

export const saveClarificationAnswer = async (req, res) => {
  try {
    const { analysisId } = req.params;
    const { question, answer } = req.body;

    // Validate analysis ID
    if (!mongoose.isValidObjectId(analysisId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid analysis ID."
      });
    }

    // Validate question
    if (typeof question !== "string" || !question.trim()) {
      return res.status(400).json({
        success: false,
        message: "A valid clarification question is required."
      });
    }

    // Validate answer
    if (typeof answer !== "string" || !answer.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide an answer."
      });
    }

    if (answer.trim().length > 2000) {
      return res.status(400).json({
        success: false,
        message: "Answer cannot exceed 2000 characters."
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

    // Ensure question belongs to this analysis
    const existingQuestion = analysis.clarificationQuestions.find(
      (item) => item.trim() === question.trim()
    );

    if (!existingQuestion) {
      return res.status(404).json({
        success: false,
        message: "Clarification question not found in this analysis."
      });
    }

    // Check whether this question already has a saved response
    let clarification = analysis.clarificationResponses.find(
      (item) => item.question === question.trim()
    );

    if (clarification) {
      // Update existing answer
      clarification.answer = answer.trim();
      clarification.status = "answered";
      clarification.answeredAt = new Date();
      clarification.answeredBy = req.user._id;
    } else {
      // Create a new response
      analysis.clarificationResponses.push({
        question: question.trim(),
        answer: answer.trim(),
        status: "answered",
        answeredAt: new Date(),
        answeredBy: req.user._id
      });
    }

    await analysis.save();

    // Return saved response
    clarification = analysis.clarificationResponses.find(
      (item) => item.question === question.trim()
    );

    return res.status(200).json({
      success: true,
      message: "Clarification answer saved successfully.",
      clarification
    });
  } catch (error) {
    console.error("Save clarification answer error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to save clarification answer."
    });
  }
};
