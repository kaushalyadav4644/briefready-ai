
import mongoose from "mongoose";

import Project from "../models/Project.js";
import Analysis from "../models/Analysis.js";

function getProjectName(project) {
  return (
    project.projectName ||
    project.name ||
    project.title ||
    "Untitled Project"
  );
}

function buildAnalysisSummary(analysis) {
  if (!analysis) {
    return {
      hasAnalysis: false,
      message: "No completed analysis is available for this project."
    };
  }

  const requirements = analysis.extractedRequirements || [];
  const conflicts = analysis.detectedConflicts || [];
  const risks = analysis.riskAssessments || [];
  const readiness = analysis.readiness || {};

  const unresolvedConflicts = conflicts.filter(
    conflict => conflict.status !== "resolved"
  );

  const openRisks = risks.filter(
    risk => !["resolved", "closed"].includes(
      String(risk.status || "").toLowerCase()
    )
  );

  const blockedRequirements = requirements.filter(
    requirement =>
      String(requirement.status || "").toLowerCase() === "blocked" ||
      String(requirement.implementationStatus || "").toLowerCase() === "blocked"
  );

  const requirementsByStatus = {};

  requirements.forEach(requirement => {
    const status = requirement.status || "unknown";

    requirementsByStatus[status] =
      (requirementsByStatus[status] || 0) + 1;
  });

  return {
    hasAnalysis: true,

    analysisDate: analysis.createdAt || null,

    summary: analysis.summary || "No analysis summary available.",

    analysisMode: analysis.analysisMode || "unknown",

    readiness: {
      score: readiness.score ?? null,
      level: readiness.level || "Not calculated",
      dimensions: (readiness.dimensions || []).map(dimension => ({
        key: dimension.key,
        label: dimension.label,
        score: dimension.score,
        weight: dimension.weight
      }))
    },

    requirements: {
      total: requirements.length,
      blocked: blockedRequirements.length,
      byStatus: requirementsByStatus,

      items: requirements.slice(0, 30).map(requirement => ({
        code: requirement.requirementCode,
        title: requirement.title,
        description: requirement.description,
        category: requirement.category,
        status: requirement.status,
        priority: requirement.priority,
        implementationStatus: requirement.implementationStatus,
        confidence: requirement.confidence
      }))
    },

    conflicts: {
      total: conflicts.length,
      unresolved: unresolvedConflicts.length,

      items: conflicts.slice(0, 20).map(conflict => ({
        code: conflict.conflictCode,
        title: conflict.title,
        explanation: conflict.explanation,
        severity: conflict.severity,
        status: conflict.status,
        resolution: conflict.resolution
      }))
    },

    risks: {
      total: risks.length,
      open: openRisks.length,

      items: risks.slice(0, 20).map(risk => ({
        code: risk.riskCode,
        title: risk.title,
        description: risk.description,
        category: risk.category,
        severity: risk.severity,
        likelihood: risk.likelihood,
        impact: risk.impact,
        score: risk.score,
        status: risk.status,
        mitigation: risk.mitigation
      }))
    },

    missingInformation: (analysis.missingInformation || []).slice(0, 20),

    clarificationQuestions: (
      analysis.clarificationQuestions || []
    ).slice(0, 20)
  };
}

function buildProjectContext(project, analysis) {
  return {
    project: {
      id: String(project._id),
      name: getProjectName(project),
      description: project.description || "",
      status: project.status || "Not specified",
      createdAt: project.createdAt || null,
      updatedAt: project.updatedAt || null
    },

    analysis: buildAnalysisSummary(analysis)
  };
}

/**
 * Retrieves project information belonging only to the authenticated user.
 *
 * When projectId is provided, returns that project's detailed context.
 * Otherwise, returns an overview of the user's recent projects.
 */
export async function getProjectCopilotContext(userId, projectId = null) {
  if (!userId) {
    throw new Error("Authenticated user is required.");
  }

  if (projectId) {
    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      throw new Error("Invalid project ID.");
    }

    const project = await Project.findOne({
      _id: projectId,
      createdBy: userId
    }).lean();

    if (!project) {
      throw new Error("Project not found or access denied.");
    }

    const analysis = await Analysis.findOne({
      projectId: project._id,
      owner: userId,
      processingStatus: "completed"
    })
      .sort({ createdAt: -1 })
      .lean();

    return {
      contextType: "single-project",
      project: buildProjectContext(project, analysis)
    };
  }

  const projects = await Project.find({
    createdBy: userId
  })
    .sort({ updatedAt: -1 })
    .limit(10)
    .lean();

  if (!projects.length) {
    return {
      contextType: "project-overview",
      totalProjects: 0,
      projects: []
    };
  }

  const projectIds = projects.map(project => project._id);

  const analyses = await Analysis.find({
    projectId: { $in: projectIds },
    owner: userId,
    processingStatus: "completed"
  })
    .sort({ createdAt: -1 })
    .lean();

  const latestAnalysisByProject = new Map();

  for (const analysis of analyses) {
    const id = String(analysis.projectId);

    if (!latestAnalysisByProject.has(id)) {
      latestAnalysisByProject.set(id, analysis);
    }
  }

  return {
    contextType: "project-overview",
    totalProjects: projects.length,

    projects: projects.map(project =>
      buildProjectContext(
        project,
        latestAnalysisByProject.get(String(project._id))
      )
    )
  };
}
