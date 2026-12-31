
import systemKnowledge from "./systemKnowledge.js";

const normalize = (value = "") =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const keywordGroups = {
  dashboard: ["dashboard", "overview", "statistics", "stats"],
  requirements: ["requirement", "requirements", "analysis", "extract"],
  readiness: ["readiness", "score", "ready", "development ready"],
  conflicts: ["conflict", "contradiction", "contradictory"],
  clarification: ["clarification", "missing information", "questions"],
  scope: ["scope", "scope guard", "scope creep"],
  risks: ["risk", "risks", "danger"],
  acceptance: ["acceptance", "criteria"],
  testing: ["test", "testing", "test cases"],
  traceability: ["traceability", "matrix", "evidence"],
  implementation: ["implementation", "progress", "tracking"],
  changes: ["change impact", "requirement changes"],
  dependencies: ["dependency", "dependencies", "critical path", "blocked"],
  brief: ["project brief", "brief", "report"],
  settings: ["settings", "preferences", "appearance"]
};

function findRelevantModules(question) {
  const normalizedQuestion = normalize(question);
  const matched = [];

  for (const [key, keywords] of Object.entries(keywordGroups)) {
    const isMatch = keywords.some(keyword =>
      normalizedQuestion.includes(normalize(keyword))
    );

    if (isMatch) {
      const module = systemKnowledge.modules.find(item => {
        const name = normalize(item.name);

        return (
          name.includes(normalize(key)) ||
          normalize(item.name).includes(normalize(keywordGroups[key][0]))
        );
      });

      if (module) {
        matched.push(module);
      }
    }
  }

  return matched;
}

function getReadinessAnswer() {
  const readiness = systemKnowledge.readiness;

  const weights = Object.entries(readiness.formula)
    .map(([key, value]) => {
      const label = key
        .replace(/([A-Z])/g, " $1")
        .replace(/^./, char => char.toUpperCase());

      return `• ${label}: ${value}%`;
    })
    .join("\n");

  const levels = readiness.levels
    .map(level =>
      `• ${level.min}–${level.max}: ${level.label}`
    )
    .join("\n");

  return `## Project Readiness Intelligence

${readiness.explanation}

### Scoring Formula
${weights}

### Readiness Levels
${levels}`;
}

function getWorkflowAnswer() {
  return `## BriefReady AI Workflow

${systemKnowledge.workflows
  .map((step, index) => `${index + 1}. ${step}`)
  .join("\n")}`;
}

function getSystemOverview() {
  return `## Welcome to BriefReady AI!

${systemKnowledge.product.description}

**Main purpose:** ${systemKnowledge.product.purpose}

### Available Modules

${systemKnowledge.modules
  .map(module => `• **${module.name}:** ${module.description}`)
  .join("\n\n")}`;
}

function getCapabilitiesAnswer() {
  return `## What can I help you with?

I am the ${systemKnowledge.chatbot.identity}.

I can explain:

• All BriefReady AI modules.
• Requirement analysis and evidence.
• Project readiness calculations.
• Conflicts and clarification.
• Scope Guard and project risks.
• Acceptance criteria and test cases.
• Requirement dependencies and critical paths.
• Implementation tracking and project briefs.

Ask me about any of these features!`;
}

function getLimitationsAnswer() {
  return `## Important System Limitations

${systemKnowledge.limitations
  .map(item => `• ${item}`)
  .join("\n\n")}`;
}

export function generateSystemAnswer(message) {
  if (typeof message !== "string" || !message.trim()) {
    return {
      answer: "Please enter a question so I can help you.",
      source: "validation"
    };
  }

  const question = normalize(message);

  if (question.length > 1000) {
    return {
      answer: "Please keep your question under 1000 characters.",
      source: "validation"
    };
  }

  if (
    /\b(hello|hi|hey|good morning|good afternoon)\b/.test(question)
  ) {
    return {
      answer:
        "Hello! 👋 I'm your BriefReady AI System Copilot. Ask me anything about your system, its features, or project workflow.",
      source: "greeting"
    };
  }

  if (
    /\b(who are you|what are you|introduce yourself)\b/.test(question)
  ) {
    return {
      answer:
        `I am ${systemKnowledge.chatbot.identity}. ${systemKnowledge.product.description}`,
      source: "identity"
    };
  }

  if (
    /\b(what can you do|help me|your capabilities|features of system)\b/.test(question)
  ) {
    return {
      answer: getCapabilitiesAnswer(),
      source: "capabilities"
    };
  }

  if (
    /\b(how does readiness work|readiness formula|readiness score|calculate readiness)\b/.test(question)
  ) {
    return {
      answer: getReadinessAnswer(),
      source: "readiness"
    };
  }

  if (
    /\b(workflow|how to use|how do i start|steps to use|project process)\b/.test(question)
  ) {
    return {
      answer: getWorkflowAnswer(),
      source: "workflow"
    };
  }

  if (
    /\b(limitation|limitations|what cannot you do|system restrictions)\b/.test(question)
  ) {
    return {
      answer: getLimitationsAnswer(),
      source: "limitations"
    };
  }

  if (
    /\b(briefready ai|about this system|about the system|what is this platform|system overview)\b/.test(question)
  ) {
    return {
      answer: getSystemOverview(),
      source: "system-overview"
    };
  }

  const relevantModules = findRelevantModules(question);

  if (relevantModules.length > 0) {
    const answer = relevantModules
      .map(module =>
        `## ${module.name}\n\n${module.description}`
      )
      .join("\n\n");

    return {
      answer,
      source: "knowledge-base",
      modules: relevantModules.map(module => module.name)
    };
  }

  return {
    answer:
      "I understand you're asking something about BriefReady AI, but I couldn't find a reliable answer in my current knowledge base. Try asking about Dashboard, Requirements, Readiness, Conflicts, Scope Guard, Risks, Test Cases, Traceability, Dependencies, or Implementation Tracking.",
    source: "fallback"
  };
}
