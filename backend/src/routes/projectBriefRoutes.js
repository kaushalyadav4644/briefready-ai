
import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  getProjectBrief
} from "../controllers/projectBriefController.js";

const router = express.Router();

// GET PROJECT BRIEF
router.get(
  "/:analysisId",
  protect,
  getProjectBrief
);

export default router;
