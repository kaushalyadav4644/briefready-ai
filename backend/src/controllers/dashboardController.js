
import Project from "../models/Project.js";
import Analysis from "../models/Analysis.js";

// GET /api/dashboard/stats
// Return real statistics for the authenticated user's workspace.

export const getDashboardStats = async (req, res) => {
  try {
    const userId = req.user._id;

    const [totalProjects, analysisStats] = await Promise.all([
      Project.countDocuments({ createdBy: userId }),

      Analysis.aggregate([
        {
          $match: {
            owner: userId
          }
        },
        {
          $group: {
            _id: null,

            totalAnalyses: {
              $sum: 1
            },

            totalRequirements: {
              $sum: {
                $size: {
                  $ifNull: ["$extractedRequirements", []]
                }
              }
            },

            openConflicts: {
              $sum: {
                $size: {
                  $filter: {
                    input: {
                      $ifNull: ["$detectedConflicts", []]
                    },
                    as: "conflict",
                    cond: {
                      $ne: ["$$conflict.status", "resolved"]
                    }
                  }
                }
              }
            },

            openRisks: {
              $sum: {
                $size: {
                  $filter: {
                    input: {
                      $ifNull: ["$riskAssessments", []]
                    },
                    as: "risk",
                    cond: {
                      $ne: ["$$risk.status", "resolved"]
                    }
                  }
                }
              }
            },

            criticalRisks: {
              $sum: {
                $size: {
                  $filter: {
                    input: {
                      $ifNull: ["$riskAssessments", []]
                    },
                    as: "risk",
                    cond: {
                      $and: [
                        {
                          $eq: ["$$risk.severity", "critical"]
                        },
                        {
                          $ne: ["$$risk.status", "resolved"]
                        }
                      ]
                    }
                  }
                }
              }
            },

            averageReadiness: {
              $avg: "$readiness.score"
            }
          }
        }
      ])
    ]);

    const result = analysisStats[0] || {};

    return res.status(200).json({
      success: true,
      stats: {
        totalProjects,
        totalAnalyses: result.totalAnalyses || 0,
        totalRequirements: result.totalRequirements || 0,
        openConflicts: result.openConflicts || 0,
        openRisks: result.openRisks || 0,
        criticalRisks: result.criticalRisks || 0,
        averageReadiness: Math.round(
          result.averageReadiness || 0
        )
      }
    });
  } catch (error) {
    console.error("Dashboard statistics error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not load dashboard statistics."
    });
  }
};
