import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

import { getVisualLearningModel } from "../search/visual-learning.mjs";

const audiences = ["beginner", "engineer", "advanced"];
const guideIds = ["jdk-version-drift", "http-500", "http-502", "http-503"];

test("each supported guide and audience has a distinct, explanatory visual model", () => {
  for (const guideId of guideIds) {
    const models = audiences.map((audience) => getVisualLearningModel(guideId, audience));
    assert.ok(models.every(Boolean), `${guideId} must cover all learning levels`);
    assert.equal(new Set(models.map((model) => model.title)).size, audiences.length);

    for (const model of models) {
      assert.equal(model.evidenceLabel, "KNOWN_FACT");
      assert.ok(model.overview.length > 20);
      assert.ok(model.evidenceNote.length > 20);
      assert.ok(model.lanes.length > 0);
      assert.ok(model.decision.options.length >= 3);
      for (const lane of model.lanes) {
        assert.ok(lane.nodes.length > 0);
        assert.equal(new Set(lane.nodes.map((node) => node.id)).size, lane.nodes.length);
      }
    }
  }
});

test("visual knowledge links resolve to repository records", async () => {
  for (const guideId of guideIds) {
    for (const audience of audiences) {
      const model = getVisualLearningModel(guideId, audience);
      const sourcePaths = new Set(model.sourcePaths ?? []);
      for (const lane of model.lanes) {
        for (const node of lane.nodes) {
          for (const path of node.sourcePaths ?? []) sourcePaths.add(path);
        }
      }
      for (const option of model.decision.options) {
        for (const path of option.sourcePaths ?? []) sourcePaths.add(path);
      }
      for (const path of sourcePaths) {
        await access(new URL(`../${path}`, import.meta.url));
      }
    }
  }
});

test("HTTP status visuals state protocol meaning without asserting incident causes", () => {
  const expectedFacts = {
    "http-500": /unexpected server condition/i,
    "http-502": /gateway or proxy receives an invalid response/i,
    "http-503": /currently unable to handle a request/i,
  };

  for (const [guideId, pattern] of Object.entries(expectedFacts)) {
    const model = getVisualLearningModel(guideId, "beginner");
    assert.match(model.statusFact, pattern);
    assert.match(model.statusFact, /does not|not conclusions/i);
    for (const audience of audiences) {
      const variant = getVisualLearningModel(guideId, audience);
      assert.match(variant.kind, /conceptual/i);
      assert.doesNotMatch(variant.statusFact, /root cause is/i);
    }
  }
});

test("JDK advanced visual labels canary as proposed and preserves unknown evidence", () => {
  const model = getVisualLearningModel("jdk-version-drift", "advanced");
  const nodes = model.lanes.flatMap((lane) => lane.nodes);
  const canary = nodes.find((node) => node.id === "canary-gate");

  assert.match(canary.caption, /not evidenced as used/i);
  assert.match(canary.detail, /proposed risk-control/i);
  assert.ok(model.decision.options.some((option) => /UNKNOWN/i.test(`${option.label} ${option.caption}`)));
});

test("HTTP source records retain official RFC references for the visual status fact", async () => {
  const index = JSON.parse(await readFile(
    new URL("../search/knowledge-index.json", import.meta.url),
    "utf8",
  ));
  for (const guideId of ["http-500", "http-502", "http-503"]) {
    const guide = index.guided_articles.find((item) => item.id === guideId);
    const record = index.documents.find((item) => item.path === guide.path);
    assert.ok(
      record.references.some((reference) =>
        reference.kind === "external" && reference.target.includes("rfc-editor.org/rfc/rfc9110"),
      ),
      `${guideId} should link RFC 9110`,
    );
  }
});

test("JDK fundamentals link the visual execution flow to official Java references", async () => {
  const index = JSON.parse(await readFile(
    new URL("../search/knowledge-index.json", import.meta.url),
    "utf8",
  ));
  const record = index.documents.find((item) =>
    item.path === "01-fundamentals/linux/jdk-lifecycle-management.md",
  );
  const targets = record.references.map((reference) => reference.target);

  assert.ok(targets.some((target) => target.includes("/javac.html")));
  assert.ok(targets.some((target) => target.includes("/jvms/se21/html/index.html")));
});

test("repository root HTML directs users to the visual portal rather than a file listing", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");

  assert.match(html, /href="search\/">Open visual troubleshooting portal<\/a>/);
  assert.match(html, /Why some pages look like text/);
  assert.match(html, /Beginner\/Fresher, Engineer, or Advanced\/SRE/);
});
