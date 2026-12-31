
import { generateProjectAwareAnswer } from "../ai/projectAwareCopilotEngine.js";
import { getProjectCopilotContext } from "../ai/projectContextEngine.js";

// GET /api/system-copilot/projects
export async function getCopilotProjects(req, res) {
  try {
    const context = await getProjectCopilotContext(req.user._id);

    const projects = (context.projects || []).map(item => ({
      id: item.project.id,
      name: item.project.name,
      status: item.project.status,
      hasAnalysis: item.analysis?.hasAnalysis || false,
      readiness: item.analysis?.readiness || null
    }));

    return res.status(200).json({
      success: true,
      data: { projects }
    });
  } catch (error) {
    console.error("Copilot Projects Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load your projects."
    });
  }
}

// POST /api/system-copilot
export async function chatWithSystemCopilot(req, res) {
  try {
    const { message, projectId } = req.body;

    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter a message."
      });
    }

    if (message.length > 1000) {
      return res.status(400).json({
        success: false,
        message: "Message cannot exceed 1000 characters."
      });
    }

    if (!req.user?._id) {
      return res.status(401).json({
        success: false,
        message: "Authentication required."
      });
    }

    let projectContext;

    try {
      projectContext = await getProjectCopilotContext(
        req.user._id,
        projectId || null
      );
    } catch (contextError) {
      if (contextError.message === "Project not found or access denied.") {
        return res.status(404).json({
          success: false,
          message: "Project not found or you do not have access."
        });
      }

      if (contextError.message === "Invalid project ID.") {
        return res.status(400).json({
          success: false,
          message: "Invalid project ID."
        });
      }

      throw contextError;
    }

    const result = generateProjectAwareAnswer(
      message.trim(),
      projectContext
    );

    return res.status(200).json({
      success: true,
      data: {
        answer: result.answer,
        source: result.source,
        projectName: result.projectName || null,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error("System Copilot Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to process your message. Please try again."
    });
  }
}
