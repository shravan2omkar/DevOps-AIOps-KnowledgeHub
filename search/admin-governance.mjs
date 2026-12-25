function makeEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

export function initializeGovernancePanel(container, { getBackendAvailable, onIndexUpdated } = {}) {
  if (!container) return null;

  let adminToken = "";
  let overview = null;
  let errorMessage = "";

  const fetchOverview = async () => {
    errorMessage = "";
    if (!adminToken) {
      overview = null;
      render();
      return;
    }
    try {
      const response = await fetch("../api/admin/overview", {
        headers: { "X-Admin-Token": adminToken },
      });
      const data = await response.json();
      if (!response.ok) {
        overview = null;
        errorMessage = data.error || `HTTP ${response.status}`;
      } else {
        overview = data;
      }
    } catch (err) {
      overview = null;
      errorMessage = `Unable to reach governance endpoint (${err.message}).`;
    }
    render();
  };

  const performEntryAction = async (endpoint) => {
    errorMessage = "";
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Admin-Token": adminToken,
        },
        body: JSON.stringify({ reviewer: "local-operator" }),
      });
      const data = await response.json();
      if (!response.ok) {
        errorMessage = data.error || `Action failed (HTTP ${response.status})`;
        render();
        return;
      }
      if (data.index_rebuilt && typeof onIndexUpdated === "function") {
        await onIndexUpdated();
      }
      await fetchOverview();
    } catch (err) {
      errorMessage = `Action failed: ${err.message}`;
      render();
    }
  };

  const render = () => {
    const backendUp = typeof getBackendAvailable === "function" ? getBackendAvailable() : false;
    container.replaceChildren();

    const header = makeEl("div", "governance-header");
    header.append(
      makeEl("p", "eyebrow", "LOCAL OPERATOR GOVERNANCE · KNOWLEDGE MEMORY & GAPS"),
      makeEl("h2", "", "Knowledge Gap & Candidate Review Console"),
      makeEl(
        "p",
        "governance-note",
        "Restricted to localhost (127.0.0.1) with the host-local operator token (%LOCALAPPDATA%\\KnowledgeHubPortal\\admin-token.txt). Never exposed on LAN or GitHub Pages.",
      ),
    );
    container.append(header);

    if (!backendUp) {
      container.append(
        makeEl(
          "p",
          "empty-state",
          "Governance and SQLite knowledge memory are unavailable in static-only mode. Run scripts/portal_server.py locally on 127.0.0.1 to review candidates and knowledge gaps.",
        ),
      );
      return;
    }

    const authForm = makeEl("form", "governance-auth-form");
    const tokenInput = document.createElement("input");
    tokenInput.type = "password";
    tokenInput.id = "admin-token-input";
    tokenInput.placeholder = "Paste local operator token from admin-token.txt";
    tokenInput.value = adminToken;
    tokenInput.autocomplete = "off";
    tokenInput.setAttribute("aria-label", "Local operator admin token");

    const loadBtn = makeEl("button", "secondary-button", "Load Governance View");
    loadBtn.type = "submit";
    loadBtn.id = "admin-load-btn";

    authForm.append(tokenInput, loadBtn);
    authForm.addEventListener("submit", (event) => {
      event.preventDefault();
      adminToken = tokenInput.value.trim();
      void fetchOverview();
    });
    container.append(authForm);

    if (errorMessage) {
      container.append(makeEl("p", "qa-warning", errorMessage));
    }

    if (!overview) return;

    const summary = overview.summary || {};
    const stats = makeEl("div", "home-summary-strip");
    for (const [val, label] of [
      [summary.candidate_count ?? 0, "Pending Candidates"],
      [summary.approved_count ?? 0, "Approved & Indexed"],
      [summary.outdated_count ?? 0, "Outdated Entries"],
      [summary.open_gaps_count ?? 0, "Open Knowledge Gaps"],
      [summary.validation_failures_count ?? 0, "Validation Failures"],
      [summary.total_anonymous_events ?? 0, "Anonymous Events"],
    ]) {
      const box = makeEl("div");
      box.append(makeEl("strong", "", String(val)), makeEl("span", "", label));
      stats.append(box);
    }
    container.append(stats);

    // Candidates list
    const candSec = makeEl("section", "qa-block");
    candSec.append(makeEl("h3", "", "Candidate Knowledge Entries (Pending Human Verification)"));
    if (!overview.candidates?.length) {
      candSec.append(makeEl("p", "qa-empty", "No pending candidates right now."));
    } else {
      for (const cand of overview.candidates) {
        const card = makeEl("article", "gov-entry-card");
        card.append(
          makeEl("strong", "", `${cand.topic} (${cand.technical_category})`),
          makeEl("p", "", `Question: ${cand.original_question}`),
          makeEl("p", "", `Source (${cand.source_authority}): ${cand.source_title} — ${cand.source_url}`),
          makeEl("p", "", `Evidence: ${cand.supporting_evidence}`),
        );
        if (cand.conflict_notes) {
          card.append(makeEl("p", "qa-warning", `Conflict / Security Notes: ${cand.conflict_notes}`));
        }
        const actions = makeEl("div", "gov-entry-actions");
        const approveBtn = makeEl("button", "primary-button", "Approve & Index");
        approveBtn.type = "button";
        approveBtn.addEventListener("click", () => void performEntryAction(`../api/admin/candidates/${cand.entry_id}/approve`));
        const rejectBtn = makeEl("button", "secondary-button", "Reject");
        rejectBtn.type = "button";
        rejectBtn.addEventListener("click", () => void performEntryAction(`../api/admin/candidates/${cand.entry_id}/reject`));
        actions.append(approveBtn, rejectBtn);
        card.append(actions);
        candSec.append(card);
      }
    }
    container.append(candSec);

    // Approved & Outdated list
    const approvedSec = makeEl("section", "qa-block");
    approvedSec.append(makeEl("h3", "", "Approved & Outdated Knowledge Memory"));
    const allManaged = [...(overview.approved || []), ...(overview.outdated || [])];
    if (!allManaged.length) {
      approvedSec.append(makeEl("p", "qa-empty", "No approved or outdated discovered entries yet."));
    } else {
      for (const item of allManaged) {
        const card = makeEl("article", "gov-entry-card");
        card.append(
          makeEl("strong", "", `${item.topic} [${item.review_status.toUpperCase()}]`),
          makeEl("p", "", `Markdown: ${item.approved_markdown_path || "N/A"} · Last validated: ${item.last_validation_timestamp}`),
        );
        const actions = makeEl("div", "gov-entry-actions");
        if (item.review_status === "approved") {
          const outBtn = makeEl("button", "secondary-button", "Mark Outdated");
          outBtn.type = "button";
          outBtn.addEventListener("click", () => void performEntryAction(`../api/admin/entries/${item.entry_id}/outdated`));
          actions.append(outBtn);
        } else {
          const revalBtn = makeEl("button", "primary-button", "Revalidate");
          revalBtn.type = "button";
          revalBtn.addEventListener("click", () => void performEntryAction(`../api/admin/entries/${item.entry_id}/revalidate`));
          actions.append(revalBtn);
        }
        card.append(actions);
        approvedSec.append(card);
      }
    }
    container.append(approvedSec);

    // Gaps & Frequent Topics
    const gapsSec = makeEl("section", "qa-block");
    gapsSec.append(makeEl("h3", "", "Knowledge Gaps & Frequently Requested Topics"));
    if (overview.frequently_requested_topics?.length) {
      const freqList = makeEl("ul", "qa-list");
      for (const t of overview.frequently_requested_topics) {
        freqList.append(makeEl("li", "", `${t.topic} (${t.count} request${t.count === 1 ? "" : "s"})`));
      }
      gapsSec.append(makeEl("h4", "", "Frequently Requested Topics"), freqList);
    }
    if (overview.knowledge_gaps?.length) {
      const gapList = makeEl("ul", "qa-list");
      for (const g of overview.knowledge_gaps) {
        gapList.append(makeEl("li", "", `[${g.status}] ${g.sanitized_question} (${g.technical_category}, seen ${g.occurrence_count}x)`));
      }
      gapsSec.append(makeEl("h4", "", "Recorded Knowledge Gaps"), gapList);
    } else {
      gapsSec.append(makeEl("p", "qa-empty", "No knowledge gaps recorded."));
    }
    container.append(gapsSec);

    // Validation Logs
    if (overview.source_validation_logs?.length) {
      const logSec = makeEl("section", "qa-block");
      logSec.append(makeEl("h3", "", "Recent External Source Validation Logs"));
      const ul = makeEl("ul", "qa-list");
      for (const log of overview.source_validation_logs.slice(0, 12)) {
        ul.append(makeEl("li", "", `[${log.status}] ${log.source_id}: ${log.detail} (${log.created_at})`));
      }
      logSec.append(ul);
      container.append(logSec);
    }
  };

  render();

  return { refresh: render };
}
