import {
  getJdkJourneyModel,
  getPortalHref,
  getPreventionModel,
  isValidView,
  LEARNING_STAGES,
  NAV_VIEWS,
} from "./portal-core.mjs";
import { getTopicHref, LEARNING_LEVELS } from "./knowledge-reader-core.mjs";
import { initializeVisualLabs } from "./animations.mjs";
import { initializeScenarioSimulator } from "./simulator.mjs";
import { initializeArchitectureExplorer } from "./architecture-explorer.mjs";
import { createAnalyticsClient, scrubClientText } from "./analytics-client.mjs";
import { initializeQAAssistant } from "./qa-assistant.mjs";
import { initializeGovernancePanel } from "./admin-governance.mjs";

const THEME_STORAGE_KEY = "knowledgehub_theme";
const PROGRESS_STORAGE_KEY = "knowledgehub_learning_progress";

function readStoredProgress() {
  try {
    const raw = window.localStorage?.getItem(PROGRESS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return {
      completedStages: Array.isArray(parsed.completedStages) ? parsed.completedStages : [],
      visitedTopics: Array.isArray(parsed.visitedTopics) ? parsed.visitedTopics : [],
    };
  } catch {
    return { completedStages: [], visitedTopics: [] };
  }
}

function saveStoredProgress(progress) {
  try {
    window.localStorage?.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

export function initializeThemeToggle(button) {
  if (!button) return;

  const applyTheme = (theme) => {
    const safeTheme = theme === "dark" ? "dark" : "light";
    document.documentElement.dataset.theme = safeTheme;
    button.setAttribute("aria-pressed", safeTheme === "dark" ? "true" : "false");
    button.textContent = safeTheme === "dark" ? "Light theme" : "Dark theme";
    try {
      window.localStorage?.setItem(THEME_STORAGE_KEY, safeTheme);
    } catch {
      // Ignore storage failures
    }
  };

  let initial = "light";
  try {
    const stored = window.localStorage?.getItem(THEME_STORAGE_KEY);
    if (stored === "dark" || stored === "light") {
      initial = stored;
    } else if (window.matchMedia?.("(prefers-color-scheme: dark)")?.matches) {
      initial = "dark";
    }
  } catch {
    initial = "light";
  }

  applyTheme(initial);
  button.addEventListener("click", () => {
    applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
  });
}

export function initializePortalUI(index) {
  const documents = index.documents ?? [];
  const documentsByPath = new Map(documents.map((doc) => [doc.path, doc]));

  const navLinks = [...document.querySelectorAll("[data-nav-view]")];
  const viewSections = [...document.querySelectorAll("[data-view-section]")];
  const levelInputs = [...document.querySelectorAll('input[name="guide-audience"]')];
  const themeToggle = document.querySelector("#theme-toggle");

  const homeContainer = document.querySelector("#home-dashboard");
  const jdkJourneyContainer = document.querySelector("#jdk-journey-panel");
  const journeyBarContainer = document.querySelector("#learning-journey-bar");
  const labsContainer = document.querySelector("#visual-labs-container");
  const simContainer = document.querySelector("#scenario-simulator-container");
  const archContainer = document.querySelector("#architecture-explorer-container");
  const preventionContainer = document.querySelector("#prevention-container");
  const qaContainer = document.querySelector("#qa-assistant-container");
  const governanceContainer = document.querySelector("#governance-console-container");
  const privacyContainer = document.querySelector("#privacy-consent-container");
  const backToLearnBtn = document.querySelector("#reader-back-to-learn");

  let activeView = "home";
  let activeStage = "understand";
  let progress = readStoredProgress();
  let backendAvailable = false;

  const getLevel = () => levelInputs.find((input) => input.checked)?.value ?? "engineer";
  const getBackendAvailable = () => backendAvailable;

  const analyticsClient = createAnalyticsClient({
    getBackendAvailable,
    getLevel,
    getView: () => activeView,
  });
  analyticsClient.renderConsentBanner(privacyContainer);

  const openTopicByPath = (path) => {
    const record = documentsByPath.get(path);
    if (!record) return;
    const level = getLevel();
    const href = getTopicHref(record.topic_id, level);
    const url = new URL(href, window.location.href);
    url.searchParams.set("view", "learn");
    window.history.pushState({}, "", `${url.pathname}${url.search}${url.hash}`);
    window.dispatchEvent(new PopStateEvent("popstate"));
  };

  const navigateToView = (view, extras = {}) => {
    if (!isValidView(view)) return;
    const level = extras.level ?? getLevel();
    const url = new URL(getPortalHref({ view, level, ...extras }), window.location.href);
    window.history.pushState({}, "", `${url.pathname}${url.search}`);
    syncFromLocation();
  };

  initializeThemeToggle(themeToggle);

  const labsController = initializeVisualLabs(labsContainer, {
    getLevel,
    openTopicByPath,
    initialLabId: new URLSearchParams(window.location.search).get("lab") || "",
  });

  const simController = initializeScenarioSimulator(simContainer, {
    getLevel,
    openTopicByPath,
    initialScenarioId: new URLSearchParams(window.location.search).get("sim") || "",
  });

  const archController = initializeArchitectureExplorer(archContainer, {
    getLevel,
    openTopicByPath,
    documentsByPath,
  });

  const qaController = initializeQAAssistant(qaContainer, {
    documents,
    getLevel,
    getBackendAvailable,
    analyticsClient,
  });

  const governanceController = initializeGovernancePanel(governanceContainer, {
    getBackendAvailable,
    onIndexUpdated: async () => {
      try {
        const resp = await fetch("knowledge-index.json", { cache: "no-store" });
        if (resp.ok) {
          const fresh = await resp.json();
          if (Array.isArray(fresh.documents)) {
            documents.splice(0, documents.length, ...fresh.documents);
          }
        }
      } catch {
        // Ignore refresh error
      }
    },
  });

  void (async () => {
    try {
      const res = await fetch("../api/health", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        backendAvailable = Boolean(data?.ok);
      }
    } catch {
      backendAvailable = false;
    }
    qaController?.refresh();
    governanceController?.refresh();
    if (backendAvailable) {
      void analyticsClient.track("session_start", { mode: "python-intelligence-server" });
    }
  })();

  const renderHomeDashboard = () => {
    if (!homeContainer) return;
    const level = getLevel();
    const completedCount = progress.completedStages.length;
    homeContainer.replaceChildren();

    const cardsData = [
      {
        eyebrow: "PRIORITIZED JOURNEY",
        title: "JDK Lifecycle & Drift Mastery",
        desc: "Start with Java, JVM, JRE, JDK, JAVA_HOME, PATH, and symlinks, or jump into runtime diagnostics and Ansible standardization.",
        actionLabel: "Open JDK Visual Journey",
        onClick: () => navigateToView("learn"),
      },
      {
        eyebrow: "ANIMATED LABS",
        title: "Visual Labs & Request Animations",
        desc: "Watch animated HTTP 200/500/502/503 flows, Java symlink resolution, Ansible canary gates, and Kubernetes decision paths.",
        actionLabel: "Launch Visual Labs",
        onClick: () => navigateToView("visual-labs"),
      },
      {
        eyebrow: "SIMULATED PRACTICE",
        title: "Interactive Scenario Simulator",
        desc: "Trigger simulated JDK drift or HTTP 500/502/503 faults, collect read-only evidence, test hypotheses, and validate recovery.",
        actionLabel: "Open Simulator",
        onClick: () => navigateToView("troubleshoot"),
      },
      {
        eyebrow: "SYSTEM TOPOLOGY",
        title: "Clickable Architecture Explorer",
        desc: "Click Application, Server, Load Balancer, Database, Java Runtime, Network, Container, or Monitoring to inspect failure modes.",
        actionLabel: "Explore Architecture",
        onClick: () => navigateToView("architecture"),
      },
    ];

    const summaryStrip = document.createElement("div");
    summaryStrip.className = "home-summary-strip";
    summaryStrip.innerHTML = `
      <div>
        <strong>${documents.length}</strong>
        <span>Indexed Knowledge Topics</span>
      </div>
      <div>
        <strong>4</strong>
        <span>Interactive Scenario Simulations</span>
      </div>
      <div>
        <strong>4</strong>
        <span>Controllable SVG Animation Labs</span>
      </div>
      <div>
        <strong>${completedCount}/7</strong>
        <span>Local Journey Stages Checked</span>
      </div>
    `;

    const grid = document.createElement("div");
    grid.className = "home-cards-grid";
    for (const card of cardsData) {
      const el = document.createElement("article");
      el.className = "home-feature-card";
      el.innerHTML = `
        <p class="eyebrow">${card.eyebrow}</p>
        <h3>${card.title}</h3>
        <p>${card.desc}</p>
      `;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "primary-button";
      btn.textContent = card.actionLabel;
      btn.addEventListener("click", card.onClick);
      el.append(btn);
      grid.append(el);
    }

    const quickTopics = document.createElement("div");
    quickTopics.className = "home-quick-topics";
    quickTopics.innerHTML = `
      <h3>Featured HTML Learning Records (Level: ${level === "beginner" ? "Beginner / Fresher" : level === "advanced" ? "Advanced / SRE" : "Engineer"})</h3>
      <p class="home-quick-note">All links open in the formatted HTML Topic Reader. View Source Markdown remains available inside each topic.</p>
    `;
    const list = document.createElement("div");
    list.className = "home-topic-pills";
    const featuredPaths = [
      ["01-fundamentals/linux/jdk-lifecycle-management.md", "JDK Fundamentals"],
      ["02-troubleshooting/linux/jdk-version-drift.md", "JDK Version Drift"],
      ["06-runbooks/jdk-standardization-runbook.md", "JDK Runbook"],
      ["07-automation/ansible-jdk-lifecycle-management.md", "Ansible JDK Automation"],
      ["issues/HTTP-500.md", "HTTP 500"],
      ["issues/HTTP-502-Bad-Gateway.md", "HTTP 502 Bad Gateway"],
      ["issues/HTTP-503.md", "HTTP 503"],
      ["KNOWLEDGE_MAP.md", "Knowledge Map"],
    ];
    for (const [path, label] of featuredPaths) {
      const rec = documentsByPath.get(path);
      if (!rec) continue;
      const a = document.createElement("a");
      a.className = "home-topic-pill";
      a.href = getTopicHref(rec.topic_id, level);
      a.dataset.topicRoute = "true";
      a.textContent = label;
      list.append(a);
    }
    quickTopics.append(list);

    homeContainer.append(summaryStrip, grid, quickTopics);
  };

  const renderJourneyBar = () => {
    if (!journeyBarContainer) return;
    journeyBarContainer.replaceChildren();

    const header = document.createElement("div");
    header.className = "journey-bar-head";
    header.innerHTML = `
      <div>
        <p class="eyebrow">GUIDED 7-STAGE LEARNING JOURNEY</p>
        <h3>Track your study path (${progress.completedStages.length} of 7 stages marked locally)</h3>
      </div>
      <span class="journey-disclaimer">Local browser progress only — completing stages does not prove production competence.</span>
    `;

    const stepsList = document.createElement("div");
    stepsList.className = "journey-stages-row";

    const stageToView = {
      understand: "learn",
      explore: "architecture",
      visualize: "visual-labs",
      practice: "troubleshoot",
      troubleshoot: "troubleshoot",
      validate: "troubleshoot",
      prevent: "prevention",
    };

    for (const stage of LEARNING_STAGES) {
      const done = progress.completedStages.includes(stage.id);
      const isCurrent = activeStage === stage.id;
      const card = document.createElement("div");
      card.className = `journey-stage-card${isCurrent ? " is-active" : ""}${done ? " is-done" : ""}`;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "journey-stage-btn";
      btn.innerHTML = `
        <span class="journey-stage-num">${done ? "✓" : stage.number}</span>
        <strong>${stage.label}</strong>
        <span class="journey-stage-desc">${stage.summary}</span>
      `;
      btn.addEventListener("click", () => {
        activeStage = stage.id;
        const targetView = stageToView[stage.id] || "learn";
        navigateToView(targetView);
      });

      const markBtn = document.createElement("button");
      markBtn.type = "button";
      markBtn.className = "journey-mark-btn";
      markBtn.textContent = done ? "Completed (undo)" : "Mark studied";
      markBtn.addEventListener("click", () => {
        const set = new Set(progress.completedStages);
        if (set.has(stage.id)) set.delete(stage.id);
        else set.add(stage.id);
        progress = { ...progress, completedStages: [...set] };
        saveStoredProgress(progress);
        renderJourneyBar();
        renderHomeDashboard();
      });

      card.append(btn, markBtn);
      stepsList.append(card);
    }

    journeyBarContainer.append(header, stepsList);
  };

  const renderJdkJourney = () => {
    if (!jdkJourneyContainer) return;
    const level = getLevel();
    const model = getJdkJourneyModel(level);
    jdkJourneyContainer.replaceChildren();

    const header = document.createElement("div");
    header.className = "jdk-journey-header";
    header.innerHTML = `
      <div>
        <p class="eyebrow">FEATURED LEARNING PATHWAY · JDK & JAVA RUNTIME</p>
        <h2>${model.title}</h2>
        <p class="jdk-journey-subtitle">${model.subtitle}</p>
      </div>
      <span class="badge">${model.badge}</span>
    `;

    const grid = document.createElement("div");
    grid.className = "jdk-cards-grid";
    for (const card of model.cards) {
      const el = document.createElement("article");
      el.className = "jdk-concept-card";
      el.innerHTML = `
        <h3>${card.term}</h3>
        <p class="jdk-analogy">${card.analogy}</p>
        <p class="jdk-explanation">${card.explanation}</p>
        <pre class="guide-code"><code>${card.command}</code></pre>
        <p class="jdk-expected"><strong>Expected observation:</strong> ${card.expectedObservation}</p>
      `;
      grid.append(el);
    }

    const actions = document.createElement("div");
    actions.className = "jdk-journey-actions";

    const readBtn = document.createElement("button");
    readBtn.type = "button";
    readBtn.className = "primary-button";
    readBtn.textContent = "Read full JDK record in HTML";
    readBtn.addEventListener("click", () => openTopicByPath(model.sourcePath));

    const animBtn = document.createElement("button");
    animBtn.type = "button";
    animBtn.className = "secondary-button";
    animBtn.textContent = "Animate JAVA_HOME, PATH & Symlinks";
    animBtn.addEventListener("click", () => {
      labsController?.selectLab("jdk-runtime-resolution");
      navigateToView("visual-labs", { lab: "jdk-runtime-resolution" });
    });

    const simBtn = document.createElement("button");
    simBtn.type = "button";
    simBtn.className = "secondary-button";
    simBtn.textContent = "Simulate JDK Version Drift";
    simBtn.addEventListener("click", () => {
      simController?.selectScenario("jdk-version-drift");
      navigateToView("troubleshoot", { sim: "jdk-version-drift" });
    });

    actions.append(readBtn, animBtn, simBtn);

    const relatedRow = document.createElement("div");
    relatedRow.className = "jdk-related-links";
    relatedRow.append(document.createTextNode("Related HTML knowledge: "));
    model.relatedPaths.forEach((path, idx) => {
      const rec = documentsByPath.get(path);
      if (!rec) return;
      if (idx > 0) relatedRow.append(document.createTextNode(" · "));
      const a = document.createElement("a");
      a.href = getTopicHref(rec.topic_id, level);
      a.dataset.topicRoute = "true";
      a.textContent = rec.title;
      relatedRow.append(a);
    });

    jdkJourneyContainer.append(header, grid, actions, relatedRow);
  };

  const renderPreventionView = () => {
    if (!preventionContainer) return;
    const level = getLevel();
    const model = getPreventionModel(level);
    preventionContainer.replaceChildren();

    const header = document.createElement("div");
    header.className = "prevention-header";
    header.innerHTML = `
      <div>
        <p class="eyebrow">PREVENTION & RELIABILITY ENGINEERING</p>
        <h2>Preventive Controls, Guardrails & Closure Readiness</h2>
        <p class="prevention-summary">${model.summary}</p>
      </div>
      <a class="secondary-button" href="../dashboards/execution-status.html">Open Execution Status Dashboard</a>
    `;

    const grid = document.createElement("div");
    grid.className = "prevention-grid";
    for (const control of model.controls) {
      const card = document.createElement("article");
      card.className = "prevention-card";
      card.innerHTML = `
        <div class="prevention-card-top">
          <span class="badge">${control.domain}</span>
          <span class="badge scenario">${control.status}</span>
        </div>
        <h3>${control.title}</h3>
        <ul>${control.points.map((pt) => `<li>${pt}</li>`).join("")}</ul>
      `;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "secondary-button";
      btn.textContent = "Open source control in HTML reader";
      btn.addEventListener("click", () => openTopicByPath(control.sourcePath));
      card.append(btn);
      grid.append(card);
    }

    preventionContainer.append(header, grid);
  };

  const applyActiveView = (view) => {
    activeView = isValidView(view) ? view : "home";
    document.body.dataset.activeView = activeView;
    for (const link of navLinks) {
      const isMatch = link.dataset.navView === activeView;
      link.classList.toggle("is-active", isMatch);
      link.setAttribute("aria-current", isMatch ? "page" : "false");
    }
    for (const section of viewSections) {
      const views = section.dataset.viewSection.split(/\s+/);
      section.hidden = !views.includes(activeView);
    }
  };

  const syncFromLocation = () => {
    const params = new URLSearchParams(window.location.search);
    const requestedView = params.get("view");
    const hasTopic = params.has("topic");
    const labParam = params.get("lab");
    const simParam = params.get("sim");

    const resolvedView = requestedView && isValidView(requestedView)
      ? requestedView
      : hasTopic
        ? "learn"
        : "home";

    if (labParam) labsController?.selectLab(labParam);
    if (simParam) simController?.selectScenario(simParam);

    applyActiveView(resolvedView);
    void analyticsClient.track("page_visit", { view: resolvedView });
    const topicId = params.get("topic");
    if (topicId && !progress.visitedTopics.includes(topicId)) {
      progress = { ...progress, visitedTopics: [...progress.visitedTopics, topicId] };
      saveStoredProgress(progress);
      void analyticsClient.track("article_view", { topic: scrubClientText(topicId, 120) });
    }
  };

  for (const link of navLinks) {
    link.addEventListener("click", (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      event.preventDefault();
      navigateToView(link.dataset.navView);
    });
  }

  if (backToLearnBtn) {
    backToLearnBtn.addEventListener("click", () => {
      navigateToView("learn");
    });
  }

  for (const input of levelInputs) {
    input.addEventListener("change", () => {
      if (!LEARNING_LEVELS.includes(input.value)) return;
      renderHomeDashboard();
      renderJdkJourney();
      labsController?.refresh();
      simController?.refresh();
      archController?.refresh();
      qaController?.refresh();
      renderPreventionView();
      void analyticsClient.track("learning_level_change", { level: input.value });
    });
  }

  window.addEventListener("popstate", syncFromLocation);
  window.addEventListener("portal:routechange", syncFromLocation);

  renderHomeDashboard();
  renderJourneyBar();
  renderJdkJourney();
  renderPreventionView();
  syncFromLocation();

  return {
    navigateToView,
    refreshAll() {
      renderHomeDashboard();
      renderJourneyBar();
      renderJdkJourney();
      labsController?.refresh();
      simController?.refresh();
      archController?.refresh();
      qaController?.refresh();
      governanceController?.refresh();
      renderPreventionView();
    },
  };
}
