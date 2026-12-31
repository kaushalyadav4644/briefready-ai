
import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { updateRiskStatus } from "../controllers/riskController.js";

const router = express.Router();

// Update risk status and review note
// PATCH /api/risks/:analysisId/:riskCode/status

router.patch(
  "/:analysisId/:riskCode/status",
  protect,
  updateRiskStatus
);

export default router;
