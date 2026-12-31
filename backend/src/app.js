
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";

// ==========================================
// ROUTE IMPORTS
// ==========================================

import authRoutes from "./routes/authRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import analysisRoutes from "./routes/analysisRoutes.js";
import conflictRoutes from "./routes/conflictRoutes.js";
import clarificationRoutes from "./routes/clarificationRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import riskRoutes from "./routes/riskRoutes.js";
import scopeRoutes from "./routes/scopeRoutes.js";
import projectBriefRoutes from "./routes/projectBriefRoutes.js";
import testCaseRoutes from "./routes/testCaseRoutes.js";
import implementationRoutes from "./routes/implementationRoutes.js";
import changeImpactRoutes from "./routes/changeImpactRoutes.js";
import preferencesRoutes from "./routes/preferencesRoutes.js";
import systemCopilotRoutes from "./routes/systemCopilotRoutes.js";
// ==========================================
// INITIALIZE EXPRESS
// ==========================================

const app = express();

// ==========================================
// SECURITY HEADERS
// ==========================================

app.use(helmet());

// ==========================================
// FRONTEND CONNECTION
// ==========================================

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true
  })
);

// ==========================================
// REQUEST PARSING
// ==========================================

app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

// ==========================================
// API RATE LIMITING
// ==========================================

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: "draft-8",
  legacyHeaders: false
});

app.use("/api", apiLimiter);

// ==========================================
// API WELCOME
// ==========================================

app.get("/api", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to BriefReady AI API"
  });
});

// ==========================================
// HEALTH CHECK
// ==========================================

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    server: "running",
    database: "check server terminal for connection status"
  });
});

// ==========================================
// AUTHENTICATION
// ==========================================

app.use("/api/auth", authRoutes);

// ==========================================
// PROJECT MANAGEMENT
// ==========================================

app.use("/api/projects", projectRoutes);

// ==========================================
// DASHBOARD STATISTICS
// ==========================================

app.use("/api/dashboard", dashboardRoutes);

// ==========================================
// ANALYSIS AND INTELLIGENCE
// ==========================================

app.use("/api/analysis", analysisRoutes);

app.use("/api/conflicts", conflictRoutes);

app.use("/api/clarifications", clarificationRoutes);

app.use("/api/scope", scopeRoutes);

app.use("/api/briefs", projectBriefRoutes);

app.use("/api/test-cases", testCaseRoutes);

// ==========================================
// IMPLEMENTATION TRACKING
// ==========================================

app.use("/api/implementation", implementationRoutes);

// ==========================================
// RISK MANAGEMENT
// ==========================================

app.use("/api/risks", riskRoutes);

app.use("/api/change-impact", changeImpactRoutes);

app.use("/api/preferences", preferencesRoutes);
app.use("/api/system-copilot", systemCopilotRoutes);
// ==========================================
// 404 HANDLER
// ==========================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found."
  });
});

// ==========================================
// GLOBAL ERROR HANDLER
// ==========================================

app.use((error, req, res, next) => {
  console.error("Server error:", error);

  if (res.headersSent) {
    return next(error);
  }

  res.status(error.status || 500).json({
    success: false,
    message:
      error.status && error.status < 500
        ? error.message
        : "Something went wrong on the server."
  });
});

// ==========================================
// EXPORT APP
// ==========================================

export default app;
