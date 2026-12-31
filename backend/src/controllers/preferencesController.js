
import Preferences from "../models/Preferences.js";

const defaultPreferences = {
  appearance: "dark",
  density: "comfortable",
  defaultDashboardView: "overview",
  defaultAnalysisApproach: "balanced",
  showWelcomeGuidance: true
};

// GET USER PREFERENCES
export const getPreferences = async (req, res, next) => {
  try {
    let preferences = await Preferences.findOne({
      user: req.user._id
    });

    if (!preferences) {
      preferences = await Preferences.create({
        user: req.user._id,
        ...defaultPreferences
      });
    }

    res.status(200).json({
      success: true,
      preferences
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE USER PREFERENCES
export const updatePreferences = async (req, res, next) => {
  try {
    const allowedFields = [
      "appearance",
      "density",
      "defaultDashboardView",
      "defaultAnalysisApproach",
      "showWelcomeGuidance"
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid preference fields provided."
      });
    }

    const preferences = await Preferences.findOneAndUpdate(
      { user: req.user._id },
      {
        $set: updates,
        $setOnInsert: {
          user: req.user._id
        }
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );

    res.status(200).json({
      success: true,
      message: "Preferences updated successfully.",
      preferences
    });
  } catch (error) {
    next(error);
  }
};
