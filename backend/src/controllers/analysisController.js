
import mongoose from "mongoose";

import Project from "../models/Project.js";
import Analysis from "../models/Analysis.js";

import { analyzeRequirements } from "../ai/requirementEngine.js";
import { calculateReadiness } from "../ai/readinessEngine.js";
import { analyzeProjectRisks } from "../ai/riskEngine.js";
import { analyzeProjectScope } from "../ai/scopeGuardEngine.js";

import {
  generateAcceptanceCriteria
} from "../ai/acceptanceCriteriaEngine.js";

import {
  generateTestCases
} from "../ai/testCaseEngine.js";

// ==========================================
// CRITICAL PATH INTELLIGENCE
// ==========================================

const calculateDependencyIntelligence = (nodes, edges) => {
  const nodeIds = nodes.map((node) => node.id);

  const outgoing = new Map();
  const incoming = new Map();

  nodeIds.forEach((id) => {
    outgoing.set(id, []);
    incoming.set(id, []);
  });

  edges.forEach((edge) => {
    if (
      outgoing.has(edge.source) &&
      incoming.has(edge.target)
    ) {
      outgoing.get(edge.source).push(edge.target);
      incoming.get(edge.target).push(edge.source);
    }
  });

  // ==========================================
  // TOPOLOGICAL SORT
  // ==========================================

  const inDegree = new Map();

  nodeIds.forEach((id) => {
    inDegree.set(id, incoming.get(id).length);
  });

  const queue = nodeIds.filter(
    (id) => inDegree.get(id) === 0
  );

  const topologicalOrder = [];

  while (queue.length > 0) {
    const current = queue.shift();

    topologicalOrder.push(current);

    for (const next of outgoing.get(current)) {
      const updatedDegree = inDegree.get(next) - 1;

      inDegree.set(next, updatedDegree);

      if (updatedDegree === 0) {
        queue.push(next);
      }
    }
  }

  // A cycle exists if not all nodes were processed.

  const hasCycles =
    topologicalOrder.length !== nodeIds.length;

  // ==========================================
  // DEPENDENCY DEPTH
  // ==========================================

  const longestFromStart = new Map();

  nodeIds.forEach((id) => {
    longestFromStart.set(id, 0);
  });

  if (!hasCycles) {
    for (const current of topologicalOrder) {
      for (const next of outgoing.get(current)) {
        const nextDepth =
          longestFromStart.get(current) + 1;

        longestFromStart.set(
          next,
          Math.max(
            longestFromStart.get(next),
            nextDepth
          )
        );
      }
    }
  }

  // ==========================================
  // LONGEST PATH FROM EACH NODE TO END
  // ==========================================

  const longestToEnd = new Map();

  nodeIds.forEach((id) => {
    longestToEnd.set(id, 0);
  });

  if (!hasCycles) {
    for (
      let index = topologicalOrder.length - 1;
      index >= 0;
      index--
    ) {
      const current = topologicalOrder[index];

      for (const next of outgoing.get(current)) {
        longestToEnd.set(
          current,
          Math.max(
            longestToEnd.get(current),
            1 + longestToEnd.get(next)
          )
        );
      }
    }
  }

  // ==========================================
  // CRITICAL PATH LENGTH
  // ==========================================

  let criticalPathLength = 0;

  if (!hasCycles && nodeIds.length > 0) {
    criticalPathLength = Math.max(
      ...nodeIds.map(
        (id) => longestFromStart.get(id) + 1
      )
    );
  }

  // ==========================================
  // IDENTIFY CRITICAL PATH NODES
  // ==========================================

  const criticalPathNodeIds = new Set();

  if (!hasCycles && criticalPathLength > 0) {
    nodeIds.forEach((id) => {
      const pathLength =
        longestFromStart.get(id) +
        longestToEnd.get(id) +
        1;

      if (pathLength === criticalPathLength) {
        criticalPathNodeIds.add(id);
      }
    });
  }

  // ==========================================
  // TRANSITIVE DOWNSTREAM IMPACT
  // ==========================================

  const downstreamImpact = new Map();

  nodeIds.forEach((startId) => {
    const visited = new Set();
    const pending = [...outgoing.get(startId)];

    while (pending.length > 0) {
      const current = pending.shift();

      if (visited.has(current)) continue;

      visited.add(current);

      const children = outgoing.get(current) || [];

      children.forEach((child) => {
        if (!visited.has(child)) {
          pending.push(child);
        }
      });
    }

    downstreamImpact.set(startId, visited);
  });

  // ==========================================
  // BLOCKED CHAIN DETECTION
  // ==========================================

  const blockedNodeIds = new Set(
    nodes
      .filter(
        (node) =>
          node.data.status === "blocked" ||
          node.data.originalStatus === "missing" ||
          node.data.originalStatus === "conflicting"
      )
      .map((node) => node.id)
  );

  const blockedChainNodeIds = new Set();

  blockedNodeIds.forEach((blockedId) => {
    const affected = downstreamImpact.get(blockedId);

    if (!affected) return;

    affected.forEach((id) => {
      blockedChainNodeIds.add(id);
    });
  });

  // ==========================================
  // NODE INTELLIGENCE
  // ==========================================

  const enhancedNodes = nodes.map((node) => {
    const upstreamIds = incoming.get(node.id) || [];
    const downstreamIds = outgoing.get(node.id) || [];

    const affectedIds =
      downstreamImpact.get(node.id) || new Set();

    const isOwnCritical =
      blockedNodeIds.has(node.id);

    const hasCriticalUpstream =
      upstreamIds.some((id) => blockedNodeIds.has(id));

    const isCriticalPath =
      criticalPathNodeIds.has(node.id);

    const isInBlockedChain =
      blockedChainNodeIds.has(node.id);

    let dependencyExplanation =
      "No direct dependency relationship identified.";

    if (upstreamIds.length > 0) {
      dependencyExplanation =
        `This requirement depends on ${upstreamIds.length} upstream requirement(s).`;
    }

    if (downstreamIds.length > 0) {
      dependencyExplanation +=
        ` It directly affects ${downstreamIds.length} downstream requirement(s).`;
    }

    if (isOwnCritical) {
      dependencyExplanation =
        "This requirement is blocked, missing, or conflicting and requires attention.";
    } else if (hasCriticalUpstream) {
      dependencyExplanation +=
        " At least one direct prerequisite is blocked or conflicting.";
    }

    if (isCriticalPath && !hasCycles) {
      dependencyExplanation +=
        " This requirement belongs to a longest dependency path.";
    }

    if (isInBlockedChain) {
      dependencyExplanation +=
        " This requirement is downstream of a blocked requirement.";
    }

    return {
      ...node,

      data: {
        ...node.data,

        upstreamCount: upstreamIds.length,

        downstreamCount: downstreamIds.length,

        impactCount: downstreamIds.length,

        downstreamImpactCount: affectedIds.size,

        dependencyDepth:
          hasCycles
            ? null
            : longestFromStart.get(node.id) + 1,

        isCriticalPath,

        isCriticalDependency:
          isOwnCritical ||
          hasCriticalUpstream ||
          isCriticalPath,

        isInBlockedChain,

        dependencyExplanation,

        upstreamRequirements: upstreamIds
          .map((id) => {
            const dependency = nodes.find(
              (item) => item.id === id
            );

            if (!dependency) return null;

            return {
              id: dependency.id,
              code: dependency.data.code,
              label: dependency.data.label,
              status: dependency.data.status
            };
          })
          .filter(Boolean),

        downstreamRequirements: downstreamIds
          .map((id) => {
            const dependency = nodes.find(
              (item) => item.id === id
            );

            if (!dependency) return null;

            return {
              id: dependency.id,
              code: dependency.data.code,
              label: dependency.data.label,
              status: dependency.data.status
            };
          })
          .filter(Boolean)
      }
    };
  });

  // ==========================================
  // EDGE INTELLIGENCE
  // ==========================================

  const enhancedEdges = edges.map((edge) => {
    const isCriticalPathEdge =
      !hasCycles &&
      criticalPathNodeIds.has(edge.source) &&
      criticalPathNodeIds.has(edge.target) &&
      longestFromStart.get(edge.source) + 1 +
        longestToEnd.get(edge.target) ===
        criticalPathLength - 1;

    return {
      ...edge,

      data: {
        ...edge.data,

        isCriticalPath: isCriticalPathEdge
      },

      style: {
        stroke: isCriticalPathEdge
          ? "#EF4444"
          : "#A78BFA",

        strokeWidth: isCriticalPathEdge ? 3 : 2
      },

      animated: isCriticalPathEdge || edge.animated
    };
  });

  // ==========================================
  // FINAL SUMMARY
  // ==========================================

  return {
    nodes: enhancedNodes,

    edges: enhancedEdges,

    intelligenceSummary: {
      criticalPathLength:
        hasCycles ? 0 : criticalPathLength,

      criticalPathNodes:
        hasCycles ? 0 : criticalPathNodeIds.size,

      maximumDependencyDepth:
        hasCycles || nodeIds.length === 0
          ? 0
          : Math.max(
              ...nodeIds.map(
                (id) => longestFromStart.get(id) + 1
              )
            ),

      blockedRequirements: blockedNodeIds.size,

      blockedChainRequirements:
        blockedChainNodeIds.size,

      affectedRequirements:
        enhancedNodes.filter(
          (node) =>
            node.data.downstreamImpactCount > 0
        ).length,

      criticalDependencies:
        enhancedNodes.filter(
          (node) => node.data.isCriticalDependency
        ).length,

      hasCycles,

      criticalPathAvailable: !hasCycles
    }
  };
};

// ==========================================
// POST /api/analysis
// CREATE NEW ANALYSIS
// ==========================================

export const createAnalysis = async (req, res) => {
  try {
    const {
      projectId,
      content,
      inputType = "pasted_text"
    } = req.body || {};

    if (!mongoose.isValidObjectId(projectId)) {
      return res.status(400).json({
        message: "Please select a valid project."
      });
    }

    if (
      typeof content !== "string" ||
      content.trim().length < 20
    ) {
      return res.status(400).json({
        message:
          "Please provide at least 20 characters of client communication."
      });
    }

    if (content.length > 100000) {
      return res.status(413).json({
        message: "Input cannot exceed 100,000 characters."
      });
    }

    if (!["pasted_text", "text_file"].includes(inputType)) {
      return res.status(400).json({
        message: "Unsupported input type."
      });
    }

    const cleanContent = content.trim();

    const project = await Project.findOne({
      _id: projectId,
      createdBy: req.user._id
    });

    if (!project) {
      return res.status(404).json({
        message: "Project not found or access denied."
      });
    }

    // REQUIREMENT ANALYSIS

    const result = analyzeRequirements(cleanContent);

    if (!result || !Array.isArray(result.requirements)) {
      throw new Error(
        "Requirement analysis returned an invalid result."
      );
    }

    const conflicts = Array.isArray(result.conflicts)
      ? result.conflicts
      : [];

    // ACCEPTANCE CRITERIA

    const requirementsWithCriteria =
      result.requirements.map((requirement) => {
        const generated = generateAcceptanceCriteria([
          requirement
        ]);

        if (
          !Array.isArray(generated) ||
          !generated[0] ||
          !Array.isArray(generated[0].acceptanceCriteria)
        ) {
          throw new Error(
            `Could not generate acceptance criteria for ${requirement.requirementCode || "requirement"}.`
          );
        }

        return {
          ...requirement,
          acceptanceCriteria:
            generated[0].acceptanceCriteria
        };
      });

    // TEST CASES

    const testCaseResults = generateTestCases(
      requirementsWithCriteria
    );

    if (!Array.isArray(testCaseResults)) {
      throw new Error(
        "Test case generation returned an invalid result."
      );
    }

    const testCaseMap = new Map(
      testCaseResults.map((item) => [
        item.requirementCode,
        item.testCases
      ])
    );

    const requirementsWithTraceability =
      requirementsWithCriteria.map((requirement) => ({
        ...requirement,

        testCases:
          testCaseMap.get(
            requirement.requirementCode || ""
          ) || [],

        implementationStatus: "not_started"
      }));

    // READINESS

    const readiness = calculateReadiness({
      originalInput: cleanContent,

      extractedRequirements:
        requirementsWithTraceability,

      detectedConflicts: conflicts,

      missingInformation:
        result.missingInformation || []
    });

    // RISK INTELLIGENCE

    const riskResult = analyzeProjectRisks(cleanContent);

    if (
      !riskResult ||
      !Array.isArray(riskResult.riskAssessments)
    ) {
      throw new Error(
        "Risk analysis returned an invalid result."
      );
    }

    // SCOPE GUARD

    const scopeItems = analyzeProjectScope(
      project,
      requirementsWithTraceability
    );

    if (!Array.isArray(scopeItems)) {
      throw new Error(
        "Scope Guard returned an invalid result."
      );
    }

    // ACCEPTANCE SUMMARY

    const allCriteria = requirementsWithTraceability.flatMap(
      (requirement) =>
        requirement.acceptanceCriteria || []
    );

    const acceptanceSummary = {
      totalRequirements:
        requirementsWithTraceability.length,

      totalCriteria: allCriteria.length,

      generated: allCriteria.filter(
        (item) => item.status === "generated"
      ).length,

      approved: allCriteria.filter(
        (item) => item.status === "approved"
      ).length,

      rejected: allCriteria.filter(
        (item) => item.status === "rejected"
      ).length,

      requirementsWithoutCriteria:
        requirementsWithTraceability.filter(
          (item) =>
            !item.acceptanceCriteria ||
            item.acceptanceCriteria.length === 0
        ).length
    };

    // TEST CASE SUMMARY

    const allTestCases =
      requirementsWithTraceability.flatMap(
        (requirement) => requirement.testCases || []
      );

    const testCaseSummary = {
      totalRequirements:
        requirementsWithTraceability.length,

      totalTestCases: allTestCases.length,

      positive: allTestCases.filter(
        (item) => item.type === "positive"
      ).length,

      negative: allTestCases.filter(
        (item) => item.type === "negative"
      ).length,

      validation: allTestCases.filter(
        (item) => item.type === "validation"
      ).length,

      security: allTestCases.filter(
        (item) => item.type === "security"
      ).length,

      performance: allTestCases.filter(
        (item) => item.type === "performance"
      ).length,

      notRun: allTestCases.filter(
        (item) => item.executionStatus === "not_run"
      ).length
    };

    // SAVE ANALYSIS

    const analysis = await Analysis.create({
      projectId: project._id,

      owner: req.user._id,

      originalInput: cleanContent,

      inputType,

      summary: result.summary || "",

      extractedRequirements:
        requirementsWithTraceability,

      detectedConflicts: conflicts,

      missingInformation:
        result.missingInformation || [],

      clarificationQuestions:
        result.clarificationQuestions || [],

      clarificationResponses: [],

      risks: riskResult.risks || [],

      riskAssessments:
        riskResult.riskAssessments,

      scopeItems,

      readiness,

      analysisMode:
        result.analysisMode || "deterministic_fallback",

      processingStatus: "completed"
    });

    // SCOPE SUMMARY

    const scopeSummary = {
      total: scopeItems.length,

      inScope: scopeItems.filter(
        (item) => item.scopeStatus === "in_scope"
      ).length,

      outOfScope: scopeItems.filter(
        (item) => item.scopeStatus === "out_of_scope"
      ).length,

      needsReview: scopeItems.filter(
        (item) => item.scopeStatus === "needs_review"
      ).length
    };

    return res.status(201).json({
      success: true,

      message: "Analysis completed successfully.",

      analysis,

      riskSummary: riskResult.riskSummary,

      scopeSummary,

      acceptanceSummary,

      testCaseSummary
    });

  } catch (error) {
    console.error("Analysis creation error:", error);

    return res.status(500).json({
      success: false,

      message:
        error.message ||
        "Could not analyze the supplied communication."
    });
  }
};

// ==========================================
// GET /api/analysis/:id
// GET SINGLE ANALYSIS
// ==========================================

export const getAnalysisById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid analysis ID."
      });
    }

    const analysis = await Analysis.findOne({
      _id: id,
      owner: req.user._id
    }).populate(
      "projectId",
      "title clientName"
    );

    if (!analysis) {
      return res.status(404).json({
        message: "Analysis not found."
      });
    }

    return res.status(200).json({
      success: true,
      analysis
    });

  } catch (error) {
    console.error("Get analysis error:", error);

    return res.status(500).json({
      message: "Could not load analysis."
    });
  }
};

// ==========================================
// GET PROJECT ANALYSIS HISTORY
// ==========================================

export const getProjectAnalyses = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid project ID."
      });
    }

    const project = await Project.findOne({
      _id: id,
      createdBy: req.user._id
    });

    if (!project) {
      return res.status(404).json({
        message: "Project not found."
      });
    }

    const analyses = await Analysis.find({
      projectId: project._id,
      owner: req.user._id
    })
      .select("-originalInput")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,

      count: analyses.length,

      analyses
    });

  } catch (error) {
    console.error("Analysis history error:", error);

    return res.status(500).json({
      message: "Could not load analysis history."
    });
  }
};

// ==========================================
// GET PROJECT REQUIREMENT DEPENDENCY GRAPH
// GET /api/analysis/project/:id/dependency-graph
// ==========================================

export const getProjectDependencyGraph = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID."
      });
    }

    // VERIFY PROJECT OWNERSHIP

    const project = await Project.findOne({
      _id: id,
      createdBy: req.user._id
    }).select("_id title");

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found or access denied."
      });
    }

    // FETCH LATEST COMPLETED ANALYSIS

    const analysis = await Analysis.findOne({
      projectId: project._id,
      owner: req.user._id,
      processingStatus: "completed"
    }).sort({ createdAt: -1 });

    if (!analysis) {
      return res.status(200).json({
        success: true,

        project: {
          id: project._id,
          title: project.title
        },

        nodes: [],
        edges: [],

        summary: {
          totalRequirements: 0,
          confirmed: 0,
          unclear: 0,
          conflicting: 0,
          inferredDependencies: 0
        },

        intelligenceSummary: {
          criticalPathLength: 0,
          criticalPathNodes: 0,
          maximumDependencyDepth: 0,
          blockedRequirements: 0,
          blockedChainRequirements: 0,
          affectedRequirements: 0,
          criticalDependencies: 0,
          hasCycles: false,
          criticalPathAvailable: true
        },

        message:
          "No completed analysis found for this project."
      });
    }

    // ==========================================
    // CREATE GRAPH NODES
    // ==========================================

    const requirements =
      analysis.extractedRequirements || [];

    const nodes = requirements.map(
      (requirement, index) => {
        const statusMap = {
          confirmed: "completed",
          unclear: "pending",
          missing: "blocked",
          conflicting: "blocked",
          "ai suggested": "pending"
        };

        return {
          id:
            requirement.requirementCode ||
            `REQ-${index + 1}`,

          type: "requirement",

          position: {
            x: 100 + (index % 3) * 340,
            y: 100 + Math.floor(index / 3) * 250
          },

          data: {
            code:
              requirement.requirementCode ||
              `REQ-${index + 1}`,

            label:
              requirement.title || "Untitled requirement",

            description:
              requirement.description || "",

            type:
              requirement.category || "functional",

            status:
              statusMap[requirement.status] || "pending",

            originalStatus: requirement.status,

            priority: requirement.priority,

            confidence: requirement.confidence,

            implementationStatus:
              requirement.implementationStatus ||
              "not_started",

            evidenceType:
              requirement.evidence?.type || "none",

            acceptanceCriteriaCount:
              requirement.acceptanceCriteria?.length || 0,

            testCasesCount:
              requirement.testCases?.length || 0
          }
        };
      }
    );

    // ==========================================
    // DETECT EXPLICIT DEPENDENCIES
    // ==========================================

    const edges = [];

    const requirementCodes = requirements
      .map((item) => item.requirementCode)
      .filter(Boolean);

    requirements.forEach((requirement) => {
      const currentCode = requirement.requirementCode;

      if (!currentCode) return;

      const text = [
        requirement.title || "",
        requirement.description || ""
      ].join(" ");

      requirementCodes.forEach((referencedCode) => {
        if (referencedCode === currentCode) return;

        const escapedCode = referencedCode.replace(
          /[.*+?^${}()|[\]\\]/g,
          "\\$&"
        );

        const codePattern = new RegExp(
          `\\b${escapedCode}\\b`,
          "i"
        );

        if (!codePattern.test(text)) return;

        const dependencyPattern =
          /\b(depends on|dependent on|requires|prerequisite|must be completed before|blocked by)\b/i;

        if (!dependencyPattern.test(text)) return;

        const edgeId =
          `${referencedCode}-${currentCode}`;

        // Prevent duplicate edges.

        if (
          edges.some((edge) => edge.id === edgeId)
        ) {
          return;
        }

        edges.push({
          id: edgeId,

          source: referencedCode,

          target: currentCode,

          label: "Inferred dependency",

          animated: true,

          type: "smoothstep",

          data: {
            relationship: "inferred",

            explanation:
              `${currentCode} references ${referencedCode} in dependency-related text.`
          },

          style: {
            stroke: "#A78BFA",
            strokeWidth: 2
          }
        });
      });
    });

    // ==========================================
    // CALCULATE CRITICAL PATH INTELLIGENCE
    // ==========================================

    const intelligence =
      calculateDependencyIntelligence(
        nodes,
        edges
      );

    // ==========================================
    // GRAPH SUMMARY
    // ==========================================

    const summary = {
      totalRequirements: requirements.length,

      confirmed: requirements.filter(
        (item) => item.status === "confirmed"
      ).length,

      unclear: requirements.filter(
        (item) => item.status === "unclear"
      ).length,

      conflicting: requirements.filter(
        (item) => item.status === "conflicting"
      ).length,

      inferredDependencies: edges.length
    };

    // ==========================================
    // RETURN GRAPH
    // ==========================================

    return res.status(200).json({
      success: true,

      project: {
        id: project._id,
        title: project.title
      },

      analysisId: analysis._id,

      nodes: intelligence.nodes,

      edges: intelligence.edges,

      summary,

      intelligenceSummary:
        intelligence.intelligenceSummary,

      message:
        "Requirement dependency intelligence generated successfully."
    });

  } catch (error) {
    console.error(
      "Dependency graph intelligence error:",
      error
    );

    return res.status(500).json({
      success: false,

      message:
        "Could not generate requirement dependency intelligence."
    });
  }
};
