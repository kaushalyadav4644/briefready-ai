
import express from "express";

import { protect } from "../middleware/authMiddleware.js";

import {
  reviewTestCase,
  updateTestExecution
} from "../controllers/testCaseController.js";

const router = express.Router();

// Approve or reject test case

router.patch(
  "/:analysisId/:requirementCode/:testCaseCode/review",
  protect,
  reviewTestCase
);

// Update execution status

router.patch(
  "/:analysisId/:requirementCode/:testCaseCode/execution",
  protect,
  updateTestExecution
);

export default router;
