
import express from "express";

import {
  register,
  login,
  logout,
  getMe,
  updateProfile,
  changePassword
} from "../controllers/authController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// ========================================
// AUTHENTICATION ROUTES
// ========================================

// Register
router.post("/register", register);

// Login
router.post("/login", login);

// Logout
router.post("/logout", logout);

// Get logged-in user
router.get("/me", protect, getMe);

// ========================================
// PROFILE SETTINGS
// ========================================

// Update name and email
router.put("/profile", protect, updateProfile);

// ========================================
// ACCOUNT & SECURITY
// ========================================

// Change password
router.put("/change-password", protect, changePassword);

export default router;
