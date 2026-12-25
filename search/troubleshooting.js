import {
  filterGuides,
  getEvidenceSections,
  getStepSections,
  getWorkflowSteps,
} from "./troubleshooting-core.mjs";
import { getVisualLearningModel } from "./visual-learning.mjs";
import { getTopicHref } from "./knowledge-reader-core.mjs";

const searchInput = document.querySelector("#guide-search");
const technologySelect = document.querySelector("#guide-technology");
const problemSelect = document.querySelector("#guide-problem");
const audienceInputs = [...document.querySelectorAll('input[name="guide-audience"]')];
const audienceDescription = document.querySelector("#learning-level-description");
const statusElement = document.querySelector("#guide-status");
const stepButtons = document.querySelector("#guide-steps");
const stageTitle = document.querySelector("#guide-stage-title");
const stageLens = document.querySelector("#guide-stage-lens");
const stageContent = document.querySelector("#guide-stage-content");
const previousButton = document.querySelector("#guide-previous");
const nextButton = document.querySelector("#guide-next");
const stageCount = document.querySelector("#guide-stage-count");
const sourceLinks = document.querySelector("#guide-source-links");
const evidenceGroups = document.querySelector("#guide-evidence-groups");
const visualLearning = document.querySelector("#visual-learning");
const visualTitle = document.querySelector("#visual-learning-title");
const visualKind = document.querySelector("#visual-learning-kind");
const visualOverview = document.querySelector("#visual-learning-overview");
const visualEvidenceLabel = document.querySelector("#visual-learning-label");
const visualEvidence = document.querySelector("#visual-learning-evidence");
const visualStatusFact = document.querySelector("#visual-status-fact");
const visualLanes = document.querySelector("#visual-learning-lanes");
const visualDecision = document.querySelector("#visual-learning-decision");
const visualQuestion = document.querySelector("#visual-learning-question");
const visualOptions = document.querySelector("#visual-learning-options");
const visualSources = document.querySelector("#visual-learning-sources");
const steps = getWorkflowSteps();

let guides = [];
let documentsByPath = new Map();
let activeGuideId = "";
let activeStep = 0;

const AUDIENCE_NAMES = {
  beginner: "Beginner / Fresher",
  engineer: "Engineer",
  advanced: "Advanced / SRE",
};

const AUDIENCE_DESCRIPTIONS = {
  beginner: "Start with terminology, component roles, and the system or request path. Follow explained read-only checks and expected-output notes; examples are illustrative, not incident evidence.",
  engineer: "Run authorized diagnostic checks, interpret evidence, compare hypotheses, and plan approval-gated remediation with recovery validation.",
  advanced: "Correlate dependencies and timelines, compare competing failure hypotheses, analyze incident evidence, assess reliability risks, and identify prevention and automation opportunities.",
};

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function sourceHref(path) {
  const [recordPath, fragment] = path.split("#", 2);
  const href = `../${recordPath.split("/").map(encodeURIComponent).join("/")}`;
  return fragment ? `${href}#${encodeURIComponent(fragment)}` : href;
}

function appendKnowledgeLinks(container, record, level = getSelectedAudience()) {
  const topicLink = makeElement("a", "", `Open HTML topic: ${record.title}`);
  topicLink.href = getTopicHref(record.topic_id, level);
  topicLink.dataset.topicRoute = "true";
  const sourceLink = makeElement("a", "", "View source Markdown");
  sourceLink.href = sourceHref(record.path);
  sourceLink.target = "_blank";
  sourceLink.rel = "noopener noreferrer";
  container.append(topicLink, makeElement("span", "", " · "), sourceLink);
}

function cleanInlineMarkdown(text) {
  return text
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1");
}

function appendMarkdown(container, markdown) {
  const lines = markdown.split(/\r?\n/);
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];
    if (!line.trim()) {
      index += 1;
      continue;
    }

    if (line.trim().startsWith("```") || line.trim().startsWith("~~~")) {
      const marker = line.trim().slice(0, 3);
      const codeLines = [];
      index += 1;
      while (index < lines.length && !lines[index].trim().startsWith(marker)) {
        codeLines.push(lines[index]);
        index += 1;
      }
      if (index < lines.length) index += 1;
      const pre = makeElement("pre", "guide-code");
      pre.append(makeElement("code", "", codeLines.join("\n")));
      container.append(pre);
      continue;
    }

    if (/^\s*\|/.test(line)) {
      const rows = [];
      while (index < lines.length && /^\s*\|/.test(lines[index])) {
        const cells = lines[index].trim().replace(/^\||\|$/g, "").split("|").map((cell) => cell.trim());
        if (!cells.every((cell) => /^:?-{3,}:?$/.test(cell))) rows.push(cells);
        index += 1;
      }
      if (rows.length) {
        const table = makeElement("table", "guide-table");
        const [headers, ...bodyRows] = rows;
        const thead = makeElement("thead");
        const headerRow = makeElement("tr");
        for (const cell of headers) headerRow.append(makeElement("th", "", cleanInlineMarkdown(cell)));
        thead.append(headerRow);
        const tbody = makeElement("tbody");
        for (const row of bodyRows) {
          const tr = makeElement("tr");
          for (let cellIndex = 0; cellIndex < headers.length; cellIndex += 1) {
            tr.append(makeElement("td", "", cleanInlineMarkdown(row[cellIndex] ?? "")));
          }
          tbody.append(tr);
        }
        table.append(thead, tbody);
        container.append(table);
      }
      continue;
    }

    const listMatch = line.match(/^\s*(?:[-*]\s+|\d+\.\s+)(.*)$/);
    if (listMatch) {
      const ordered = /^\s*\d+\.\s+/.test(line);
      const list = makeElement(ordered ? "ol" : "ul", "guide-list");
      while (index < lines.length) {
        const itemMatch = lines[index].match(/^\s*(?:[-*]\s+|\d+\.\s+)(.*)$/);
        if (!itemMatch) break;
        list.append(makeElement("li", "", cleanInlineMarkdown(itemMatch[1])));
        index += 1;
      }
      container.append(list);
      continue;
    }

    const paragraph = [];
    while (
      index < lines.length
      && lines[index].trim()
      && !lines[index].trim().startsWith("```")
      && !lines[index].trim().startsWith("~~~")
      && !/^\s*(?:[-*]\s+|\d+\.\s+|\|)/.test(lines[index])
    ) {
      paragraph.push(lines[index].trim());
      index += 1;
    }
    container.append(makeElement("p", "guide-paragraph", cleanInlineMarkdown(paragraph.join(" "))));
  }
}

function renderSections(container, sections, emptyMessage) {
  container.replaceChildren();
  if (!sections.length) {
    container.append(makeElement("p", "guide-empty", emptyMessage));
    return;
  }
  for (const section of sections) {
    if (!section.content.trim()) continue;
    const wrapper = makeElement("section", "guide-source-section");
    wrapper.append(makeElement("h4", "", section.heading));
    appendMarkdown(wrapper, section.content);
    if (section.sourcePath) {
      const source = makeElement("p", "guide-section-source");
      const record = documentsByPath.get(section.sourcePath);
      if (record) {
        appendKnowledgeLinks(source, record);
      } else {
        const link = makeElement("a", "", `View source Markdown: ${section.sourceTitle}`);
        link.href = sourceHref(section.sourcePath);
        source.append(link);
      }
      wrapper.append(source);
    }
    container.append(wrapper);
  }
  if (!container.childElementCount) {
    container.append(makeElement("p", "guide-empty", emptyMessage));
  }
}

function getActiveGuide() {
  const catalogEntry = guides.find((guide) => guide.id === activeGuideId);
  if (!catalogEntry) return null;
  const source = documentsByPath.get(catalogEntry.path);
  return source ? { catalogEntry, source } : null;
}

function getSelectedAudience() {
  return audienceInputs.find((input) => input.checked)?.value ?? "engineer";
}

function renderAudienceDescription() {
  const audience = getSelectedAudience();
  audienceDescription.textContent = `${AUDIENCE_NAMES[audience]}: ${AUDIENCE_DESCRIPTIONS[audience]}`;
}

function getGuideStepSections(guide, stepId, audience) {
  const sections = getStepSections(guide.source.sections, stepId, audience);
  if (audience !== "beginner" || guide.catalogEntry.id !== "jdk-version-drift") {
    return sections;
  }

  const headingsByStep = {
    understand: ["What Is Java?", "What Is a JDK?", "Beginner Concepts", "Architecture Diagram", "Common Misconceptions"],
    gather: ["Troubleshooting Starter Examples", "Example 1: Command Resolves an Unexpected JDK", "Example 2: JDK Package State Differs Across Hosts"],
  };
  const supplementalHeadings = new Set(headingsByStep[stepId] ?? []);
  if (!supplementalHeadings.size) {
    return sections;
  }

  const relatedSections = guide.catalogEntry.related_paths
    .map((path) => documentsByPath.get(path))
    .filter((record) => record !== undefined)
    .flatMap((record) => record.sections
      .filter((section) => supplementalHeadings.has(section.heading))
      .map((section) => ({
        ...section,
        sourcePath: record.path,
        sourceTitle: record.title,
      })));

  return [...sections, ...relatedSections];
}

function renderEvidence(guide) {
  evidenceGroups.replaceChildren();
  const groups = getEvidenceSections(guide.source.sections);
  for (const group of groups) {
    const details = makeElement("details", "evidence-group");
    const summary = makeElement("summary", "", group.title);
    const content = makeElement("div", "evidence-group-content");
    renderSections(content, group.sections, "No matching evidence section in this record.");
    details.append(summary, content);
    evidenceGroups.append(details);
  }

  const related = makeElement("section", "evidence-group");
  related.append(makeElement("h4", "", "Source knowledge records"));
  const list = makeElement("ul", "reference-list");
  const paths = [guide.catalogEntry.path, ...guide.catalogEntry.related_paths];
  for (const path of [...new Set(paths)]) {
    const record = documentsByPath.get(path);
    if (!record) continue;
    const item = makeElement("li");
    appendKnowledgeLinks(item, record);
    list.append(item);
  }
  related.append(list);

  const references = guide.source.references ?? [];
  if (references.length) {
    related.append(makeElement("h4", "", "Technical references"));
    const referenceList = makeElement("ul", "reference-list");
    for (const reference of references) {
      const item = makeElement("li");
      const isExternal = reference.kind === "external" && /^https:\/\//i.test(reference.target);
      if (isExternal) {
        const link = makeElement("a", "", reference.label);
        link.href = reference.target;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        item.append(link);
      } else {
        const [referencePath] = reference.target.split("#", 2);
        const record = documentsByPath.get(referencePath);
        if (record) {
          appendKnowledgeLinks(item, record);
        } else {
          const link = makeElement("a", "", `View source Markdown: ${reference.label}`);
          link.href = sourceHref(reference.target);
          item.append(link);
        }
      }
      referenceList.append(item);
    }
    related.append(referenceList);
  }
  evidenceGroups.append(related);
}

function appendVisualSourceLinks(container, paths, references = []) {
  container.replaceChildren();
  for (const path of paths) {
    const record = documentsByPath.get(path);
    const item = makeElement("li");
    if (record) {
      appendKnowledgeLinks(item, record);
    } else {
      item.textContent = `Source not present in the generated index: ${path}`;
    }
    container.append(item);
  }

  for (const reference of references) {
    if (reference.kind !== "external" || !/^https:\/\//i.test(reference.target)) continue;
    const item = makeElement("li");
    const link = makeElement("a", "", reference.label);
    link.href = reference.target;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    item.append(link);
    container.append(item);
  }
}

function renderVisualNode(node, index) {
  const details = makeElement("details", "visual-node");
  const summary = makeElement("summary", "visual-node-summary");
  summary.append(
    makeElement("span", "visual-node-step", String(index + 1).padStart(2, "0")),
  );
  const heading = makeElement("span", "visual-node-heading");
  heading.append(
    makeElement("strong", "", node.label),
    makeElement("span", "visual-node-caption", node.caption),
  );
  summary.append(heading);

  const detail = makeElement("div", "visual-node-detail");
  detail.append(makeElement("p", "", node.detail));
  if (node.sourcePaths?.length) {
    const sources = makeElement("ul", "visual-inline-sources");
    appendVisualSourceLinks(sources, node.sourcePaths);
    detail.append(sources);
  }
  details.append(summary, detail);
  return details;
}

function renderVisualDecisionOption(option, index) {
  const item = makeElement("li", "visual-decision-option");
  const details = makeElement("details", "visual-node");
  const summary = makeElement("summary", "visual-node-summary");
  summary.append(
    makeElement("span", "visual-node-step", String(index + 1).padStart(2, "0")),
  );
  const heading = makeElement("span", "visual-node-heading");
  heading.append(
    makeElement("strong", "", option.label),
    makeElement("span", "visual-node-caption", option.caption),
  );
  summary.append(heading);
  const detail = makeElement("div", "visual-node-detail");
  detail.append(makeElement("p", "", option.detail));
  if (option.sourcePaths?.length) {
    const sources = makeElement("ul", "visual-inline-sources");
    appendVisualSourceLinks(sources, option.sourcePaths);
    detail.append(sources);
  }
  details.append(summary, detail);
  item.append(details);
  return item;
}

function renderVisualLearning(guide, audience) {
  const model = getVisualLearningModel(guide.catalogEntry.id, audience);
  visualLearning.hidden = !model;
  if (!model) {
    visualLanes.replaceChildren();
    visualOptions.replaceChildren();
    visualSources.replaceChildren();
    return;
  }

  visualLearning.dataset.model = model.id;
  visualLearning.dataset.audience = audience;
  visualTitle.textContent = model.title;
  visualKind.textContent = model.kind;
  visualOverview.textContent = model.overview;
  visualEvidenceLabel.textContent = model.evidenceLabel;
  visualEvidence.textContent = model.evidenceNote;
  visualStatusFact.hidden = !model.statusFact;
  visualStatusFact.replaceChildren();
  if (model.statusFact) {
    visualStatusFact.append(
      makeElement("strong", "", `HTTP ${guide.catalogEntry.id.slice("http-".length)} known fact: `),
      makeElement("span", "", model.statusFact),
    );
  }

  visualLanes.replaceChildren();
  for (const [laneIndex, lane] of model.lanes.entries()) {
    const section = makeElement("section", "visual-lane");
    const headingId = `visual-lane-${laneIndex + 1}-title`;
    const heading = makeElement("h4", "", lane.title);
    heading.id = headingId;
    section.setAttribute("aria-labelledby", headingId);
    const flow = makeElement("ol", "visual-flow");
    for (const [nodeIndex, node] of lane.nodes.entries()) {
      const item = makeElement("li", "visual-flow-item");
      item.append(renderVisualNode(node, nodeIndex));
      flow.append(item);
    }
    section.append(heading, flow);
    visualLanes.append(section);
  }

  visualDecision.hidden = !model.decision;
  visualOptions.replaceChildren();
  if (model.decision) {
    visualQuestion.textContent = model.decision.question;
    for (const [index, option] of model.decision.options.entries()) {
      visualOptions.append(renderVisualDecisionOption(option, index));
    }
  }
  const sourcePaths = [...new Set([
    guide.catalogEntry.path,
    ...guide.catalogEntry.related_paths,
    ...(model.sourcePaths ?? []),
  ])];
  const references = [...new Map(sourcePaths
    .flatMap((path) => documentsByPath.get(path)?.references ?? [])
    .map((reference) => [reference.target, reference])).values()];
  appendVisualSourceLinks(visualSources, sourcePaths, references);
}

function renderStage() {
  const guide = getActiveGuide();
  if (!guide) {
    statusElement.textContent = "The selected guide or source record is unavailable. Rebuild the local search index.";
    stageContent.replaceChildren();
    visualLearning.hidden = true;
    previousButton.disabled = true;
    nextButton.disabled = true;
    return;
  }

  const step = steps[activeStep];
  const audience = getSelectedAudience();
  const sections = getGuideStepSections(guide, step.id, audience);
  stageTitle.textContent = step.title;
  stageLens.textContent = step.lenses[audience];
  renderSections(
    stageContent,
    sections,
    "This source has no matching section for this step. Open the source record for the complete guidance.",
  );
  stageCount.textContent = `Step ${activeStep + 1} of ${steps.length}`;
  previousButton.disabled = activeStep === 0;
  nextButton.disabled = activeStep === steps.length - 1;
  for (const button of stepButtons.querySelectorAll("button[data-step]")) {
    const isCurrent = Number(button.dataset.step) === activeStep;
    button.setAttribute("aria-current", isCurrent ? "step" : "false");
  }

  sourceLinks.replaceChildren();
  appendKnowledgeLinks(sourceLinks, guide.source);
  renderEvidence(guide);
  renderVisualLearning(guide, audience);
  statusElement.textContent = `${guide.catalogEntry.title} selected. Evidence label: ${guide.source.scenario}. This guide does not diagnose live systems or assert a root cause.`;
}

function renderProblemOptions() {
  const filtered = filterGuides(guides, searchInput.value, technologySelect.value);
  problemSelect.replaceChildren();
  for (const guide of filtered) {
    const option = makeElement("option", "", guide.title);
    option.value = guide.id;
    problemSelect.append(option);
  }
  if (!filtered.some((guide) => guide.id === activeGuideId)) {
    activeGuideId = filtered[0]?.id ?? "";
    activeStep = 0;
  }
  problemSelect.value = activeGuideId;
  problemSelect.disabled = filtered.length === 0;
  if (!filtered.length) {
    statusElement.textContent = "No guide matches. Try another term or technology.";
    stageContent.replaceChildren(makeElement("p", "guide-empty", "No matching guide. Broaden the search or choose another technology."));
    stageTitle.textContent = "No guide selected";
    stageLens.textContent = "";
    stageCount.textContent = "";
    previousButton.disabled = true;
    nextButton.disabled = true;
    for (const button of stepButtons.querySelectorAll("button[data-step]")) {
      button.disabled = true;
    }
    sourceLinks.replaceChildren();
    evidenceGroups.replaceChildren();
    visualLearning.hidden = true;
    return;
  }
  for (const button of stepButtons.querySelectorAll("button[data-step]")) {
    button.disabled = false;
  }
  renderStage();
}

function initializeStepNavigation() {
  stepButtons.replaceChildren();
  steps.forEach((step, index) => {
    const button = makeElement("button", "guide-step-button", `${index + 1}. ${step.title}`);
    button.type = "button";
    button.dataset.step = String(index);
    button.addEventListener("click", () => {
      activeStep = index;
      renderStage();
    });
    stepButtons.append(button);
  });
}

export function initializeTroubleshooting(index) {
  if (!Array.isArray(index.guided_articles) || !index.guided_articles.length) {
    statusElement.textContent = "No guided troubleshooting records are indexed.";
    return;
  }

  guides = index.guided_articles;
  documentsByPath = new Map(index.documents.map((document) => [document.path, document]));
  initializeStepNavigation();
  activeGuideId = guides[0].id;

  searchInput.addEventListener("input", renderProblemOptions);
  technologySelect.addEventListener("change", renderProblemOptions);
  problemSelect.addEventListener("change", () => {
    activeGuideId = problemSelect.value;
    activeStep = 0;
    renderStage();
  });
  audienceInputs.forEach((input) => {
    input.addEventListener("change", () => {
      renderAudienceDescription();
      renderStage();
    });
  });
  previousButton.addEventListener("click", () => {
    activeStep = Math.max(0, activeStep - 1);
    renderStage();
  });
  nextButton.addEventListener("click", () => {
    activeStep = Math.min(steps.length - 1, activeStep + 1);
    renderStage();
  });
  renderAudienceDescription();
  renderProblemOptions();
}
