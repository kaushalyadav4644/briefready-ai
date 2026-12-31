
import express from "express";

import { protect } from "../middleware/authMiddleware.js";

import {
  updateImplementationStatus
} from "../controllers/implementationController.js";

const router = express.Router();

router.patch(
  "/:analysisId/:requirementCode",
  protect,
  updateImplementationStatus
);

export default router;
