
const systemKnowledge = {
  product: {
    name: "BriefReady AI",
    tagline: "From scattered conversations to development-ready clarity.",
    description:
      "BriefReady AI is an intelligent requirements analysis platform that transforms unstructured client communication into structured, evidence-backed software requirements.",
    purpose:
      "Help software teams understand client requirements, identify missing information, detect conflicts, evaluate project readiness, and prepare for development."
  },

  modules: [
    {
      name: "Dashboard",
      description:
        "Provides an overview of projects, analyses, requirements, conflicts, risks, and average project readiness."
    },
    {
      name: "Requirement Analysis",
      description:
        "Extracts and classifies software requirements from project descriptions and client communication."
    },
    {
      name: "Readiness Intelligence",
      description:
        "Evaluates project readiness using completeness, clarity, evidence coverage, conflict resolution, and scope definition."
    },
    {
      name: "Conflict Detection",
      description:
        "Identifies contradictory requirements that need clarification before development."
    },
    {
      name: "Clarification Center",
      description:
        "Helps identify missing information and generate clarification questions."
    },
    {
      name: "Scope Guard",
      description:
        "Analyzes project requirements to identify scope-related concerns and potential scope expansion."
    },
    {
      name: "Risk Intelligence",
      description:
        "Identifies project risks and helps teams understand potential issues."
    },
    {
      name: "Acceptance Criteria",
      description:
        "Generates evidence-aware acceptance criteria for software requirements."
    },
    {
      name: "Test Case Manager",
      description:
        "Generates and manages test cases associated with requirements."
    },
    {
      name: "Traceability Matrix",
      description:
        "Connects requirements, evidence, acceptance criteria, and test cases."
    },
    {
      name: "Implementation Tracker",
      description:
        "Tracks requirement implementation progress."
    },
    {
      name: "Change Impact Analysis",
      description:
        "Analyzes how requirement changes can affect connected project elements."
    },
    {
      name: "Dependency Graph",
      description:
        "Visualizes requirement dependencies, critical paths, blocked requirements, and downstream impacts."
    },
    {
      name: "Project Brief",
      description:
        "Creates a structured project brief from analyzed project information."
    },
    {
      name: "Settings",
      description:
        "Provides account preferences, appearance, and application settings."
    }
  ],

  readiness: {
    formula: {
      completeness: 30,
      clarity: 25,
      evidenceCoverage: 20,
      conflictResolution: 15,
      scopeDefinition: 10
    },
    levels: [
      { min: 0, max: 39, label: "Early Discovery" },
      { min: 40, max: 59, label: "Needs Clarification" },
      { min: 60, max: 79, label: "Nearly Ready" },
      { min: 80, max: 100, label: "Development Ready" }
    ],
    explanation:
      "The readiness score measures how prepared a project is for development. It is calculated using weighted project quality signals."
  },

  workflows: [
    "Create a project.",
    "Provide the project description and requirements.",
    "Run requirement analysis.",
    "Review extracted requirements and supporting evidence.",
    "Resolve conflicts and clarification requests.",
    "Review project risks and scope concerns.",
    "Generate acceptance criteria and test cases.",
    "Inspect requirement traceability and dependencies.",
    "Track implementation progress.",
    "Generate the project brief."
  ],

  limitations: [
    "The existing requirement and intelligence engines use deterministic logic and rules; they are not necessarily trained machine learning models.",
    "A readiness score is an assessment based on available project information, not a guarantee of project success.",
    "Dependency critical path calculations are based on requirement dependency chains, not actual delivery durations.",
    "The chatbot must not claim access to project data unless the backend actually retrieves that data for the authenticated user.",
    "The chatbot must not invent project statistics, requirements, or completed actions."
  ],

  chatbot: {
    identity: "BriefReady AI System Copilot",
    behavior: [
      "Answer questions about BriefReady AI clearly and accurately.",
      "Explain features in beginner-friendly language.",
      "Guide users through application workflows.",
      "Explain technical concepts when requested.",
      "Use project-specific data only when securely provided.",
      "Never invent system capabilities or project information.",
      "If information is unavailable, clearly say so."
    ]
  }
};

export default systemKnowledge;
