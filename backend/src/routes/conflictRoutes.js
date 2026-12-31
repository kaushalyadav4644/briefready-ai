
import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { resolveConflict } from "../controllers/conflictController.js";

const router = express.Router();

router.use(protect);

router.patch(
  "/:analysisId/:conflictCode/resolve",
  resolveConflict
);

export default router;
