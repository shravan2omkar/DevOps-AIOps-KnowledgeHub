const STEP_DEFINITIONS = [
  {
    id: "understand",
    title: "Understand the symptom",
    lenses: {
      beginner: "Learn the key terms and follow the system or request path. A status code or version difference is a symptom, not a confirmed cause.",
      engineer: "Scope the affected route, endpoint, service, time range, and baseline before interpreting a signal.",
      advanced: "Map the request/runtime path, change timeline, blast radius, and contradictory evidence.",
    },
    headings: {
      beginner: ["Record Status", "Problem Statement", "Problem, Scope, and Impact", "Symptoms", "Impact and Scope", "Request Path", "Architecture and Runtime-Resolution Path"],
      engineer: ["Record Status", "Problem Statement", "Problem, Scope, and Impact", "Symptoms", "Impact and Scope", "Request Path", "Architecture and Runtime-Resolution Path"],
      advanced: ["Record Status", "Problem Statement", "Problem, Scope, and Impact", "Symptoms", "Impact and Scope", "Request Path", "Architecture and Runtime-Resolution Path", "Timeline"],
    },
  },
  {
    id: "gather",
    title: "Gather diagnostic evidence",
    lenses: {
      beginner: "Read each check's purpose and expected-output notes before using it. Record when and where results came from; redact sensitive output.",
      engineer: "Correlate the response or runtime with logs, metrics, inventory, configuration, and change records.",
      advanced: "Compare evidence across boundaries and time windows; record gaps, source freshness, and collection limits.",
    },
    headings: {
      beginner: ["Evidence Collection", "Evidence", "Commands", "Diagnostic Commands", "Gather", "Discover Java Executables", "Package Inventory", "Expected Output", "Interpretation", "Request check from Windows PowerShell"],
      engineer: ["Evidence Collection", "Evidence", "Commands", "Diagnostic Commands", "Gather", "Ansible Execution Evidence", "Required Evidence", "Discover Java Executables", "Inventory JDK Files and Links", "Inspect the Affected Process", "Inspect Relevant Service Configuration", "Package Inventory", "Request check from Windows PowerShell", "Linux or Nginx", "Kubernetes", "Network and DNS"],
      advanced: ["Evidence Collection", "Evidence", "Commands", "Diagnostic Commands", "Gather", "Ansible Execution Evidence", "Required Evidence", "Evidence That Alone Does Not Establish the Root Cause", "Known Facts", "Diagnostic Assumptions", "Missing Evidence", "Confidence Limitations", "Discover Java Executables", "Inventory JDK Files and Links", "Inspect the Affected Process", "Inspect Relevant Service Configuration", "Package Inventory", "Request check from Windows PowerShell", "Linux or Nginx", "Kubernetes", "Network and DNS", "Timeline"],
    },
  },
  {
    id: "analyze",
    title: "Compare possible explanations",
    lenses: {
      beginner: "Compare each possible cause with the evidence. Keep unproven causes as questions, not conclusions.",
      engineer: "Test competing hypotheses with correlated evidence and record what would weaken each one.",
      advanced: "Rank only evidence-backed hypotheses; explicitly account for contradictory signals and unobserved layers.",
    },
    headings: {
      beginner: ["Interpretation", "Expected Output", "Hypothesis Table", "Competing Hypotheses", "If Java Resolution Differs", "If Unsupported JDKs Remain", "If Symlink Validation Fails"],
      engineer: ["Interpretation", "Expected Output", "Hypothesis Table", "Competing Hypotheses", "GOAT Analysis", "If Java Resolution Differs", "If Unsupported JDKs Remain", "If Symlink Validation Fails"],
      advanced: ["Interpretation", "Expected Output", "Hypothesis Table", "Competing Hypotheses", "GOAT Analysis", "Findings and Incident Status", "Root Cause Classification", "If Java Resolution Differs", "If Unsupported JDKs Remain", "If Symlink Validation Fails"],
    },
  },
  {
    id: "act",
    title: "Choose a safe next action",
    lenses: {
      beginner: "Do not change production from a guide alone. Ask the service owner before any change.",
      engineer: "Require a scoped target, approval, expected result, stop condition, and rollback before remediation.",
      advanced: "Use a reversible, allowlisted action; stage by risk and preserve audit evidence and a stop/rollback trigger.",
    },
    headings: {
      beginner: ["Safe Resolution", "Take Action", "Safe Next Action"],
      engineer: ["Safe Resolution", "Take Action", "Safe Next Action", "Rollback", "Rollback Steps"],
      advanced: ["Safe Resolution", "Take Action", "Safe Next Action", "Rollback", "Rollback Steps", "Approvals"],
    },
  },
  {
    id: "validate",
    title: "Validate recovery",
    lenses: {
      beginner: "Check both the affected user journey and service health. One successful check is not enough.",
      engineer: "Reconcile endpoint/request scope, application behavior, relevant metrics, and alerts against the baseline.",
      advanced: "Use independent recovery signals over the approved observation window and verify no recurrence or unowned drift.",
    },
    headings: {
      beginner: ["Recovery Validation", "Validation", "Validation Steps"],
      engineer: ["Recovery Validation", "Validation", "Validation Steps", "Result Interpretation and Closure"],
      advanced: ["Recovery Validation", "Validation", "Validation Steps", "Result Interpretation and Closure", "Closure Checklist"],
    },
  },
  {
    id: "prevent",
    title: "Prevent recurrence",
    lenses: {
      beginner: "Turn a confirmed cause into a control with an owner; do not record a guess as a lesson.",
      engineer: "Choose a detection or prevention control and define how its effectiveness will be checked.",
      advanced: "Assign control ownership, due date, residual risk, monitoring signal, and effectiveness evidence.",
    },
    headings: {
      beginner: ["Prevention", "Prevention Controls"],
      engineer: ["Prevention", "Prevention Controls", "Closure Checklist"],
      advanced: ["Prevention", "Prevention Controls", "Closure Checklist", "Automation Opportunity"],
    },
  },
];

const EVIDENCE_GROUPS = [
  { title: "Known facts", headings: ["Known Facts", "Evidence Labels"] },
  { title: "Diagnostic assumptions", headings: ["Diagnostic Assumptions", "Assumptions"] },
  { title: "Missing evidence", headings: ["Missing Evidence", "Unknowns"] },
  { title: "Confidence limitations", headings: ["Confidence Limitations", "Findings and Incident Status"] },
  { title: "Technical references", headings: ["Technical References", "Related Artifacts", "Related Incidents"] },
];

function normalize(value) {
  return String(value ?? "")
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function filterGuides(guides, query, technologyId) {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  return guides.filter((guide) => {
    if (technologyId && guide.technology_id !== technologyId) {
      return false;
    }
    const searchable = normalize([
      guide.title,
      guide.technology,
      guide.problem,
      ...(guide.search_terms ?? []),
    ].join(" "));
    return terms.every((term) => searchable.includes(term));
  });
}

export function getWorkflowSteps() {
  return STEP_DEFINITIONS;
}

export function getStepSections(sections, stepId, audience) {
  const step = STEP_DEFINITIONS.find((item) => item.id === stepId);
  if (!step || !step.headings[audience]) {
    return [];
  }
  const wanted = new Set(step.headings[audience].map(normalize));
  return sections.filter((section) => wanted.has(normalize(section.heading)));
}

export function getEvidenceSections(sections) {
  return EVIDENCE_GROUPS.map((group) => ({
    title: group.title,
    sections: sections.filter((section) =>
      group.headings.some((heading) => normalize(heading) === normalize(section.heading)),
    ),
  })).filter((group) => group.sections.length > 0);
}
