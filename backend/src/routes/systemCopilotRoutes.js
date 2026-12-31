
import express from "express";
import rateLimit from "express-rate-limit";

import { protect } from "../middleware/authMiddleware.js";

import {
  chatWithSystemCopilot,
  getCopilotProjects
} from "../controllers/systemCopilotController.js";

const router = express.Router();

const copilotLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many chatbot requests. Please try again later."
  }
});

// Load projects for the chatbot selector
router.get("/projects", protect, copilotLimiter, getCopilotProjects);

// Chat with system copilot
router.post("/", protect, copilotLimiter, chatWithSystemCopilot);

export default router;
