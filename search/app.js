"use strict";

import { initializeTroubleshooting } from "./troubleshooting.js";
import { initializeKnowledgeReader } from "./knowledge-reader.mjs";
import { getTopicHref } from "./knowledge-reader-core.mjs";
import { initializePortalUI } from "./portal-ui.mjs";

const queryInput = document.querySelector("#query");
const categorySelect = document.querySelector("#category");
const scenarioSelect = document.querySelector("#scenario");
const clearButton = document.querySelector("#clear");
const resultCount = document.querySelector("#result-count");
const resultsElement = document.querySelector("#results");
const levelInputs = [...document.querySelectorAll('input[name="guide-audience"]')];

const STOP_WORDS = new Set([
  "a", "an", "and", "can", "do", "for", "how", "i", "in", "is", "of", "on",
  "or", "the", "to", "what", "when", "where", "why",
]);

let documents = [];

function normalize(value) {
  return value
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function queryTerms(query) {
  return [...new Set(normalize(query).split(/\s+/).filter((term) => term && !STOP_WORDS.has(term)))];
}

function scoreDocument(document, terms, phrase) {
  if (!terms.length) {
    return 0;
  }

  const title = normalize(document.title);
  const path = normalize(document.path);
  const headings = normalize(document.headings.join(" "));
  const text = normalize(document.text);
  let score = 0;

  for (const term of terms) {
    const matches = [
      title.includes(term),
      path.includes(term),
      headings.includes(term),
      text.includes(term),
    ];
    if (!matches[3]) {
      return 0;
    }
    if (matches[0]) score += 12;
    if (matches[1]) score += 8;
    if (matches[2]) score += 5;
    score += Math.min(text.split(term).length - 1, 4);
  }

  if (phrase && title.includes(phrase)) {
    score += 10;
  } else if (phrase && headings.includes(phrase)) {
    score += 4;
  } else if (phrase && text.includes(phrase)) {
    score += 5;
  }
  return score;
}

function createBadge(label, scenario) {
  const badge = document.createElement("span");
  badge.className = scenario ? "badge scenario" : "badge";
  badge.textContent = label;
  return badge;
}

function createResult(record) {
  const article = document.createElement("article");
  article.className = "result-card";

  const headingRow = document.createElement("div");
  headingRow.className = "result-heading";

  const heading = document.createElement("h2");
  heading.className = "result-title";
  const link = document.createElement("a");
  const level = levelInputs.find((input) => input.checked)?.value ?? "engineer";
  link.href = getTopicHref(record.topic_id, level);
  link.dataset.topicRoute = "true";
  link.textContent = record.title;
  heading.append(link);

  const badges = document.createElement("div");
  badges.className = "badge-row";
  badges.append(createBadge(record.category, false));
  if (record.scenario !== "UNCLASSIFIED") {
    badges.append(createBadge(record.scenario, true));
  }
  headingRow.append(heading, badges);

  const path = document.createElement("p");
  path.className = "result-path";
  path.textContent = record.path;

  const summary = document.createElement("p");
  summary.className = "result-summary";
  summary.textContent = record.summary;

  article.append(headingRow, path, summary);
  return article;
}

function render() {
  const terms = queryTerms(queryInput.value);
  const phrase = normalize(queryInput.value);
  const category = categorySelect.value;
  const scenario = scenarioSelect.value;

  const rankedMatches = documents
    .filter((document) => !category || document.category === category)
    .filter((document) => !scenario || document.scenario === scenario)
    .map((document) => ({ document, score: scoreDocument(document, terms, phrase) }))
    .filter((result) => !terms.length || result.score > 0)
    .sort((left, right) => right.score - left.score || left.document.title.localeCompare(right.document.title));
  const strongMatches = rankedMatches.filter((result) => result.score >= 5);
  const matches = strongMatches.length ? strongMatches : rankedMatches;

  resultsElement.replaceChildren();
  if (!terms.length && !category && !scenario) {
    resultCount.textContent = `Showing all ${documents.length} indexed topics. Search by symptom, error code, technology, or filter below.`;
    resultsElement.append(...documents.map((doc) => createResult(doc)));
    return;
  }

  resultCount.textContent = `${matches.length} result${matches.length === 1 ? "" : "s"} found`;
  if (!matches.length) {
    const emptyState = document.createElement("p");
    emptyState.className = "empty-state";
    emptyState.textContent = "No matching documents. Try another term or broaden the filters.";
    resultsElement.append(emptyState);
    return;
  }

  resultsElement.append(...matches.map((result) => createResult(result.document)));
}

function populateCategories() {
  const categories = [...new Set(documents.map((document) => document.category))].sort();
  for (const category of categories) {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    categorySelect.append(option);
  }
}

async function loadIndex() {
  try {
    const response = await fetch("knowledge-index.json");
    if (!response.ok) {
      throw new Error(`Index request failed with HTTP ${response.status}`);
    }
    const index = await response.json();
    if (!Array.isArray(index.documents) || !index.documents.length) {
      throw new Error("The generated index contains no documents");
    }
    documents = index.documents;
    populateCategories();
    render();
    initializeTroubleshooting(index);
    initializeKnowledgeReader(index);
    initializePortalUI(index);
  } catch (error) {
    resultCount.textContent = "Search index unavailable.";
    const message = document.createElement("p");
    message.className = "empty-state";
    message.textContent = "Build the index with `python scripts/build_search_index.py`, then serve the repository over localhost.";
    resultsElement.replaceChildren(message);
    console.error("Could not load the knowledge search index:", error);
  }
}

queryInput.addEventListener("input", render);
categorySelect.addEventListener("change", render);
scenarioSelect.addEventListener("change", render);
for (const input of levelInputs) input.addEventListener("change", render);
clearButton.addEventListener("click", () => {
  queryInput.value = "";
  categorySelect.value = "";
  scenarioSelect.value = "";
  render();
  queryInput.focus();
});

loadIndex();
