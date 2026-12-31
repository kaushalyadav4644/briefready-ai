
import express from "express";

import {
  createAnalysis,
  getAnalysisById,
  getProjectAnalyses,
  getProjectDependencyGraph
} from "../controllers/analysisController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Protect all analysis routes
router.use(protect);

// Create new analysis
router.post("/", createAnalysis);

// Get project dependency graph
// Keep this before the generic /:id route.
router.get(
  "/project/:id/dependency-graph",
  getProjectDependencyGraph
);

// Get project analysis history
router.get(
  "/project/:id/history",
  getProjectAnalyses
);

// Get single analysis
router.get("/:id", getAnalysisById);

export default router;
