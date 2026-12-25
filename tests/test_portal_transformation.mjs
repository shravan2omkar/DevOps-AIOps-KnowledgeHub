import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

import {
  getJdkJourneyModel,
  getPortalHref,
  getPreventionModel,
  LEARNING_STAGES,
  NAV_VIEWS,
} from "../search/portal-core.mjs";
import { getAnimationFrames, getAnimationLabs } from "../search/animations.mjs";
import { getSimulationScenarios } from "../search/simulator.mjs";
import { getArchitectureComponents } from "../search/architecture-explorer.mjs";
import { answerLocallyFromIndex } from "../search/qa-assistant.mjs";
import { getConsentState, scrubClientText } from "../search/analytics-client.mjs";

test("portal navigation defines all 7 consistent platform views and learning stages", () => {
  assert.deepEqual(
    NAV_VIEWS.map((item) => item.label),
    ["HOME", "LEARN", "TROUBLESHOOT", "VISUAL LABS", "KNOWLEDGE EXPLORER", "ARCHITECTURE", "PREVENTION"],
  );
  assert.deepEqual(
    LEARNING_STAGES.map((stage) => stage.label),
    ["UNDERSTAND", "EXPLORE", "VISUALIZE", "PRACTICE", "TROUBLESHOOT", "VALIDATE", "PREVENT"],
  );
  assert.equal(getPortalHref({ view: "visual-labs", level: "beginner" }), "?view=visual-labs&level=beginner");
  assert.equal(getPortalHref({ view: "learn", topic: "topic-readme", level: "advanced" }), "?topic=topic-readme&level=advanced");
});

test("JDK learning journey differentiates Beginner, Engineer, and Advanced/SRE depth", async () => {
  const beginner = getJdkJourneyModel("beginner");
  const engineer = getJdkJourneyModel("engineer");
  const advanced = getJdkJourneyModel("advanced");

  assert.equal(beginner.cards.length, 8);
  const terms = beginner.cards.map((card) => card.term).join(" ");
  for (const required of ["Java", "JVM", "JRE", "JDK", "JAVA_HOME", "PATH", "Symbolic Link", "Version Drift"]) {
    assert.match(terms, new RegExp(required, "i"));
  }
  assert.notEqual(beginner.title, engineer.title);
  assert.notEqual(engineer.title, advanced.title);

  for (const model of [beginner, engineer, advanced]) {
    await access(new URL(`../${model.sourcePath}`, import.meta.url));
    for (const relPath of model.relatedPaths) {
      await access(new URL(`../${relPath}`, import.meta.url));
    }
  }
});

test("animation labs cover HTTP, JDK resolution, Ansible, and Kubernetes with multi-frame steps", async () => {
  const labs = getAnimationLabs();
  assert.deepEqual(
    labs.map((lab) => lab.id),
    ["http-request-flow", "jdk-runtime-resolution", "ansible-jdk-workflow", "k8s-troubleshooting-flow"],
  );
  for (const lab of labs) {
    assert.match(lab.evidenceBadge, /conceptual|RFC 9110|RECONSTRUCTED/i);
    await access(new URL(`../${lab.sourcePath}`, import.meta.url));
    for (const mode of lab.modes) {
      const { frames } = getAnimationFrames(lab.id, mode.id);
      assert.ok(frames.length >= 2, `${lab.id}/${mode.id} must have >= 2 frames`);
      for (const frame of frames) {
        assert.ok(frame.beginner && frame.engineer && frame.advanced);
      }
    }
  }
});

test("scenario simulator covers JDK drift and HTTP 500/502/503 with explicit simulation labeling", async () => {
  const scenarios = getSimulationScenarios();
  assert.deepEqual(
    scenarios.map((s) => s.id),
    ["jdk-version-drift", "http-500", "http-502", "http-503"],
  );
  for (const scenario of scenarios) {
    await access(new URL(`../${scenario.sourcePath}`, import.meta.url));
    assert.ok(scenario.evidenceChecks.length >= 2);
    assert.ok(scenario.diagnosticPaths.some((p) => p.isSafe));
    assert.ok(scenario.diagnosticPaths.some((p) => !p.isSafe));
    assert.ok(scenario.recoveryChecks.every((c) => /SIMULATED/.test(c)));
    assert.ok(scenario.prevention.length >= 2);
  }
});

test("architecture explorer includes all 8 required clickable components linked to repository records", async () => {
  const components = getArchitectureComponents();
  const labels = new Set(components.map((c) => c.label));
  for (const required of [
    "APPLICATION",
    "SERVER",
    "LOAD BALANCER",
    "DATABASE",
    "JAVA RUNTIME",
    "NETWORK COMPONENT",
    "CONTAINER",
    "MONITORING COMPONENT",
  ]) {
    assert.ok(labels.has(required), `Missing clickable architecture component: ${required}`);
  }
  for (const comp of components) {
    assert.ok(comp.responsibility.beginner && comp.responsibility.engineer && comp.responsibility.advanced);
    for (const path of comp.knowledgePaths) {
      await access(new URL(`../${path}`, import.meta.url));
    }
  }
});

test("learner-facing landing and portal HTML do not direct learners to raw .md URLs", async () => {
  const rootHtml = await readFile(new URL("../index.html", import.meta.url), "utf8");
  const portalHtml = await readFile(new URL("../search/index.html", import.meta.url), "utf8");

  assert.doesNotMatch(rootHtml, /href="[^"]*\.md"/i);
  assert.doesNotMatch(portalHtml, /href="[^"]*\.md"/i);
  for (const navLabel of ["HOME", "LEARN", "TROUBLESHOOT", "VISUAL LABS", "KNOWLEDGE EXPLORER", "ARCHITECTURE", "PREVENTION"]) {
    assert.match(rootHtml, new RegExp(`>${navLabel}<`));
    assert.match(portalHtml, new RegExp(`>${navLabel}<`));
  }
  assert.match(portalHtml, /id="theme-toggle"/);
  assert.match(portalHtml, /id="scenario-simulator-container"/);
  assert.match(portalHtml, /id="visual-labs-container"/);
  assert.match(portalHtml, /id="architecture-explorer-container"/);
  assert.match(portalHtml, /id="prevention-container"/);
});

test("prevention model resolves all control source records", async () => {
  const model = getPreventionModel("advanced");
  assert.equal(model.controls.length, 3);
  for (const ctrl of model.controls) {
    await access(new URL(`../${ctrl.sourcePath}`, import.meta.url));
  }
});

test("knowledge reader resolves internal links relative to repository root for subpath hosting", async () => {
  const reader = await readFile(new URL("../search/knowledge-reader.mjs", import.meta.url), "utf8");
  assert.match(reader, /function repoRootUrl\(\)/);
  assert.match(reader, /new URL\("\.\.\/", window\.location\.href\)/);
  assert.doesNotMatch(reader, /new URL\(`\/\$\{record\.path\}`, window\.location\.origin\)/);
});

test("static GitHub Pages fallback answers internal questions and discloses backend limitation for gaps", () => {
  const docs = [{
    topic_id: "topic-issues-http-503",
    title: "HTTP 503 Service Unavailable",
    path: "issues/HTTP-503.md",
    category: "Issues",
    scenario: "KNOWN_FACT",
    headings: ["HTTP 503 Service Unavailable", "Diagnostic Commands"],
    summary: "RFC 9110 defines 503 for a server currently unable to handle a request.",
    text: "http 503 service unavailable retry after overload maintenance",
    sections: [{ heading: "Problem Statement", content: "Server currently unable to handle a request." }],
  }];

  const known = answerLocallyFromIndex("HTTP 503 Service Unavailable Retry-After", docs, "beginner");
  assert.equal(known.evidence_sufficiency, "sufficient");
  assert.equal(known.static_mode, true);
  assert.ok(known.verified_facts.length >= 1);

  const unknown = answerLocallyFromIndex("Exotic unknown database vacuum lock failure", docs, "engineer");
  assert.equal(unknown.evidence_sufficiency, "insufficient");
  assert.match(unknown.limitations[0], /GitHub Pages|static-only/i);
});

test("privacy client defaults to anonymous mode and scrubs sensitive strings", () => {
  const state = getConsentState();
  assert.equal(state.consentGranted, false);
  assert.equal(state.optInName, "");

  const scrubbed = scrubClientText("password=MySecret99 email=user@corp.local ip=192.168.10.5");
  assert.doesNotMatch(scrubbed, /MySecret99|user@corp\.local|192\.168\.10\.5/);
});

test("Q&A and governance UI modules avoid innerHTML on untrusted data and hardcoding admin tokens", async () => {
  const qa = await readFile(new URL("../search/qa-assistant.mjs", import.meta.url), "utf8");
  const gov = await readFile(new URL("../search/admin-governance.mjs", import.meta.url), "utf8");
  assert.doesNotMatch(qa, /\.innerHTML\s*=/);
  assert.doesNotMatch(gov, /\.innerHTML\s*=/);
  assert.match(gov, /X-Admin-Token/);
});
