
import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  saveClarificationAnswer
} from "../controllers/clarificationController.js";

const router = express.Router();

// All clarification routes require authentication
router.use(protect);

// Save or update a clarification answer
router.patch(
  "/:analysisId/answer",
  saveClarificationAnswer
);

export default router;
