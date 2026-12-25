export const LEARNING_LEVELS = ["beginner", "engineer", "advanced"];

const LEVEL_PROFILES = {
  beginner: {
    name: "Beginner / Fresher",
    title: "Build the fundamentals",
    description: "Start with purpose, key terms, normal behavior, and the simplest source-supported explanation. Examples and assumptions remain labeled; this view does not imply that a command was tested.",
    headings: /purpose|overview|what is|fundamental|concept|beginner|normal|introduction|known facts|common misconception|symptom|problem statement|architecture diagram/i,
  },
  engineer: {
    name: "Engineer",
    title: "Investigate the topic",
    description: "Focus on architecture, configuration, evidence, diagnostics, competing explanations, safe actions, and recovery checks that are present in the source.",
    headings: /problem|symptom|impact|architecture|request path|evidence|diagnostic|command|hypothesis|interpretation|safe|resolution|recovery|validation|troubleshoot|procedure|failure|expected output/i,
  },
  advanced: {
    name: "Advanced / SRE",
    title: "Analyze dependencies and controls",
    description: "Focus on dependencies, timelines, incident analysis, reliability risks, change controls, automation, prevention, and governance. Missing operational evidence remains unknown.",
    headings: /architecture|dependency|timeline|root cause|incident|risk|prevention|automation|compliance|governance|leadership|cost|observability|change|failure|closure|advanced|rollback|reliability/i,
  },
};

const CURATED_VISUAL_PATHS = new Map([
  ["01-fundamentals/linux/jdk-lifecycle-management.md", "jdk-version-drift"],
  ["02-troubleshooting/linux/jdk-version-drift.md", "jdk-version-drift"],
  ["05-patterns/configuration/jdk-version-drift.md", "jdk-version-drift"],
  ["06-runbooks/jdk-standardization-runbook.md", "jdk-version-drift"],
  ["07-automation/ansible-jdk-lifecycle-management.md", "jdk-version-drift"],
  ["08-prevention/jdk-compliance-control.md", "jdk-version-drift"],
  ["09-leadership/jdk-standardization-lessons.md", "jdk-version-drift"],
  ["10-ai/jdk-lifecycle-knowledge-record.md", "jdk-version-drift"],
  ["incidents/INC-2026-001-Enterprise-JDK-Lifecycle-Transformation.md", "jdk-version-drift"],
  ["incidents/Incident-001-JDK-Automation.md", "jdk-version-drift"],
  ["issues/HTTP-500.md", "http-500"],
  ["issues/HTTP-502-Bad-Gateway.md", "http-502"],
  ["issues/HTTP-503.md", "http-503"],
  ["incidents/Incident-002-HTTP-502-Outage.md", "http-502"],
  ["knowledge/http-errors/500-Internal-Server-Error.md", "http-500"],
  ["knowledge/http-errors/502-Bad-Gateway.md", "http-502"],
  ["knowledge/http-errors/503-Service-Unavailable.md", "http-503"],
]);

export function getLevelProfile(level) {
  return LEVEL_PROFILES[level] ?? null;
}

export function getTopicHref(topicId, level = "engineer", fragment = "") {
  if (!topicId || !LEARNING_LEVELS.includes(level)) {
    throw new TypeError("A valid topic ID and learning level are required");
  }
  const query = new URLSearchParams({ topic: topicId, level });
  return `?${query.toString()}${fragment ? `#${encodeURIComponent(fragment.replace(/^#/, ""))}` : ""}`;
}

export function selectLevelSections(document, level) {
  const profile = getLevelProfile(level);
  if (!profile || !Array.isArray(document?.sections)) {
    throw new TypeError("A valid indexed document and learning level are required");
  }

  const sections = document.sections.filter((section) =>
    section.heading !== document.title && section.content.trim(),
  );
  const selected = sections.filter((section) => profile.headings.test(section.heading));
  if (selected.length) {
    return { profile, sections: selected, fallback: false };
  }

  const count = Math.min(3, sections.length);
  if (!count) {
    return { profile, sections: [], fallback: true };
  }
  const start = level === "beginner"
    ? 0
    : level === "advanced"
      ? sections.length - count
      : Math.max(0, Math.floor((sections.length - count) / 2));
  return {
    profile,
    sections: sections.slice(start, start + count),
    fallback: true,
  };
}

export function getCuratedVisualGuideId(document) {
  return CURATED_VISUAL_PATHS.get(document?.path) ?? null;
}

export function getAdjacentTopics(documents, topicId) {
  const index = documents.findIndex((document) => document.topic_id === topicId);
  if (index < 0) return { previous: null, next: null };
  return {
    previous: documents[index - 1] ?? null,
    next: documents[index + 1] ?? null,
  };
}

export function validateIndexedTopicIds(documents) {
  if (!Array.isArray(documents)) return false;
  const ids = documents.map((document) => document.topic_id);
  return ids.every((id) => typeof id === "string" && id.length > 0)
    && new Set(ids).size === ids.length;
}
