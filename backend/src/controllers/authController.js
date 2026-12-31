
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import User from "../models/User.js";

// REGISTER VALIDATION
const registerSchema = z.object({
  name: z.string().trim().min(2).max(60),
  email: z.string().trim().email().max(120),
  password: z.string().min(8).max(72)
});

// LOGIN VALIDATION
const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1)
});

// PROFILE VALIDATION
const profileSchema = z.object({
  name: z.string()
    .trim()
    .min(2, "Name must contain at least 2 characters.")
    .max(60),

  email: z.string()
    .trim()
    .email("Please enter a valid email address.")
    .max(120)
});

// CHANGE PASSWORD VALIDATION
const changePasswordSchema = z.object({
  currentPassword: z.string()
    .min(1, "Current password is required."),

  newPassword: z.string()
    .min(8, "New password must contain at least 8 characters.")
    .max(72, "New password is too long."),

  confirmPassword: z.string()
}).refine(
  (data) => data.newPassword === data.confirmPassword,
  {
    message: "New passwords do not match.",
    path: ["confirmPassword"]
  }
);

// CREATE JWT
const createToken = (userId) => {
  return jwt.sign(
    { userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
};

// COOKIE OPTIONS
const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: "/"
});

// PUBLIC USER DATA
const sendUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  avatar: user.avatar,
  createdAt: user.createdAt
});

// ========================================
// REGISTER
// ========================================

export const register = async (req, res, next) => {
  try {
    const result = registerSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: result.error.issues[0].message
      });
    }

    const { name, email, password } = result.data;
    const normalizedEmail = email.toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists."
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await User.create({
      name,
      email: normalizedEmail,
      passwordHash
    });

    const token = createToken(user._id.toString());

    res.cookie("briefready_token", token, cookieOptions());

    return res.status(201).json({
      success: true,
      message: "Account created successfully.",
      user: sendUser(user)
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This email is already registered."
      });
    }

    next(error);
  }
};

// ========================================
// LOGIN
// ========================================

export const login = async (req, res, next) => {
  try {
    const result = loginSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: result.error.issues[0].message
      });
    }

    const { email, password } = result.data;

    const user = await User.findOne({
      email: email.toLowerCase()
    }).select("+passwordHash");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password."
      });
    }

    const passwordMatches = await bcrypt.compare(
      password,
      user.passwordHash
    );

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password."
      });
    }

    const token = createToken(user._id.toString());

    res.cookie("briefready_token", token, cookieOptions());

    return res.json({
      success: true,
      message: "Login successful.",
      user: sendUser(user)
    });
  } catch (error) {
    next(error);
  }
};

// ========================================
// LOGOUT
// ========================================

export const logout = (req, res) => {
  res.clearCookie("briefready_token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/"
  });

  return res.json({
    success: true,
    message: "Logged out successfully."
  });
};

// ========================================
// GET LOGGED-IN USER
// ========================================

export const getMe = async (req, res) => {
  return res.json({
    success: true,
    user: sendUser(req.user)
  });
};

// ========================================
// UPDATE PROFILE
// ========================================

export const updateProfile = async (req, res, next) => {
  try {
    const result = profileSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: result.error.issues[0].message
      });
    }

    const { name } = result.data;
    const email = result.data.email.toLowerCase();

    const existingUser = await User.findOne({
      email,
      _id: { $ne: req.user._id }
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "This email address is already used by another account."
      });
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      {
        $set: {
          name,
          email
        }
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "User account not found."
      });
    }

    return res.json({
      success: true,
      message: "Profile updated successfully.",
      user: sendUser(updatedUser)
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This email address is already registered."
      });
    }

    next(error);
  }
};

// ========================================
// CHANGE PASSWORD
// ========================================

export const changePassword = async (req, res, next) => {
  try {
    const result = changePasswordSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: result.error.issues[0].message
      });
    }

    const {
      currentPassword,
      newPassword
    } = result.data;

    if (currentPassword === newPassword) {
      return res.status(400).json({
        success: false,
        message: "New password must be different from your current password."
      });
    }

    // Retrieve authenticated user with password hash.
    const user = await User.findById(req.user._id)
      .select("+passwordHash");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User account not found."
      });
    }

    // Verify current password.
    const passwordMatches = await bcrypt.compare(
      currentPassword,
      user.passwordHash
    );

    if (!passwordMatches) {
      return res.status(400).json({
        success: false,
        message: "Your current password is incorrect."
      });
    }

    // Hash the new password.
    const newPasswordHash = await bcrypt.hash(
      newPassword,
      12
    );

    user.passwordHash = newPasswordHash;

    await user.save();

    return res.json({
      success: true,
      message: "Password changed successfully."
    });

  } catch (error) {
    next(error);
  }
};
