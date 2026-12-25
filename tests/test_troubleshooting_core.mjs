import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import {
  filterGuides,
  getEvidenceSections,
  getStepSections,
} from "../search/troubleshooting-core.mjs";

const guides = [
  {
    id: "jdk-version-drift",
    title: "JDK version drift",
    technology_id: "java-linux",
    technology: "Java / Linux",
    problem: "An endpoint may use an unapproved JDK.",
    search_terms: ["JAVA_HOME", "symlink"],
  },
  {
    id: "http-502",
    title: "HTTP 502 — Bad Gateway",
    technology_id: "http",
    technology: "HTTP",
    problem: "A gateway reports an invalid upstream response.",
    search_terms: ["proxy", "upstream"],
  },
];

test("guide search matches problem terms and respects technology selection", () => {
  assert.deepEqual(
    filterGuides(guides, "upstream", "http").map((guide) => guide.id),
    ["http-502"],
  );
  assert.deepEqual(
    filterGuides(guides, "jdk drift", "http"),
    [],
  );
  assert.deepEqual(
    filterGuides(guides, "java symlink", "").map((guide) => guide.id),
    ["jdk-version-drift"],
  );
});

test("audience depth selects source sections without synthesizing causes", () => {
  const sections = [
    { heading: "Symptoms", content: "A status is visible." },
    { heading: "Hypothesis Table", content: "Candidate causes require evidence." },
    { heading: "Timeline", content: "Record timestamps." },
  ];

  const beginner = getStepSections(sections, "understand", "beginner");
  const advanced = getStepSections(sections, "understand", "advanced");

  assert.deepEqual(beginner.map((section) => section.heading), ["Symptoms"]);
  assert.deepEqual(
    advanced.map((section) => section.heading),
    ["Symptoms", "Timeline"],
  );
  assert.deepEqual(
    getStepSections(sections, "analyze", "advanced").map((section) => section.heading),
    ["Hypothesis Table"],
  );
});

test("engineer workflow includes commands and comparisons for all four guide types", () => {
  const sections = [
    { heading: "Discover Java Executables", content: "Inspect the shell runtime." },
    { heading: "Request check from Windows PowerShell", content: "Observe the HTTP response." },
    { heading: "Hypothesis Table", content: "Compare evidence." },
    { heading: "Recovery Validation", content: "Check independent signals." },
  ];

  assert.deepEqual(
    getStepSections(sections, "gather", "engineer").map((section) => section.heading),
    ["Discover Java Executables", "Request check from Windows PowerShell"],
  );
  assert.deepEqual(
    getStepSections(sections, "analyze", "engineer").map((section) => section.heading),
    ["Hypothesis Table"],
  );
  assert.deepEqual(
    getStepSections(sections, "validate", "engineer").map((section) => section.heading),
    ["Recovery Validation"],
  );
});

test("evidence quality groups surface source-defined limitations and references", () => {
  const sections = [
    { heading: "Known Facts", content: "Protocol definition." },
    { heading: "Diagnostic Assumptions", content: "Candidates only." },
    { heading: "Missing Evidence", content: "No request trace." },
    { heading: "Confidence Limitations", content: "No root cause asserted." },
    { heading: "Technical References", content: "[RFC](https://example.test/rfc)" },
  ];

  const groups = getEvidenceSections(sections);
  assert.deepEqual(groups.map((group) => group.title), [
    "Known facts",
    "Diagnostic assumptions",
    "Missing evidence",
    "Confidence limitations",
    "Technical references",
  ]);
});

class TestElement {
  constructor(tagName = "div", value = "") {
    this.tagName = tagName.toUpperCase();
    this.value = value;
    this.children = [];
    this.listeners = new Map();
    this.attributes = new Map();
    this.dataset = {};
    this.disabled = false;
    this.checked = false;
    this._textContent = "";
  }

  set textContent(value) {
    this._textContent = String(value);
    this.children = [];
  }

  get textContent() {
    return this._textContent + this.children.map((child) => child.textContent).join("");
  }

  get childElementCount() {
    return this.children.length;
  }

  append(...children) {
    this.children.push(...children);
  }

  replaceChildren(...children) {
    this._textContent = "";
    this.children = [...children];
  }

  addEventListener(type, listener) {
    const listeners = this.listeners.get(type) ?? [];
    listeners.push(listener);
    this.listeners.set(type, listeners);
  }

  dispatch(type) {
    for (const listener of this.listeners.get(type) ?? []) {
      listener({ target: this });
    }
  }

  setAttribute(name, value) {
    this.attributes.set(name, value);
  }

  querySelectorAll(selector) {
    if (selector === "button[data-step]") {
      return this.children.filter((child) => child.tagName === "BUTTON" && child.dataset.step !== undefined);
    }
    return [];
  }
}

test("learning-level radios update guidance without resetting guide or step", async () => {
  const ids = [
    "guide-search",
    "guide-technology",
    "guide-problem",
    "learning-level-description",
    "guide-status",
    "guide-steps",
    "guide-stage-title",
    "guide-stage-lens",
    "guide-stage-content",
    "guide-previous",
    "guide-next",
    "guide-stage-count",
    "guide-source-links",
    "guide-evidence-groups",
    "visual-learning",
    "visual-learning-title",
    "visual-learning-kind",
    "visual-learning-overview",
    "visual-learning-label",
    "visual-learning-evidence",
    "visual-status-fact",
    "visual-learning-lanes",
    "visual-learning-decision",
    "visual-learning-question",
    "visual-learning-options",
    "visual-learning-sources",
  ];
  const elements = new Map(ids.map((id) => [id, new TestElement("div")]));
  elements.get("guide-technology").value = "java-linux";
  const radios = ["beginner", "engineer", "advanced"].map((level) => {
    const radio = new TestElement("input", level);
    radio.checked = level === "engineer";
    return radio;
  });
  const fakeDocument = {
    querySelector(selector) {
      return elements.get(selector.slice(1));
    },
    querySelectorAll(selector) {
      return selector === 'input[name="guide-audience"]' ? radios : [];
    },
    createElement(tagName) {
      return new TestElement(tagName);
    },
  };
  const originalDocument = globalThis.document;
  const hadDocument = Object.hasOwn(globalThis, "document");

  const httpSections = [
    "Problem Statement",
    "Symptoms",
    "Impact and Scope",
    "Request Path",
    "Evidence Collection",
    "Request check from Windows PowerShell",
    "Linux or Nginx",
    "Kubernetes",
    "Network and DNS",
    "Evidence That Alone Does Not Establish the Root Cause",
    "Timeline",
    "Hypothesis Table",
    "Safe Resolution",
    "Recovery Validation",
    "Prevention",
    "Known Facts",
    "Diagnostic Assumptions",
    "Missing Evidence",
    "Confidence Limitations",
  ].map((heading) => ({ heading, content: `${heading} source guidance.` }));
  const guides = [
    { id: "jdk-version-drift", title: "JDK version drift", technology_id: "java-linux", technology: "Java / Linux", problem: "JDK drift", search_terms: [], path: "02-troubleshooting/linux/jdk-version-drift.md", related_paths: ["01-fundamentals/linux/jdk-lifecycle-management.md"] },
    { id: "http-500", title: "HTTP 500", technology_id: "http", technology: "HTTP", problem: "Server error", search_terms: [], path: "issues/HTTP-500.md", related_paths: [] },
    { id: "http-502", title: "HTTP 502", technology_id: "http", technology: "HTTP", problem: "Bad gateway", search_terms: [], path: "issues/HTTP-502-Bad-Gateway.md", related_paths: [] },
    { id: "http-503", title: "HTTP 503", technology_id: "http", technology: "HTTP", problem: "Unavailable", search_terms: [], path: "issues/HTTP-503.md", related_paths: [] },
  ];
  const documents = guides.map((guide) => ({
    path: guide.path,
    topic_id: `topic-${guide.path.replace(/\.md$/i, "").toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
    title: guide.title,
    scenario: "KNOWN_FACT",
    sections: httpSections,
    references: [],
  }));
  documents.push({
    path: guides[0].related_paths[0],
    topic_id: "topic-01-fundamentals-linux-jdk-lifecycle-management",
    title: "JDK Lifecycle Management",
    sections: ["What Is Java?", "What Is a JDK?", "Beginner Concepts", "Architecture Diagram", "Common Misconceptions", "Troubleshooting Starter Examples"]
      .map((heading) => ({ heading, content: `${heading} fundamentals.` })),
    references: [],
  });

  globalThis.document = fakeDocument;
  try {
    const { initializeTroubleshooting } = await import("../search/troubleshooting.js?learning-level-test");
    initializeTroubleshooting({ guided_articles: guides, documents });

    radios.forEach((radio) => {
      radio.checked = radio.value === "beginner";
    });
    radios[0].dispatch("change");
    assert.match(elements.get("guide-stage-content").textContent, /What Is a JDK\? fundamentals/);
    assert.match(elements.get("guide-stage-content").textContent, /Open HTML topic: JDK Lifecycle Management/);
    assert.equal(elements.get("guide-problem").value, "jdk-version-drift");

    const technology = elements.get("guide-technology");
    technology.value = "http";
    technology.dispatch("change");
    const problem = elements.get("guide-problem");
    problem.value = "http-502";
    problem.dispatch("change");
    elements.get("guide-steps").children[1].dispatch("click");

    const lens = elements.get("guide-stage-lens");
    const stage = elements.get("guide-stage-content");
    const stageCount = elements.get("guide-stage-count");
    const observedGuidance = [];
    const observedVisualModels = [];
    for (const [index, level] of ["beginner", "engineer", "advanced"].entries()) {
      radios.forEach((radio) => {
        radio.checked = radio.value === level;
      });
      radios[index].dispatch("change");
      observedGuidance.push(`${lens.textContent}\n${stage.textContent}`);
      assert.equal(technology.value, "http");
      assert.equal(problem.value, "http-502");
      assert.equal(stageCount.textContent, "Step 2 of 6");
      assert.equal(elements.get("visual-learning").dataset.model, `http-502-${level}`);
      assert.equal(elements.get("visual-learning").dataset.audience, level);
      assert.equal(elements.get("visual-learning-options").children.length, 3);
      assert.match(elements.get("visual-status-fact").textContent, /RFC 9110/);
      observedVisualModels.push(elements.get("visual-learning-title").textContent);
      assert.match(elements.get("learning-level-description").textContent, new RegExp(level === "beginner" ? "Beginner / Fresher" : level === "advanced" ? "Advanced / SRE" : "Engineer"));
    }

    assert.equal(new Set(observedGuidance).size, 3);
    assert.equal(new Set(observedVisualModels).size, 3);
    assert.match(observedGuidance[0], /Request check from Windows PowerShell/);
    assert.match(observedGuidance[1], /Linux or Nginx/);
    assert.match(observedGuidance[2], /Confidence Limitations/);
    assert.match(elements.get("guide-source-links").children[0].href, /^\?topic=topic-issues-http-502-bad-gateway&level=advanced$/);
    assert.equal(elements.get("guide-source-links").children[2].textContent, "View source Markdown");
    assert.match(elements.get("guide-status").textContent, /Evidence label: KNOWN_FACT/);

    for (const [guideId, sourcePath] of [
      ["http-500", "../issues/HTTP-500.md"],
      ["http-503", "../issues/HTTP-503.md"],
    ]) {
      problem.value = guideId;
      problem.dispatch("change");
      assert.equal(elements.get("guide-technology").value, "http");
      assert.equal(problem.value, guideId);
      assert.match(elements.get("guide-source-links").children[0].href, new RegExp(`^\\?topic=topic-issues-${guideId}&level=advanced$`));
      assert.equal(elements.get("guide-source-links").children[2].href, sourcePath);
      assert.match(elements.get("guide-status").textContent, /Evidence label: KNOWN_FACT/);
    }
  } finally {
    if (hadDocument) {
      globalThis.document = originalDocument;
    } else {
      delete globalThis.document;
    }
  }
});

test("learning levels use labeled native radios with visible focus and narrow-layout rules", async () => {
  const html = await readFile(new URL("../search/index.html", import.meta.url), "utf8");
  const css = await readFile(new URL("../search/styles.css", import.meta.url), "utf8");
  for (const level of ["beginner", "engineer", "advanced"]) {
    assert.match(html, new RegExp(`<input id="learning-level-${level}" name="guide-audience" type="radio"`));
    assert.match(html, new RegExp(`<label for="learning-level-${level}">`));
  }
  assert.match(html, /<fieldset class="learning-level-selector"/);
  assert.match(html, /<legend>Choose your learning level<\/legend>/);
  assert.match(css, /\.learning-level-option input:focus-visible \+ label/);
  assert.match(css, /@media \(max-width: 760px\)/);
});
