
import mongoose from "mongoose";

// ==========================================
// ACCEPTANCE CRITERIA SCHEMA
// ==========================================

const acceptanceCriteriaSchema = new mongoose.Schema(
  {
    criterionCode: {
      type: String,
      required: true,
      trim: true
    },

    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000
    },

    type: {
      type: String,
      enum: [
        "functional",
        "validation",
        "negative",
        "security",
        "performance"
      ],
      default: "functional"
    },

    status: {
      type: String,
      enum: ["generated", "approved", "rejected"],
      default: "generated"
    },

    confidence: {
      type: Number,
      min: 0,
      max: 1,
      default: 0.5
    },

    reviewNote: {
      type: String,
      default: "",
      trim: true,
      maxlength: 2000
    },

    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },

    reviewedAt: {
      type: Date,
      default: null
    }
  },
  { _id: false }
);

// ==========================================
// TEST CASE SCHEMA
// ==========================================

const testCaseSchema = new mongoose.Schema(
  {
    testCaseCode: {
      type: String,
      required: true,
      trim: true
    },

    acceptanceCriterionCode: {
      type: String,
      default: "",
      trim: true
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200
    },

    description: {
      type: String,
      default: "",
      maxlength: 1000
    },

    steps: {
      type: [String],
      default: []
    },

    expectedResult: {
      type: String,
      default: "",
      maxlength: 1000
    },

    type: {
      type: String,
      enum: [
        "positive",
        "negative",
        "validation",
        "security",
        "performance"
      ],
      default: "positive"
    },

    status: {
      type: String,
      enum: ["generated", "approved", "rejected"],
      default: "generated"
    },

    executionStatus: {
      type: String,
      enum: [
        "not_run",
        "passed",
        "failed",
        "blocked"
      ],
      default: "not_run"
    },

    reviewNote: {
      type: String,
      default: "",
      trim: true,
      maxlength: 2000
    },

    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },

    reviewedAt: {
      type: Date,
      default: null
    },

    executedAt: {
      type: Date,
      default: null
    },

    executedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    }
  },
  { _id: false }
);

// ==========================================
// REQUIREMENT SCHEMA
// ==========================================

const requirementSchema = new mongoose.Schema(
  {
    requirementCode: {
      type: String,
      required: true,
      trim: true
    },

    title: {
      type: String,
      required: true,
      trim: true
    },

    description: {
      type: String,
      default: ""
    },

    category: {
      type: String,
      enum: [
        "functional",
        "non-functional",
        "security",
        "performance",
        "integration",
        "business",
        "technical",
        "user experience"
      ],
      default: "functional"
    },

    status: {
      type: String,
      enum: [
        "confirmed",
        "unclear",
        "missing",
        "conflicting",
        "ai suggested"
      ],
      default: "ai suggested"
    },

    priority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium"
    },

    evidence: {
      quote: {
        type: String,
        default: ""
      },

      type: {
        type: String,
        enum: ["direct", "partial", "inferred", "none"],
        default: "none"
      }
    },

    confidence: {
      type: Number,
      min: 0,
      max: 1,
      default: 0.5
    },

    // ======================================
    // ACCEPTANCE CRITERIA
    // ======================================

    acceptanceCriteria: {
      type: [acceptanceCriteriaSchema],
      default: []
    },

    // ======================================
    // TEST CASES
    // ======================================

    testCases: {
      type: [testCaseSchema],
      default: []
    },

    // ======================================
    // IMPLEMENTATION TRACKING
    // ======================================

    implementationStatus: {
      type: String,
      enum: [
        "not_started",
        "in_progress",
        "completed",
        "blocked"
      ],
      default: "not_started"
    },

    implementationNote: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: ""
    },

    implementationUpdatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },

    implementationUpdatedAt: {
      type: Date,
      default: null
    }
  },
  { _id: false }
);

// ==========================================
// CONFLICT SCHEMA
// ==========================================

const conflictSchema = new mongoose.Schema(
  {
    conflictCode: {
      type: String,
      default: ""
    },

    title: {
      type: String,
      required: true
    },

    explanation: {
      type: String,
      required: true
    },

    severity: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium"
    },

    requirementA: {
      type: String,
      default: ""
    },

    requirementB: {
      type: String,
      default: ""
    },

    suggestedQuestion: {
      type: String,
      default: ""
    },

    status: {
      type: String,
      enum: ["unresolved", "resolved"],
      default: "unresolved"
    },

    confidence: {
      type: Number,
      min: 0,
      max: 1,
      default: 0.5
    },

    resolutionNote: {
      type: String,
      default: "",
      maxlength: 1000
    },

    resolvedAt: {
      type: Date,
      default: null
    },

    resolvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    }
  },
  { _id: false }
);

// ==========================================
// CLARIFICATION RESPONSE SCHEMA
// ==========================================

const clarificationResponseSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: true,
      trim: true
    },

    answer: {
      type: String,
      default: "",
      trim: true,
      maxlength: 2000
    },

    status: {
      type: String,
      enum: ["pending", "answered"],
      default: "pending"
    },

    answeredAt: {
      type: Date,
      default: null
    },

    answeredBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    }
  },
  { _id: false }
);

// ==========================================
// READINESS DIMENSION SCHEMA
// ==========================================

const readinessDimensionSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true
    },

    label: {
      type: String,
      required: true
    },

    score: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },

    weight: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    }
  },
  { _id: false }
);

// ==========================================
// RISK INTELLIGENCE SCHEMA
// ==========================================

const riskSchema = new mongoose.Schema(
  {
    riskCode: {
      type: String,
      required: true
    },

    title: {
      type: String,
      required: true,
      trim: true
    },

    description: {
      type: String,
      default: ""
    },

    category: {
      type: String,
      enum: [
        "security",
        "performance",
        "scope",
        "integration",
        "delivery",
        "compliance",
        "data",
        "usability",
        "operational",
        "other"
      ],
      default: "other"
    },

    likelihood: {
      type: Number,
      min: 1,
      max: 5,
      default: 3
    },

    impact: {
      type: Number,
      min: 1,
      max: 5,
      default: 3
    },

    score: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },

    severity: {
      type: String,
      enum: ["low", "medium", "high", "critical"],
      default: "medium"
    },

    explanation: {
      type: String,
      default: ""
    },

    mitigation: {
      type: String,
      default: ""
    },

    sourceEvidence: {
      type: String,
      default: ""
    },

    status: {
      type: String,
      enum: [
        "open",
        "mitigating",
        "accepted",
        "resolved"
      ],
      default: "open"
    },

    reviewNote: {
      type: String,
      default: "",
      trim: true,
      maxlength: 2000
    },

    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },

    reviewedAt: {
      type: Date,
      default: null
    }
  },
  { _id: false }
);

// ==========================================
// SCOPE GUARD SCHEMA
// ==========================================

const scopeItemSchema = new mongoose.Schema(
  {
    scopeCode: {
      type: String,
      required: true,
      trim: true
    },

    requirementCode: {
      type: String,
      default: ""
    },

    title: {
      type: String,
      required: true,
      trim: true
    },

    description: {
      type: String,
      default: ""
    },

    sourceEvidence: {
      type: String,
      default: ""
    },

    reason: {
      type: String,
      default: ""
    },

    scopeStatus: {
      type: String,
      enum: [
        "needs_review",
        "in_scope",
        "out_of_scope"
      ],
      default: "needs_review"
    },

    confidence: {
      type: Number,
      min: 0,
      max: 1,
      default: 0.5
    },

    reviewNote: {
      type: String,
      default: "",
      trim: true,
      maxlength: 2000
    },

    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },

    reviewedAt: {
      type: Date,
      default: null
    }
  },
  { _id: false }
);

// ==========================================
// CHANGE IMPACT REPORT SCHEMA
// ==========================================

const changeImpactSchema = new mongoose.Schema(
  {
    impactId: {
      type: String,
      required: true,
      trim: true
    },

    requirementCode: {
      type: String,
      required: true,
      trim: true
    },

    requirementTitle: {
      type: String,
      default: ""
    },

    oldDescription: {
      type: String,
      default: ""
    },

    newDescription: {
      type: String,
      required: true,
      maxlength: 5000
    },

    changeMagnitude: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },

    impactScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },

    impactLevel: {
      type: String,
      enum: ["low", "medium", "high", "critical"],
      default: "low"
    },

    affectedItems: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },

    impactCounts: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },

    recommendations: {
      type: [String],
      default: []
    },

    requiresHumanReview: {
      type: Boolean,
      default: true
    },

    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending"
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    createdAt: {
      type: Date,
      default: Date.now
    }
  },
  { _id: true }
);

// ==========================================
// MAIN ANALYSIS SCHEMA
// ==========================================

const analysisSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true
    },

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    originalInput: {
      type: String,
      required: true,
      maxlength: 100000
    },

    inputType: {
      type: String,
      enum: ["pasted_text", "text_file"],
      default: "pasted_text"
    },

    summary: {
      type: String,
      default: ""
    },

    extractedRequirements: {
      type: [requirementSchema],
      default: []
    },

    detectedConflicts: {
      type: [conflictSchema],
      default: []
    },

    missingInformation: {
      type: [String],
      default: []
    },

    clarificationQuestions: {
      type: [String],
      default: []
    },

    clarificationResponses: {
      type: [clarificationResponseSchema],
      default: []
    },

    risks: {
      type: [String],
      default: []
    },

    riskAssessments: {
      type: [riskSchema],
      default: []
    },

    // ======================================
    // SCOPE GUARD
    // ======================================

    scopeItems: {
      type: [scopeItemSchema],
      default: []
    },

    // ======================================
    // CHANGE IMPACT INTELLIGENCE
    // ======================================

    changeImpactReports: {
      type: [changeImpactSchema],
      default: []
    },

    // ======================================
    // PROJECT READINESS SCORE
    // ======================================

    readiness: {
      score: {
        type: Number,
        min: 0,
        max: 100,
        default: 0
      },

      level: {
        type: String,
        enum: [
          "Early Discovery",
          "Needs Clarification",
          "Nearly Ready",
          "Development Ready"
        ],
        default: "Early Discovery"
      },

      dimensions: {
        type: [readinessDimensionSchema],
        default: []
      },

      calculatedAt: {
        type: Date,
        default: null
      }
    },

    // ======================================
    // PROCESSING INFORMATION
    // ======================================

    processingStatus: {
      type: String,
      enum: ["completed", "failed"],
      default: "completed"
    },

    analysisMode: {
      type: String,
      enum: ["deterministic_fallback", "llm"],
      default: "deterministic_fallback"
    }
  },
  {
    timestamps: true
  }
);

// ==========================================
// DATABASE INDEXES
// ==========================================

analysisSchema.index({
  projectId: 1,
  createdAt: -1
});

analysisSchema.index({
  owner: 1,
  createdAt: -1
});

// ==========================================
// EXPORT MODEL
// ==========================================

const Analysis = mongoose.model(
  "Analysis",
  analysisSchema
);

export default Analysis;
