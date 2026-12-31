
import express from "express";

import { protect } from "../middleware/authMiddleware.js";

import {
  updateScopeStatus
} from "../controllers/scopeController.js";

const router = express.Router();

// ==========================================
// UPDATE SCOPE REVIEW STATUS
// ==========================================

// PATCH /api/scope/:analysisId/:scopeCode

router.patch(
  "/:analysisId/:scopeCode",
  protect,
  updateScopeStatus
);

export default router;
