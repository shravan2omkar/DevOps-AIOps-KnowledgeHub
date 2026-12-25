import { marked } from "../node_modules/marked/lib/marked.esm.js";
import DOMPurifyModule from "../node_modules/dompurify/dist/purify.es.mjs";
import mermaid from "../node_modules/mermaid/dist/mermaid.esm.min.mjs";

import {
  getAdjacentTopics,
  getCuratedVisualGuideId,
  getLevelProfile,
  getTopicHref,
  LEARNING_LEVELS,
  selectLevelSections,
  validateIndexedTopicIds,
} from "./knowledge-reader-core.mjs";
import { getVisualLearningModel, visualModelToMermaid } from "./visual-learning.mjs";

const purifier = typeof DOMPurifyModule?.sanitize === "function"
  ? DOMPurifyModule
  : typeof DOMPurifyModule === "function" && typeof window !== "undefined"
    ? DOMPurifyModule(window)
    : null;

const MARKDOWN_SANITIZE_OPTIONS = {
  FORBID_TAGS: ["base", "embed", "form", "iframe", "input", "math", "object", "script", "style", "svg"],
  FORBID_ATTR: ["onerror", "onclick", "onload", "srcdoc", "style"],
  ALLOW_DATA_ATTR: false,
};

const SVG_SANITIZE_OPTIONS = {
  USE_PROFILES: { svg: true, svgFilters: true },
  ADD_ATTR: ["aria-label", "aria-labelledby", "focusable", "role"],
};

const MAX_DIAGRAM_LENGTH = 16000;

let documents = [];
let documentsById = new Map();
let documentsByPath = new Map();
let activeTopic = null;
let activeLevel = "engineer";
let activeSections = [];
let activeStep = 0;
let renderSequence = 0;

const reader = document.querySelector("#topic-reader");
const titleElement = document.querySelector("#topic-reader-title");
const breadcrumb = document.querySelector("#topic-breadcrumb");
const summaryElement = document.querySelector("#topic-reader-summary");
const sourceLink = document.querySelector("#topic-source-link");
const categoryElement = document.querySelector("#topic-category");
const scenarioElement = document.querySelector("#topic-scenario");
const contentStatusElement = document.querySelector("#topic-content-status");
const testStatusElement = document.querySelector("#topic-test-status");
const evidenceStatusElement = document.querySelector("#topic-evidence-status");
const readinessNote = document.querySelector("#topic-readiness-note");
const levelTitle = document.querySelector("#topic-level-title");
const levelDescription = document.querySelector("#topic-level-description");
const stepCount = document.querySelector("#topic-step-count");
const stepTitle = document.querySelector("#topic-step-title");
const stepContent = document.querySelector("#topic-step-content");
const previousStepButton = document.querySelector("#topic-previous-step");
const nextStepButton = document.querySelector("#topic-next-step");
const curatedVisual = document.querySelector("#topic-curated-visual");
const mermaidVisuals = document.querySelector("#topic-mermaid-visuals");
const visualCoverage = document.querySelector("#topic-visual-coverage");
const relatedLinks = document.querySelector("#topic-related-links");
const technicalSources = document.querySelector("#topic-technical-sources");
const previousTopicLink = document.querySelector("#topic-previous");
const nextTopicLink = document.querySelector("#topic-next");
const levelInputs = [...document.querySelectorAll('input[name="guide-audience"]')];

mermaid.initialize({
  startOnLoad: false,
  securityLevel: "strict",
  theme: "neutral",
  flowchart: {
    htmlLabels: false,
    useMaxWidth: true,
    curve: "linear",
  },
});

export function sanitizeMarkdownToHtml(markdown) {
  if (!purifier) {
    throw new Error("DOMPurify is unavailable; Markdown rendering is disabled.");
  }
  const rendered = marked.parse(String(markdown), {
    async: false,
    breaks: false,
    gfm: true,
  });
  if (typeof rendered !== "string") {
    throw new Error("Markdown parser returned an unsupported asynchronous result.");
  }
  return purifier.sanitize(rendered, MARKDOWN_SANITIZE_OPTIONS);
}

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function sourceUrl(path) {
  const segments = String(path).split("/");
  if (
    !path
    || path.startsWith("/")
    || segments.some((segment) => !segment || segment === "." || segment === "..")
    || !path.toLowerCase().endsWith(".md")
  ) {
    throw new TypeError("The indexed source path is not a safe Markdown path.");
  }
  return `../${segments.map(encodeURIComponent).join("/")}`;
}

function currentLevel() {
  return levelInputs.find((input) => input.checked)?.value ?? "engineer";
}

function repoRootUrl() {
  return new URL("../", window.location.href);
}

function sourcePathFromUrl(url) {
  const basePath = repoRootUrl().pathname;
  const pathname = url.pathname.startsWith(basePath)
    ? url.pathname.slice(basePath.length)
    : url.pathname;
  return decodeURIComponent(pathname.replace(/^\/+/, ""));
}

function normalizeMarkdownLinks(container, record, level) {
  const baseUrl = repoRootUrl();
  for (const link of container.querySelectorAll("a[href]")) {
    const rawHref = link.getAttribute("href");
    if (!rawHref || rawHref.startsWith("#")) continue;

    let destination;
    try {
      destination = new URL(rawHref, new URL(record.path, baseUrl));
    } catch {
      link.removeAttribute("href");
      continue;
    }

    if (destination.protocol === "https:" || destination.protocol === "http:") {
      if (destination.origin !== baseUrl.origin) {
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        continue;
      }

      const path = sourcePathFromUrl(destination);
      if (path.toLowerCase().endsWith(".md")) {
        const target = documentsByPath.get(path);
        if (target) {
          link.href = getTopicHref(target.topic_id, level, destination.hash);
          link.dataset.topicRoute = "true";
        } else {
          link.removeAttribute("href");
          link.setAttribute("aria-label", `${link.textContent} (source is not indexed)`);
        }
        continue;
      }

      link.href = `${destination.pathname}${destination.search}${destination.hash}`;
      continue;
    }

    if (destination.protocol === "mailto:") continue;
    link.removeAttribute("href");
  }

  for (const image of container.querySelectorAll("img[src]")) {
    const rawSource = image.getAttribute("src");
    if (!rawSource) continue;
    try {
      const destination = new URL(rawSource, new URL(record.path, baseUrl));
      if (
        (destination.protocol === "http:" || destination.protocol === "https:")
        && destination.origin === baseUrl.origin
      ) {
        image.src = `${destination.pathname}${destination.search}${destination.hash}`;
      } else if (destination.protocol === "https:" || destination.protocol === "http:") {
        image.src = destination.href;
        image.referrerPolicy = "no-referrer";
      } else {
        image.removeAttribute("src");
      }
    } catch {
      image.removeAttribute("src");
    }
  }
}

function makeTopicLink(record, level, label = record.title) {
  const link = makeElement("a", "", label);
  link.href = getTopicHref(record.topic_id, level);
  link.dataset.topicRoute = "true";
  return link;
}

function renderStepSections(record, level, sectionIndex) {
  stepContent.replaceChildren();
  const section = activeSections[sectionIndex];
  if (!section) {
    stepContent.append(makeElement("p", "guide-empty", "No readable source section is available for this step."));
    return;
  }

  const wrapper = makeElement("section", "topic-source-section");
  wrapper.append(makeElement("h4", "", section.heading));
  const content = makeElement("div", "topic-markdown");
  content.innerHTML = sanitizeMarkdownToHtml(section.content);
  normalizeMarkdownLinks(content, record, level);
  wrapper.append(content);
  stepContent.append(wrapper);
}

function createDiagramFigure(title, source, description) {
  const figure = makeElement("figure", "topic-diagram");
  const captionId = `topic-diagram-caption-${++renderSequence}`;
  const caption = makeElement("figcaption", "", title);
  caption.id = captionId;
  const explanation = makeElement("p", "topic-diagram-description", description);
  const rendered = makeElement("div", "topic-diagram-render");
  rendered.setAttribute("role", "img");
  rendered.setAttribute("aria-labelledby", captionId);
  const message = makeElement("p", "topic-diagram-message");
  message.hidden = true;
  const sourceDetails = makeElement("details", "topic-diagram-source");
  sourceDetails.append(makeElement("summary", "", "Read diagram source"));
  const code = makeElement("pre", "guide-code");
  code.append(makeElement("code", "", source));
  sourceDetails.append(code);
  figure.append(caption, explanation, rendered, message, sourceDetails);
  return { figure, rendered, message };
}

async function renderMermaidDiagram(container, title, source, description) {
  const { figure, rendered, message } = createDiagramFigure(title, source, description);
  container.append(figure);
  try {
    if (source.length > MAX_DIAGRAM_LENGTH) {
      throw new RangeError(`Diagram source exceeds ${MAX_DIAGRAM_LENGTH} characters`);
    }
    const result = await mermaid.render(`knowledge_diagram_${++renderSequence}`, source);
    if (!purifier) throw new Error("DOMPurify is unavailable to sanitize the rendered diagram.");
    rendered.innerHTML = purifier.sanitize(result.svg, SVG_SANITIZE_OPTIONS);
    const svg = rendered.querySelector("svg");
    if (!svg) throw new Error("Mermaid returned no SVG element.");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-labelledby", figure.querySelector("figcaption").id);
  } catch (error) {
    message.hidden = false;
    message.textContent = "Diagram rendering failed. The source remains available above; no diagram result is being implied.";
    console.error(`Could not render diagram "${title}":`, error);
  }
  return message.hidden;
}

function clearVisuals() {
  curatedVisual.replaceChildren();
  mermaidVisuals.replaceChildren();
  visualCoverage.textContent = "";
}

async function renderTopicVisuals(record, level) {
  clearVisuals();
  const guideId = getCuratedVisualGuideId(record);
  let successful = 0;
  let attempted = 0;

  if (guideId) {
    const model = getVisualLearningModel(guideId, level);
    if (model) {
      attempted += 1;
      const success = await renderMermaidDiagram(
        curatedVisual,
        model.title,
        visualModelToMermaid(model),
        `${model.evidenceLabel}. ${model.evidenceNote} This is a conceptual learning model, not observed infrastructure.`,
      );
      if (success) successful += 1;
    }
  }

  const diagrams = [...stepContent.querySelectorAll("pre code.language-mermaid")];
  for (const [index, code] of diagrams.entries()) {
    const source = code.textContent;
    const pre = code.closest("pre");
    if (!pre) continue;
    const section = pre.closest(".topic-source-section");
    const sectionTitle = section?.querySelector("h4")?.textContent ?? record.title;
    const holder = makeElement("div", "topic-source-diagram");
    pre.replaceWith(holder);
    attempted += 1;
    const success = await renderMermaidDiagram(
      holder,
      `${sectionTitle} — source diagram ${index + 1}`,
      source,
      "Rendered from this record's Mermaid source. It is not live telemetry or proof of a real incident topology.",
    );
    if (success) successful += 1;
  }

  if (attempted) {
    visualCoverage.textContent = successful === attempted
      ? `${successful} of ${attempted} visual${attempted === 1 ? "" : "s"} rendered successfully.`
      : `${successful} of ${attempted} visual${attempted === 1 ? "" : "s"} rendered; failed diagrams show an explicit source fallback.`;
  } else {
    visualCoverage.textContent = "No curated or Mermaid visual is available for this record yet. The topic is readable in HTML, but visual coverage is incomplete.";
  }
}

function renderRelatedKnowledge(record, level) {
  relatedLinks.replaceChildren();
  const related = new Map();
  for (const reference of record.references ?? []) {
    if (reference.kind !== "internal") continue;
    const targetPath = reference.target.split("#", 1)[0];
    const target = documentsByPath.get(targetPath);
    if (target && target.topic_id !== record.topic_id) related.set(target.topic_id, target);
  }
  for (const target of related.values()) {
    const item = makeElement("li");
    item.append(makeTopicLink(target, level));
    relatedLinks.append(item);
  }
  if (!related.size) {
    relatedLinks.append(makeElement("li", "guide-empty", "No indexed related topics are linked from this source record."));
  }

  technicalSources.replaceChildren();
  for (const reference of record.references ?? []) {
    if (reference.kind !== "external" || !/^https:\/\//i.test(reference.target)) continue;
    const item = makeElement("li");
    const link = makeElement("a", "", reference.label);
    link.href = reference.target;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    item.append(link);
    technicalSources.append(item);
  }
  if (!technicalSources.childElementCount) {
    technicalSources.append(makeElement("li", "guide-empty", "No external technical reference is indexed for this record."));
  }
}

function renderAdjacentTopics(record, level) {
  const { previous, next } = getAdjacentTopics(documents, record.topic_id);
  for (const [link, topic, prefix] of [
    [previousTopicLink, previous, "Previous indexed topic"],
    [nextTopicLink, next, "Next indexed topic"],
  ]) {
    link.hidden = !topic;
    if (!topic) continue;
    link.textContent = `${prefix}: ${topic.title}`;
    link.href = getTopicHref(topic.topic_id, level);
    link.dataset.topicRoute = "true";
  }
}

function renderStep(record, preserveHeading = "") {
  if (preserveHeading) {
    const matchingStep = activeSections.findIndex((section) => section.heading === preserveHeading);
    if (matchingStep >= 0) activeStep = matchingStep;
  }
  activeStep = Math.min(activeStep, Math.max(activeSections.length - 1, 0));
  const selected = activeSections[activeStep];
  stepCount.textContent = activeSections.length
    ? `Learning step ${activeStep + 1} of ${activeSections.length}`
    : "No source sections";
  stepTitle.textContent = selected?.heading ?? "No section is available";
  renderStepSections(record, activeLevel, activeStep);
  previousStepButton.disabled = activeStep <= 0;
  nextStepButton.disabled = activeStep >= activeSections.length - 1;
}

async function renderTopic(topicId, level, { scroll = false } = {}) {
  const record = documentsById.get(topicId);
  reader.hidden = false;
  if (!record) {
    titleElement.textContent = "Topic not found";
    breadcrumb.textContent = "This topic ID is not in the current index.";
    summaryElement.textContent = "Search for a topic or return to Explore Knowledge.";
    stepContent.replaceChildren();
    clearVisuals();
    return;
  }

  const previousRecord = activeTopic;
  const previousHeading = previousRecord?.topic_id === record.topic_id
    ? activeSections[activeStep]?.heading ?? ""
    : "";
  activeTopic = record;
  activeLevel = level;
  reader.dataset.audience = level;
  const selection = selectLevelSections(record, level);
  activeSections = selection.sections;
  titleElement.textContent = record.title;
  breadcrumb.textContent = `${record.category} / ${record.path.split("/").slice(0, -1).join(" / ") || "Knowledge"}`;
  summaryElement.textContent = record.summary;
  categoryElement.textContent = `Technology/category: ${record.category}`;
  scenarioElement.textContent = `Scenario: ${record.scenario}`;
  contentStatusElement.textContent = `Content status: ${record.content_status ?? "NOT_RECORDED"}`;
  testStatusElement.textContent = `Test status: ${record.test_status ?? "NOT_RECORDED"}`;
  evidenceStatusElement.textContent = `Technical evidence: ${record.technical_evidence_status ?? "UNVERIFIED"}`;
  readinessNote.textContent = "These are source metadata labels. Rendering in HTML does not imply editorial approval, lab validation, environment validation, or a confirmed incident finding.";
  const profile = getLevelProfile(level);
  levelTitle.textContent = profile.title;
  levelDescription.textContent = selection.fallback
    ? `${profile.description} This record has no matching section headings for this level, so a small source-based fallback selection is shown.`
    : profile.description;
  sourceLink.href = sourceUrl(record.path);
  sourceLink.textContent = `View source Markdown: ${record.path}`;
  renderStep(record, previousHeading);
  renderRelatedKnowledge(record, level);
  renderAdjacentTopics(record, level);
  const visualResult = await renderTopicVisuals(record, level);
  if (scroll) reader.scrollIntoView({ block: "start" });
  return visualResult;
}

function selectedLevelFromRoute(url) {
  const requested = url.searchParams.get("level");
  return LEARNING_LEVELS.includes(requested) ? requested : "engineer";
}

function updateLevelControls(level) {
  for (const input of levelInputs) input.checked = input.value === level;
}

function updateRouteLevel(level) {
  const url = new URL(window.location.href);
  if (url.searchParams.has("topic")) url.searchParams.set("level", level);
  else url.searchParams.delete("level");
  window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
}

async function renderCurrentRoute({ scroll = false } = {}) {
  const url = new URL(window.location.href);
  const topicId = url.searchParams.get("topic");
  const level = selectedLevelFromRoute(url);
  updateLevelControls(level);
  activeLevel = level;
  if (!topicId) {
    reader.hidden = true;
    activeTopic = null;
    return;
  }
  await renderTopic(topicId, level, { scroll });
}

function routeTopicLinks(event) {
  if (
    event.defaultPrevented
    || event.button !== 0
    || event.metaKey
    || event.ctrlKey
    || event.shiftKey
    || event.altKey
  ) return;
  const link = event.target.closest("a[data-topic-route]");
  if (!link || link.target === "_blank") return;
  const destination = new URL(link.href, window.location.href);
  if (destination.origin !== window.location.origin) return;
  event.preventDefault();
  if (destination.searchParams.has("topic") && !destination.searchParams.has("view")) {
    destination.searchParams.set("view", "learn");
  }
  window.history.pushState({}, "", `${destination.pathname}${destination.search}${destination.hash}`);
  window.dispatchEvent(new CustomEvent("portal:routechange"));
  void renderCurrentRoute({ scroll: true });
}

export function initializeKnowledgeReader(index) {
  if (!validateIndexedTopicIds(index.documents)) {
    throw new Error("Knowledge reader initialization failed: missing or duplicate stable topic IDs.");
  }
  documents = index.documents;
  documentsById = new Map(documents.map((record) => [record.topic_id, record]));
  documentsByPath = new Map(documents.map((record) => [record.path, record]));

  document.addEventListener("click", routeTopicLinks);
  window.addEventListener("popstate", () => void renderCurrentRoute({ scroll: true }));
  for (const input of levelInputs) {
    input.addEventListener("change", () => {
      activeLevel = input.value;
      updateRouteLevel(activeLevel);
      if (activeTopic) {
        void renderTopic(activeTopic.topic_id, activeLevel);
      }
    });
  }
  previousStepButton.addEventListener("click", () => {
    if (!activeTopic) return;
    activeStep = Math.max(0, activeStep - 1);
    renderStep(activeTopic);
  });
  nextStepButton.addEventListener("click", () => {
    if (!activeTopic) return;
    activeStep = Math.min(activeSections.length - 1, activeStep + 1);
    renderStep(activeTopic);
  });
  void renderCurrentRoute();
}
