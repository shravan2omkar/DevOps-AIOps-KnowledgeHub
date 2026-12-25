import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import {
  getAdjacentTopics,
  getTopicHref,
  selectLevelSections,
  validateIndexedTopicIds,
} from "../search/knowledge-reader-core.mjs";
import { getVisualLearningModel, visualModelToMermaid } from "../search/visual-learning.mjs";

test("reader routes preserve stable topic IDs, selected depth, and source fragments", () => {
  assert.equal(
    getTopicHref("topic-02-troubleshooting-linux-jdk-version-drift", "beginner", "#hypothesis-table"),
    "?topic=topic-02-troubleshooting-linux-jdk-version-drift&level=beginner#hypothesis-table",
  );
  assert.throws(() => getTopicHref("topic-example", "expert"), /valid topic ID and learning level/);
});

test("level selection reports when it has to fall back to source sections", () => {
  const record = {
    title: "Runtime record",
    sections: [
      { heading: "Purpose", content: "Purpose details." },
      { heading: "Compliance", content: "Compliance details." },
      { heading: "Glossary", content: "Glossary details." },
      { heading: "Appendix", content: "Appendix details." },
    ],
  };
  assert.deepEqual(
    selectLevelSections(record, "beginner").sections.map((section) => section.heading),
    ["Purpose"],
  );
  const fallback = selectLevelSections(record, "engineer");
  assert.equal(fallback.fallback, true);
  assert.equal(fallback.sections.length, 3);
});

test("reader rejects duplicate topic IDs and resolves adjacent routes deterministically", () => {
  const topics = [
    { topic_id: "topic-a", title: "A" },
    { topic_id: "topic-b", title: "B" },
    { topic_id: "topic-c", title: "C" },
  ];
  assert.equal(validateIndexedTopicIds(topics), true);
  assert.equal(validateIndexedTopicIds([topics[0], topics[0]]), false);
  assert.deepEqual(getAdjacentTopics(topics, "topic-b"), {
    previous: topics[0],
    next: topics[2],
  });
  assert.deepEqual(getAdjacentTopics(topics, "missing"), { previous: null, next: null });
});

test("generated Mermaid diagrams escape untrusted labels and preserve the evidence decision", () => {
  const model = {
    title: "Safe test",
    lanes: [{
      title: 'Lane "one"',
      nodes: [
        { id: "first", label: "Start --> next", caption: "<script>alert(1)</script>" },
        { id: "second", label: "Check", caption: "Evidence | status" },
      ],
    }],
    decision: {
      question: "Is evidence sufficient?",
      options: [{ label: "Unknown", caption: "Keep it UNKNOWN" }],
    },
  };
  const source = visualModelToMermaid(model);
  assert.match(source, /^flowchart TD/m);
  assert.match(source, /evidence_decision/);
  assert.match(source, /decision_option_1/);
  assert.doesNotMatch(source, /<script>|<\/script>|\| status/);
});

test("all curated JDK and HTTP learning diagrams compile to bounded flowchart source", () => {
  for (const guideId of ["jdk-version-drift", "http-500", "http-502", "http-503"]) {
    for (const level of ["beginner", "engineer", "advanced"]) {
      const source = visualModelToMermaid(getVisualLearningModel(guideId, level));
      assert.match(source, /^flowchart TD/m);
      assert.ok(source.length < 16000, `${guideId}/${level} stays within the render limit`);
      assert.doesNotMatch(source, /\bclick\b|javascript:/i);
    }
  }
});

test("reader routes indexed Markdown links through the HTML topic view and sanitizes rendered content", async () => {
  const app = await readFile(new URL("../search/app.js", import.meta.url), "utf8");
  const reader = await readFile(new URL("../search/knowledge-reader.mjs", import.meta.url), "utf8");
  const html = await readFile(new URL("../search/index.html", import.meta.url), "utf8");
  assert.match(app, /getTopicHref\(record\.topic_id, level\)/);
  assert.match(app, /initializeKnowledgeReader\(index\)/);
  assert.match(reader, /purifier\.sanitize\(rendered, MARKDOWN_SANITIZE_OPTIONS\)/);
  assert.match(reader, /securityLevel: "strict"/);
  assert.match(reader, /sourceLink\.textContent = `View source Markdown:/);
  assert.match(html, /id="topic-reader"/);
});
