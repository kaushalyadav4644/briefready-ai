
import mongoose from "mongoose";

const preferencesSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true
    },

    appearance: {
      type: String,
      enum: ["light", "dark", "system"],
      default: "dark"
    },

    density: {
      type: String,
      enum: ["comfortable", "compact"],
      default: "comfortable"
    },

    defaultDashboardView: {
      type: String,
      enum: ["overview", "projects", "analytics"],
      default: "overview"
    },

    defaultAnalysisApproach: {
      type: String,
      enum: ["balanced", "strict", "fast"],
      default: "balanced"
    },

    showWelcomeGuidance: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

const Preferences = mongoose.model(
  "Preferences",
  preferencesSchema
);

export default Preferences;
