
import { generateSystemAnswer } from "./systemCopilotEngine.js";

function formatList(items, formatter, emptyMessage) {
  if (!items?.length) return emptyMessage;

  return items.map((item, index) => `${index + 1}. ${formatter(item)}`).join("\n");
}

function getReadiness(project) {
  const readiness = project.analysis?.readiness;

  if (!readiness || readiness.score === null) {
    return "A readiness score has not been calculated for this project.";
  }

  return `Readiness Score: ${readiness.score}/100
Readiness Level: ${readiness.level}`;
}

function getProjectSummary(project) {
  const analysis = project.analysis;

  if (!analysis?.hasAnalysis) {
    return `## ${project.project.name}

${project.project.description || "No project description available."}

No completed analysis is currently available for this project.`;
  }

  return `## Project Summary: ${project.project.name}

**Description:** ${project.project.description || "Not provided"}

**Project Status:** ${project.project.status}

### Requirements
- Total: ${analysis.requirements.total}
- Blocked: ${analysis.requirements.blocked}

### Readiness
${getReadiness(project)}

### Conflicts
- Total: ${analysis.conflicts.total}
- Unresolved: ${analysis.conflicts.unresolved}

### Risks
- Total: ${analysis.risks.total}
- Open: ${analysis.risks.open}`;
}

function getRequirementsAnswer(project) {
  const requirements = project.analysis?.requirements;

  if (!requirements) {
    return "No completed requirement analysis is available for this project.";
  }

  return `## Requirement Overview: ${project.project.name}

**Total Requirements:** ${requirements.total}

**Blocked Requirements:** ${requirements.blocked}

### Requirements by Status

${Object.entries(requirements.byStatus || {})
  .map(([status, count]) => `- ${status}: ${count}`)
  .join("\n") || "No status information available."}

### Requirement Details

${formatList(
  requirements.items,
  item => `${item.code || "Requirement"} - ${item.title || item.description || "Untitled"} (Status: ${item.status || "Unknown"}, Priority: ${item.priority || "Not specified"})`,
  "No requirement details are available."
)}`;
}

function getBlockedAnswer(project) {
  const items = project.analysis?.requirements?.items || [];

  const blocked = items.filter(item =>
    String(item.status || "").toLowerCase() === "blocked" ||
    String(item.implementationStatus || "").toLowerCase() === "blocked"
  );

  if (!blocked.length) {
    const totalBlocked = project.analysis?.requirements?.blocked ?? 0;

    if (totalBlocked > 0) {
      return `The project has ${totalBlocked} blocked requirements, but their details are not included in the retrieved context.`;
    }

    return "No blocked requirements were found in the retrieved project data.";
  }

  return `## Blocked Requirements: ${project.project.name}

${formatList(
  blocked,
  item => `${item.code || "Requirement"} - ${item.title || "Untitled"}\n   Priority: ${item.priority || "Unknown"}`,
  "No blocked requirements found."
)}`;
}

function getConflictsAnswer(project) {
  const conflicts = project.analysis?.conflicts;

  if (!conflicts) {
    return "No conflict analysis is available.";
  }

  return `## Conflict Intelligence: ${project.project.name}

**Total Conflicts:** ${conflicts.total}

**Unresolved Conflicts:** ${conflicts.unresolved}

### Conflict Details

${formatList(
  conflicts.items,
  item => `${item.code || "Conflict"} - ${item.title || item.explanation || "Untitled"}\n   Severity: ${item.severity || "Unknown"} | Status: ${item.status || "Unknown"}`,
  "No conflict details are available."
)}`;
}

function getRisksAnswer(project) {
  const risks = project.analysis?.risks;

  if (!risks) {
    return "No risk analysis is available.";
  }

  return `## Project Risk Intelligence: ${project.project.name}

**Total Risks:** ${risks.total}

**Open Risks:** ${risks.open}

### Identified Risks

${formatList(
  risks.items,
  item => `${item.code || "Risk"} - ${item.title || item.description || "Untitled"}\n   Severity: ${item.severity || "Unknown"} | Likelihood: ${item.likelihood ?? "Unknown"} | Impact: ${item.impact ?? "Unknown"}\n   Mitigation: ${item.mitigation || "No mitigation information available."}`,
  "No risk details are available."
)}`;
}

function getClarificationAnswer(project) {
  const questions = project.analysis?.clarificationQuestions || [];
  const missing = project.analysis?.missingInformation || [];

  return `## Clarification Center: ${project.project.name}

### Missing Information

${formatList(
  missing,
  item => typeof item === "string" ? item : JSON.stringify(item),
  "No missing information is recorded."
)}

### Clarification Questions

${formatList(
  questions,
  item => typeof item === "string" ? item : item.question || JSON.stringify(item),
  "No clarification questions are recorded."
)}`;
}

function getReadinessDetails(project) {
  const readiness = project.analysis?.readiness;

  if (!readiness || readiness.score === null) {
    return "A readiness score has not been calculated for this project.";
  }

  return `## Readiness Intelligence: ${project.project.name}

${getReadiness(project)}

### Scoring Dimensions

${formatList(
  readiness.dimensions,
  item => `${item.label || item.key}: ${item.score ?? "Not available"}${item.weight !== undefined ? ` (Weight: ${item.weight}%)` : ""}`,
  "Detailed scoring dimensions are unavailable."
)}`;
}

function getProjectContextAnswer(message, project) {
  const question = message.toLowerCase();

  if (
    /\b(readiness|ready|score|development ready)\b/.test(question)
  ) {
    return getReadinessDetails(project);
  }

  if (
    /\b(blocked|blocking|stuck)\b/.test(question)
  ) {
    return getBlockedAnswer(project);
  }

  if (
    /\b(conflict|conflicts|contradiction|unresolved)\b/.test(question)
  ) {
    return getConflictsAnswer(project);
  }

  if (
    /\b(risk|risks|danger|mitigation)\b/.test(question)
  ) {
    return getRisksAnswer(project);
  }

  if (
    /\b(requirement|requirements)\b/.test(question)
  ) {
    return getRequirementsAnswer(project);
  }

  if (
    /\b(clarification|missing information|missing details|questions)\b/.test(question)
  ) {
    return getClarificationAnswer(project);
  }

  if (
    /\b(summary|summarize|overview|project status|project details)\b/.test(question)
  ) {
    return getProjectSummary(project);
  }

  return null;
}

function getOverviewAnswer(message, context) {
  const question = message.toLowerCase();

  if (
    /\b(how many|number of|total).*(project|projects)|\b(project count|total projects)\b/.test(question)
  ) {
    return `You currently have ${context.totalProjects} project(s) in your retrieved project overview.`;
  }

  if (
    /\b(all projects|my projects|list projects|project overview)\b/.test(question)
  ) {
    if (!context.projects.length) {
      return "You haven't created any projects yet.";
    }

    return `## Your Projects

${context.projects.map((item, index) => {
  const analysis = item.analysis;

  return `${index + 1}. **${item.project.name}**
   Status: ${item.project.status}
   Requirements: ${analysis.requirements?.total ?? "Not analyzed"}
   Readiness: ${analysis.readiness?.score ?? "Not calculated"}`;
}).join("\n\n")}`;
  }

  return null;
}

export function generateProjectAwareAnswer(message, context) {
  if (!context) {
    return {
      answer: generateSystemAnswer(message).answer,
      source: "system-knowledge"
    };
  }

  if (context.contextType === "single-project" && context.project) {
    const answer = getProjectContextAnswer(message, context.project);

    if (answer) {
      return {
        answer,
        source: "live-project-data",
        projectName: context.project.project.name
      };
    }
  }

  if (context.contextType === "project-overview") {
    const answer = getOverviewAnswer(message, context);

    if (answer) {
      return {
        answer,
        source: "live-project-data"
      };
    }
  }

  return {
    answer: generateSystemAnswer(message).answer,
    source: "system-knowledge"
  };
}
