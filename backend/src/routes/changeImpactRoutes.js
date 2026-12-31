
import express from "express";

import { protect } from "../middleware/authMiddleware.js";

import {
  createChangeImpactReport,
  getChangeImpactReports
} from "../controllers/changeImpactController.js";

const router = express.Router();

router.post("/:analysisId", protect, createChangeImpactReport);

router.get("/:analysisId", protect, getChangeImpactReports);

export default router;
