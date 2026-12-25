import { getTopicHref } from "./knowledge-reader-core.mjs";
import { getConsentState, scrubClientText } from "./analytics-client.mjs";

const STOP_WORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "by", "can", "do", "does",
  "for", "from", "how", "i", "in", "is", "it", "my", "of", "on", "or",
  "should", "the", "to", "what", "when", "where", "why", "with",
]);

function makeEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

export function answerLocallyFromIndex(question, documents, level = "engineer") {
  const safeQuestion = scrubClientText(question, 400);
  const terms = [...new Set(
    safeQuestion.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().split(/\s+/).filter((t) => t && !STOP_WORDS.has(t)),
  )];

  if (!terms.length) {
    return {
      question: safeQuestion,
      learning_level: level,
      evidence_sufficiency: "insufficient",
      answered_from: "static_local_index",
      level_guidance: "Enter a technical question to search KnowledgeHub.",
      verified_facts: [],
      possible_explanations: [],
      assumptions: [],
      unknown_information: ["No search terms provided."],
      internal_matches: [],
      external_results: [],
      official_reference_links: [],
      conflicts: [],
      limitations: [],
      security_notes: [],
      static_mode: true,
    };
  }

  const ranked = documents
    .map((doc) => {
      const title = String(doc.title || "").toLowerCase();
      const path = String(doc.path || "").toLowerCase();
      const headings = (doc.headings || []).join(" ").toLowerCase();
      const text = String(doc.text || "").toLowerCase();
      const matched = terms.filter((t) => text.includes(t) || title.includes(t) || headings.includes(t));
      if (!matched.length) return null;
      const coverage = matched.length / terms.length;
      let score = 0;
      for (const t of matched) {
        if (title.includes(t)) score += 12;
        if (path.includes(t)) score += 8;
        if (headings.includes(t)) score += 5;
        if (text.includes(t)) score += Math.min(text.split(t).length - 1, 4);
      }
      if (path.startsWith("templates/") || path.startsWith("schemas/")) score *= 0.45;
      if (coverage < 0.45 || score < 8) return null;
      return { doc, score, coverage };
    })
    .filter(Boolean)
    .sort((a, b) => b.coverage - a.coverage || b.score - a.score)
    .slice(0, 5);

  const top = ranked[0];
  const sufficient = Boolean(top && top.coverage >= 0.75 && top.score >= 16);
  const verifiedFacts = [];
  const possibleExplanations = [];
  const limitations = [
    "Running in static-only browser mode (e.g. GitHub Pages): live external documentation discovery, SQLite knowledge gap persistence, and server-side candidate creation require running scripts/portal_server.py.",
  ];

  if (top) {
    if (top.doc.scenario === "KNOWN_FACT" || top.doc.scenario === "REAL") {
      verifiedFacts.push(`[${top.doc.scenario}] ${top.doc.title}: ${top.doc.summary}`);
    } else {
      possibleExplanations.push(`[${top.doc.scenario}] ${top.doc.title}: ${top.doc.summary}`);
    }
  }

  return {
    question: safeQuestion,
    learning_level: level,
    level_guidance: `Static browser mode (${level}): displaying matched KnowledgeHub sources without external API discovery.`,
    evidence_sufficiency: sufficient ? "sufficient" : ranked.length ? "partial" : "insufficient",
    answered_from: sufficient ? "internal_knowledgehub" : "static_knowledge_gap",
    verified_facts: verifiedFacts,
    possible_explanations: possibleExplanations,
    assumptions: ["Environment versions, runtime configuration, and live host logs are not inspected by this static portal."],
    unknown_information: sufficient
      ? ["Live host telemetry is unknown."]
      : ["Internal KnowledgeHub coverage is insufficient for this question and external backend discovery is unavailable in static-only mode."],
    internal_matches: ranked.map(({ doc, score, coverage }) => ({
      topic_id: doc.topic_id,
      title: doc.title,
      path: doc.path,
      category: doc.category,
      scenario: doc.scenario,
      score,
      coverage,
      sections: (doc.sections || []).slice(0, 2).map((s) => ({ heading: s.heading, excerpt: String(s.content || "").slice(0, 280) })),
    })),
    external_results: [],
    official_reference_links: [],
    conflicts: [],
    limitations,
    security_notes: [],
    static_mode: true,
  };
}

export function initializeQAAssistant(container, { documents = [], getLevel, getBackendAvailable, analyticsClient } = {}) {
  if (!container) return null;

  let lastResult = null;
  let lastQuestion = "";
  let isLoading = false;

  const renderResultList = (parent, heading, items, className = "") => {
    const section = makeEl("section", `qa-block ${className}`);
    section.append(makeEl("h4", "", heading));
    if (!items || !items.length) {
      section.append(makeEl("p", "qa-empty", "None recorded for this query."));
      parent.append(section);
      return;
    }
    const ul = makeEl("ul", "qa-list");
    for (const item of items) {
      ul.append(makeEl("li", "", item));
    }
    section.append(ul);
    parent.append(section);
  };

  const submitQuestion = async (questionText) => {
    const trimmed = String(questionText || "").trim();
    if (!trimmed) return;
    lastQuestion = trimmed;
    const level = typeof getLevel === "function" ? getLevel() : "engineer";
    const backendUp = typeof getBackendAvailable === "function" ? getBackendAvailable() : false;

    isLoading = true;
    render();

    if (backendUp) {
      try {
        const consent = getConsentState();
        const response = await fetch("../api/qa/ask", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            question: trimmed,
            level,
            session_id: analyticsClient?.sessionId ?? "anon",
            consent_granted: consent.consentGranted,
            opt_in_name: consent.consentGranted ? consent.optInName : null,
            page_view: "qa-assistant",
          }),
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        lastResult = await response.json();
      } catch (err) {
        lastResult = answerLocallyFromIndex(trimmed, documents, level);
        lastResult.limitations = [
          `Backend Q&A endpoint unavailable (${err.message}); fell back to local static KnowledgeHub search.`,
        ];
      }
    } else {
      lastResult = answerLocallyFromIndex(trimmed, documents, level);
    }

    isLoading = false;
    render();
  };

  const render = () => {
    const level = typeof getLevel === "function" ? getLevel() : "engineer";
    const backendUp = typeof getBackendAvailable === "function" ? getBackendAvailable() : false;
    container.replaceChildren();

    const header = makeEl("div", "qa-header");
    const titleWrap = makeEl("div");
    titleWrap.append(
      makeEl("p", "eyebrow", "INTELLIGENT EVIDENCE-BASED Q&A"),
      makeEl("h2", "", "Ask an engineering question"),
      makeEl(
        "p",
        "qa-subtitle",
        backendUp
          ? "Searches KnowledgeHub first; if internal evidence is insufficient, queries allowlisted official docs and supplementary community APIs and records knowledge gaps for human verification."
          : "Static hosting mode detected: searches KnowledgeHub locally. External discovery and persistent knowledge-gap memory require running the local Python portal server.",
      ),
    );
    const modeBadge = makeEl(
      "span",
      `badge ${backendUp ? "" : "scenario"}`,
      backendUp ? "Live Intelligence Backend Connected" : "Static Fallback Mode (No Backend)",
    );
    header.append(titleWrap, modeBadge);

    const form = makeEl("form", "qa-form");
    const input = document.createElement("input");
    input.type = "search";
    input.id = "qa-question-input";
    input.placeholder = "Ask e.g. 'Why does HTTP 503 return Retry-After?' or 'How to debug Kubernetes CrashLoopBackOff?'";
    input.value = lastQuestion;
    input.setAttribute("aria-label", "Ask an engineering question");

    const askBtn = makeEl("button", "primary-button", isLoading ? "Searching evidence…" : "Ask with Evidence");
    askBtn.type = "submit";
    askBtn.id = "qa-submit-btn";
    askBtn.disabled = isLoading;

    form.append(input, askBtn);
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      void submitQuestion(input.value);
    });

    const quickPrompts = makeEl("div", "qa-quick-prompts");
    for (const sample of [
      "How to troubleshoot HTTP 503 Service Unavailable?",
      "Why does JAVA_HOME differ from shell java -version?",
      "Prometheus scrape target connection refused troubleshooting",
    ]) {
      const chip = makeEl("button", "home-topic-pill", sample);
      chip.type = "button";
      chip.addEventListener("click", () => {
        input.value = sample;
        void submitQuestion(sample);
      });
      quickPrompts.append(chip);
    }

    container.append(header, form, quickPrompts);

    if (!lastResult) return;

    const resultWrap = makeEl("div", "qa-result-panel");
    resultWrap.setAttribute("aria-live", "polite");

    const metaRow = makeEl("div", "qa-meta-row");
    metaRow.append(
      makeEl("span", "badge", `Category: ${lastResult.category || "General"}`),
      makeEl("span", "badge", `Sufficiency: ${String(lastResult.evidence_sufficiency).toUpperCase()}`),
      makeEl("span", "badge scenario", `Source: ${lastResult.answered_from}`),
      makeEl("span", "badge", `Level: ${level}`),
    );
    if (lastResult.gap_recorded) {
      metaRow.append(makeEl("span", "badge scenario", `Gap recorded · Candidates created: ${lastResult.candidate_entries_created ?? 0}`));
    }
    resultWrap.append(metaRow);

    if (lastResult.level_guidance) {
      resultWrap.append(makeEl("p", "qa-level-guidance", lastResult.level_guidance));
    }

    if (lastResult.conflicts?.length) {
      renderResultList(resultWrap, "Conflicting Evidence Detected", lastResult.conflicts, "qa-warning");
    }
    if (lastResult.security_notes?.length) {
      renderResultList(resultWrap, "Security Sanitization Applied (Untrusted External Content)", lastResult.security_notes, "qa-warning");
    }
    if (lastResult.limitations?.length) {
      renderResultList(resultWrap, "Retrieval Limitations", lastResult.limitations, "qa-limitation");
    }

    const fourGrid = makeEl("div", "qa-four-grid");
    renderResultList(fourGrid, "Verified Facts", lastResult.verified_facts, "qa-facts");
    renderResultList(fourGrid, "Possible Explanations", lastResult.possible_explanations, "qa-hypotheses");
    renderResultList(fourGrid, "Assumptions", lastResult.assumptions, "qa-assumptions");
    renderResultList(fourGrid, "Unknown Information", lastResult.unknown_information, "qa-unknowns");
    resultWrap.append(fourGrid);

    if (lastResult.internal_matches?.length) {
      const internalSec = makeEl("section", "qa-block");
      internalSec.append(makeEl("h4", "", "Internal KnowledgeHub Matches (Open in HTML Reader)"));
      const list = makeEl("ul", "qa-links-list");
      for (const match of lastResult.internal_matches) {
        const li = makeEl("li");
        const link = makeEl("a", "", `${match.title} (${match.path})`);
        link.href = getTopicHref(match.topic_id, level);
        link.dataset.topicRoute = "true";
        li.append(link, makeEl("span", "qa-match-meta", ` · ${match.scenario} · score ${match.score}`));
        list.append(li);
      }
      internalSec.append(list);
      resultWrap.append(internalSec);
    }

    if (lastResult.external_results?.length) {
      const extSec = makeEl("section", "qa-block");
      extSec.append(makeEl("h4", "", "Retrieved External Sources (Untrusted Excerpts · Candidate Memory Only)"));
      const list = makeEl("ul", "qa-links-list");
      for (const item of lastResult.external_results) {
        const li = makeEl("li", "qa-ext-item");
        const badge = makeEl(
          "span",
          `badge ${item.authority === "official_documentation" ? "" : "scenario"}`,
          item.authority === "official_documentation" ? "Official Doc" : "Community Lead",
        );
        const a = makeEl("a", "", `${item.source_name}: ${item.title}`);
        if (/^https:\/\//i.test(item.url)) {
          a.href = item.url;
          a.target = "_blank";
          a.rel = "noopener noreferrer";
        }
        const excerpt = makeEl("p", "qa-ext-excerpt", item.excerpt);
        li.append(badge, makeEl("span", "", " "), a, excerpt);
        list.append(li);
      }
      extSec.append(list);
      resultWrap.append(extSec);
    }

    if (lastResult.official_reference_links?.length) {
      const refSec = makeEl("section", "qa-block");
      refSec.append(makeEl("h4", "", "Official Documentation Entry Points"));
      const list = makeEl("ul", "qa-links-list");
      for (const ref of lastResult.official_reference_links) {
        const li = makeEl("li");
        const a = makeEl("a", "", `${ref.name} (${ref.category})`);
        a.href = ref.url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        li.append(a);
        if (ref.limitation_note) {
          li.append(makeEl("span", "qa-match-meta", ` — ${ref.limitation_note}`));
        }
        list.append(li);
      }
      refSec.append(list);
      resultWrap.append(refSec);
    }

    // Feedback row
    if (backendUp) {
      const fbRow = makeEl("div", "qa-feedback-row");
      fbRow.append(makeEl("span", "", "Was this evidence summary helpful?"));
      const statusMsg = makeEl("span", "qa-feedback-status", "");
      for (const [rating, label] of [["helpful", "Yes, helpful"], ["needs-improvement", "Needs better evidence"]]) {
        const btn = makeEl("button", "secondary-button", label);
        btn.type = "button";
        btn.addEventListener("click", async () => {
          const consent = getConsentState();
          try {
            const resp = await fetch("../api/feedback", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                session_id: analyticsClient?.sessionId ?? "anon",
                rating,
                topic: lastResult.question,
                learning_level: level,
                consent_granted: consent.consentGranted,
                opt_in_name: consent.consentGranted ? consent.optInName : null,
              }),
            });
            statusMsg.textContent = resp.ok ? "Feedback recorded anonymously." : "Could not record feedback.";
          } catch {
            statusMsg.textContent = "Feedback endpoint unreachable.";
          }
        });
        fbRow.append(btn);
      }
      fbRow.append(statusMsg);
      resultWrap.append(fbRow);
    }

    container.append(resultWrap);
  };

  render();

  return {
    refresh: render,
    ask: submitQuestion,
  };
}
