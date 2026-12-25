export const SIMULATION_SCENARIOS = [
  {
    id: "jdk-version-drift",
    title: "JDK Version Drift (Linux Endpoint)",
    category: "Java / Linux",
    sourcePath: "02-troubleshooting/linux/jdk-version-drift.md",
    relatedPaths: [
      "01-fundamentals/linux/jdk-lifecycle-management.md",
      "06-runbooks/jdk-standardization-runbook.md",
      "08-prevention/jdk-compliance-control.md",
    ],
    normalArchitecture: {
      summary: "Approved policy specifies JDK 21. Package inventory, /usr/bin/java symlink, JAVA_HOME, and the running application service all resolve to /usr/lib/jvm/jdk-21-approved.",
      nodes: ["Approved Policy (JDK 21)", "Package Inventory (jdk-21)", "Symlink (/usr/bin/java -> jdk-21)", "Service Launcher (JAVA_HOME=jdk-21)", "Running App Process (Healthy)"],
    },
    simulatedFailure: {
      triggerLabel: "Simulate JDK Drift After Partial Patching",
      headline: "Simulated State: Package inventory shows JDK 21 installed, but a stale symlink and service override still point to unapproved JDK 11.",
      faultNodes: [
        { label: "Package Inventory", state: "ok", detail: "jdk-21 + legacy jdk-11 both present" },
        { label: "Shell Symlink", state: "warn", detail: "/usr/bin/java -> jdk-11 (stale)" },
        { label: "Service Launcher", state: "error", detail: "JAVA_HOME=/usr/lib/jvm/jdk-11" },
        { label: "App Startup", state: "error", detail: "UnsupportedClassVersionError (class file 65.0)" },
      ],
    },
    symptoms: {
      beginner: "After a deployment, the Java application fails to start and compliance reports flag an unapproved JDK version — even though JDK 21 was installed on the server.",
      engineer: "Simulated service fails startup with UnsupportedClassVersionError (compiled for Java 21, running on Java 11). `java -version` in SSH also reports Java 11 despite JDK 21 package presence.",
      advanced: "Simulated host reports conflicting state: package manager confirms JDK 21, yet runtime symlink and service unit still bind to legacy JDK 11. Removing JDK 11 blindly would break startup.",
    },
    evidenceChecks: [
      {
        id: "shell-java",
        label: "Check interactive shell PATH & symlink",
        command: "command -v java && readlink -f \"$(command -v java)\" && java -version",
        simulatedOutput: "/usr/bin/java\n/usr/lib/jvm/jdk-11.0.22/bin/java\nopenjdk version \"11.0.22\" (SIMULATED)",
        supportsHypothesis: "stale-symlink",
        note: "Proves what the interactive shell resolves, not yet what systemd/service uses.",
      },
      {
        id: "service-proc",
        label: "Inspect service config & running process target",
        command: "systemctl show my-java-app -p Environment && readlink -f \"/proc/<SIM_PID>/exe\"",
        simulatedOutput: "Environment=JAVA_HOME=/usr/lib/jvm/jdk-11.0.22\nProcess failed before binding HTTP port (SIMULATED)",
        supportsHypothesis: "service-override",
        note: "Confirms the service launcher explicitly points JAVA_HOME at JDK 11.",
      },
      {
        id: "pkg-inventory",
        label: "Query installed JDK directories",
        command: "ls -la /usr/lib/jvm",
        simulatedOutput: "jdk-11.0.22/\njdk-21.0.5-approved/ (SIMULATED)",
        supportsHypothesis: "dual-install",
        note: "Both JDK 11 and JDK 21 are on disk; JDK 21 was installed but never activated.",
      },
    ],
    hypotheses: [
      { id: "stale-symlink", title: "Symlink / alternatives still point to JDK 11", status: "Supported by simulated shell check" },
      { id: "service-override", title: "Service unit overrides JAVA_HOME to JDK 11", status: "Supported by simulated service check" },
      { id: "missing-jdk21", title: "JDK 21 package was never installed", status: "Weakened by /usr/lib/jvm inventory" },
    ],
    diagnosticPaths: [
      {
        id: "delete-jdk11",
        label: "Immediately delete JDK 11 package to force JDK 21",
        isSafe: false,
        feedback: "Unsafe! Deleting JDK 11 while the service's JAVA_HOME and symlink still point to it leaves a broken path and blocks rollback.",
      },
      {
        id: "align-verify",
        label: "Verify app compatibility with JDK 21, capture rollback state, then update symlink & service JAVA_HOME",
        isSafe: true,
        feedback: "Correct GOAT path! Confirming app compatibility, preserving rollback state, and aligning both symlink and service JAVA_HOME resolves drift safely.",
      },
      {
        id: "trust-shell-only",
        label: "Fix only the shell symlink and skip inspecting service config",
        isSafe: false,
        feedback: "Incomplete! The service overrides JAVA_HOME explicitly, so fixing only /usr/bin/java leaves the service broken.",
      },
    ],
    interpretation: {
      beginner: "Installing JDK 21 did not switch the app automatically because PATH symlinks and the service's JAVA_HOME note still pointed to JDK 11.",
      engineer: "Evidence proves dual-package state plus both a stale alternatives symlink and an explicit JAVA_HOME override in the service definition.",
      advanced: "Correlated package, symlink, and service evidence explains the startup failure; remediation must stay scoped, reversible, and application-owner approved.",
    },
    remediation: {
      preconditions: ["Application owner confirms JDK 21 compatibility", "Host is in approved allowlist", "Previous symlink target & unit file backed up"],
      action: "Update /etc/alternatives/java symlink and service JAVA_HOME to /usr/lib/jvm/jdk-21.0.5-approved, reload service unit, and restart within approved window.",
      stopCondition: "Stop and roll back to JDK 11 symlink/unit backup if startup fails or health probe degrades.",
    },
    recoveryChecks: [
      "Shell `readlink -f $(command -v java)` resolves to `/usr/lib/jvm/jdk-21.0.5-approved/bin/java` (SIMULATED)",
      "Service `/proc/<PID>/exe` matches JDK 21 and health endpoint returns expected status (SIMULATED)",
      "Host inventory classifies endpoint `COMPLIANT` with timestamp and policy revision (SIMULATED)",
    ],
    prevention: [
      "Use idempotent Ansible lifecycle tasks that align packages, symlinks, and service config together.",
      "Gate unsupported JDK removal on post-switchover application validation.",
      "Run scheduled read-only drift detection distinguishing COMPLIANT, APPROVED_EXCEPTION, and UNKNOWN.",
    ],
  },
  {
    id: "http-500",
    title: "HTTP 500 — Internal Server Error",
    category: "HTTP",
    sourcePath: "issues/HTTP-500.md",
    relatedPaths: ["knowledge/http-errors/500-Internal-Server-Error.md"],
    normalArchitecture: {
      summary: "Client -> Edge Gateway -> Application Service -> Database all process requests within baseline latency and return HTTP 200.",
      nodes: ["Client Probe", "Edge Gateway (200)", "Application Service (Healthy)", "Database (Healthy)"],
    },
    simulatedFailure: {
      triggerLabel: "Simulate Application Runtime Condition",
      headline: "Simulated State: Clients receive HTTP 500 on /api/checkout after a scoped configuration update.",
      faultNodes: [
        { label: "Client Probe", state: "error", detail: "Receives HTTP 500" },
        { label: "Edge Gateway", state: "warn", detail: "Proxies 500 from upstream" },
        { label: "Application Service", state: "error", detail: "Unhandled NullPointer / config parse error" },
        { label: "Database", state: "ok", detail: "Healthy baseline" },
      ],
    },
    symptoms: {
      beginner: "Users see an error page (HTTP 500), meaning something unexpected went wrong on the server side.",
      engineer: "Simulated client probes return HTTP 500 on /api/checkout while /health continues returning HTTP 200.",
      advanced: "RFC 9110: HTTP 500 indicates an unexpected server condition; isolate whether edge, app, or dependency generated it using request ID correlation.",
    },
    evidenceChecks: [
      {
        id: "probe-500",
        label: "Run read-only client status probe",
        command: "curl.exe --silent --show-error --dump-header - --output NUL --write-out \"status=%{http_code}\\n\" \"$env:APPROVED_URL\"",
        simulatedOutput: "HTTP/1.1 500 Internal Server Error\nX-Request-Id: req-sim-500-881\nstatus=500 (SIMULATED)",
        supportsHypothesis: "app-exception",
        note: "Confirms client status and captures X-Request-Id for cross-layer tracing.",
      },
      {
        id: "app-logs-500",
        label: "Inspect correlated application log for X-Request-Id",
        command: "journalctl -u checkout-svc --since \"10m ago\" --no-pager | grep req-sim-500-881",
        simulatedOutput: "ERROR req=req-sim-500-881 Missing required feature config key 'tax.rate.table' (SIMULATED)",
        supportsHypothesis: "app-exception",
        note: "Correlates the exact failing request ID to a missing config key inside the application.",
      },
      {
        id: "db-health-500",
        label: "Check database dependency telemetry",
        command: "# Simulated DB health & latency check for same window",
        simulatedOutput: "DB connections=18/100, p95 query latency=4ms, errors=0 (SIMULATED)",
        supportsHypothesis: "db-healthy",
        note: "Weakens the database-outage hypothesis for this time window.",
      },
    ],
    hypotheses: [
      { id: "app-exception", title: "Application request path raised an exception due to config change", status: "Supported by correlated request ID log" },
      { id: "db-outage", title: "Database dependency failed", status: "Weakened by healthy DB telemetry" },
      { id: "edge-local-500", title: "Gateway generated 500 locally", status: "Weakened: gateway logged upstream 500" },
    ],
    diagnosticPaths: [
      {
        id: "restart-blindly",
        label: "Restart all application instances repeatedly",
        isSafe: false,
        feedback: "Ineffective! Restarting instances does not restore a missing configuration key and risks dropping active traffic.",
      },
      {
        id: "correlate-rollback",
        label: "Correlate X-Request-Id across edge/app logs, verify recent config change, and run approved config rollback",
        isSafe: true,
        feedback: "Sound GOAT diagnosis! Trace correlation isolates the missing config key and supports a clean, reversible rollback.",
      },
    ],
    interpretation: {
      beginner: "HTTP 500 alone didn't tell us what broke, so we used the request ID to look inside the app logs and found a missing setting.",
      engineer: "Correlated gateway + application logs confirm the app threw a config exception while DB latency stayed nominal.",
      advanced: "Notice /health returned 200 because it did not exercise the checkout config path — validating the rule that health checks never prove user journeys.",
    },
    remediation: {
      preconditions: ["Change owner confirms recent config commit", "Rollback target revision verified", "Approval recorded"],
      action: "Roll back the scoped configuration change using the approved deployment pipeline.",
      stopCondition: "Stop if 500 rate persists after rollback or unaffected routes degrade.",
    },
    recoveryChecks: [
      "`curl.exe` authorized checkout probe returns expected status (SIMULATED)",
      "Critical user journey test passes and 500 rate returns to baseline over observation window (SIMULATED)",
      "Correlated application error logs drop to zero for new request IDs (SIMULATED)",
    ],
    prevention: [
      "Validate required configuration keys in CI/CD before rollout.",
      "Propagate X-Request-Id across edge, app, and dependencies.",
      "Alert on user-journey error rates, not just process liveness probes.",
    ],
  },
  {
    id: "http-502",
    title: "HTTP 502 — Bad Gateway",
    category: "HTTP",
    sourcePath: "issues/HTTP-502-Bad-Gateway.md",
    relatedPaths: ["knowledge/http-errors/502-Bad-Gateway.md", "incidents/Incident-002-HTTP-502-Outage.md"],
    normalArchitecture: {
      summary: "Client -> Load Balancer / Nginx Proxy -> Upstream Application on port 8080 -> Database.",
      nodes: ["Client", "Load Balancer / Proxy", "Upstream App (:8080)", "Database"],
    },
    simulatedFailure: {
      triggerLabel: "Simulate Upstream Target / Port Mismatch",
      headline: "Simulated State: Gateway returns 502 Bad Gateway after an upstream service port change.",
      faultNodes: [
        { label: "Client", state: "error", detail: "Receives HTTP 502" },
        { label: "Load Balancer / Proxy", state: "error", detail: "Connects to :8080 -> ECONNREFUSED" },
        { label: "Upstream App", state: "warn", detail: "Listening on :8081 (running, unreachable by proxy)" },
        { label: "Database", state: "ok", detail: "Healthy" },
      ],
    },
    symptoms: {
      beginner: "The browser shows 502 Bad Gateway. That means the gateway (front door) could not get a valid answer from the server behind it.",
      engineer: "Elevated 502 rate at the edge; Kubernetes pods show Running/Ready in another namespace check, creating confusing signals.",
      advanced: "RFC 9110: 502 means the proxy received an invalid response (or connection refusal) from the inbound upstream server.",
    },
    evidenceChecks: [
      {
        id: "edge-log-502",
        label: "Inspect gateway error log",
        command: "journalctl -u nginx --since \"10m ago\" --no-pager",
        simulatedOutput: "upstream: \"http://10.24.8.15:8080/api\" failed (111: Connection refused) while connecting to upstream (SIMULATED)",
        supportsHypothesis: "port-mismatch",
        note: "Shows exact upstream IP:port that refused connection.",
      },
      {
        id: "svc-port-502",
        label: "Inspect upstream service / Kubernetes endpoints",
        command: "kubectl get svc,endpoints -n app-prod",
        simulatedOutput: "service/orders-svc  TargetPort: 8080/TCP  | Pod containerPort: 8081/TCP (SIMULATED)",
        supportsHypothesis: "port-mismatch",
        note: "Confirms service/proxy expects 8080 while application listens on 8081.",
      },
    ],
    hypotheses: [
      { id: "port-mismatch", title: "Upstream target/port configuration mismatch (:8080 vs :8081)", status: "Supported by gateway + endpoint evidence" },
      { id: "dns-failure", title: "DNS failed to resolve upstream", status: "Weakened: gateway resolved 10.24.8.15 and hit port 8080" },
    ],
    diagnosticPaths: [
      {
        id: "alter-firewall",
        label: "Disable firewall rules speculatively",
        isSafe: false,
        feedback: "Dangerous and wrong! Connection refused on the target port points to a port/listener mismatch, not a firewall drop.",
      },
      {
        id: "compare-ports",
        label: "Compare gateway upstream target port against the application's declared listening port and align via change control",
        isSafe: true,
        feedback: "Accurate GOAT path! Gateway ECONNREFUSED + service TargetPort mismatch isolates the root cause cleanly.",
      },
    ],
    interpretation: {
      beginner: "The gateway knocked on door 8080, but the application had moved to door 8081.",
      engineer: "Nginx error log + Kubernetes service definition confirm a port mismatch rather than an application crash.",
      advanced: "Demonstrates why 'pod is Running' is insufficient evidence: service targetPort alignment must be verified at the gateway-to-upstream boundary.",
    },
    remediation: {
      preconditions: ["Service owner confirms intended port", "Pre-deployment route/port check queued", "Rollback plan ready"],
      action: "Align the approved service targetPort / upstream port definition through controlled deployment.",
      stopCondition: "Stop if endpoints fail readiness or 502 rate remains elevated.",
    },
    recoveryChecks: [
      "Gateway and direct upstream curl probes both return expected HTTP 200 (SIMULATED)",
      "Critical user journey completes and 502 error rate drops to baseline (SIMULATED)",
    ],
    prevention: [
      "Add automated pre-deployment port/route contract tests.",
      "Alert on gateway upstream connection-refused errors with upstream target labels.",
    ],
  },
  {
    id: "http-503",
    title: "HTTP 503 — Service Unavailable",
    category: "HTTP",
    sourcePath: "issues/HTTP-503.md",
    relatedPaths: ["knowledge/http-errors/503-Service-Unavailable.md"],
    normalArchitecture: {
      summary: "Client -> Edge Load Balancer -> 4 Ready Application Replicas -> Healthy Queue Depth.",
      nodes: ["Client", "Load Balancer", "Ready Pool (4/4)", "Application Workers"],
    },
    simulatedFailure: {
      triggerLabel: "Simulate Zero Ready Endpoints / Saturation",
      headline: "Simulated State: Load balancer returns HTTP 503 with Retry-After: 30 because zero backend endpoints are ready.",
      faultNodes: [
        { label: "Client", state: "error", detail: "Receives 503 + Retry-After: 30" },
        { label: "Load Balancer", state: "warn", detail: "0 healthy backends in pool" },
        { label: "Ready Pool", state: "error", detail: "0/4 ready (readiness probe failing)" },
        { label: "Application Workers", state: "warn", detail: "Thread pool saturated / waiting on dependency" },
      ],
    },
    symptoms: {
      beginner: "The server returns 503 Service Unavailable with a Retry-After header asking clients to wait before trying again.",
      engineer: "Simulated probes receive 503 + `Retry-After: 30`; ready endpoint count dropped to 0/4 during traffic spike.",
      advanced: "RFC 9110: 503 indicates temporary inability to handle requests (overload or maintenance). Check readiness, queue depth, and aggressive client retry storms.",
    },
    evidenceChecks: [
      {
        id: "headers-503",
        label: "Inspect response status & Retry-After header",
        command: "curl.exe --silent --show-error --dump-header - --output NUL --write-out \"status=%{http_code}\\n\" \"$env:APPROVED_URL\"",
        simulatedOutput: "HTTP/1.1 503 Service Unavailable\nRetry-After: 30\nstatus=503 (SIMULATED)",
        supportsHypothesis: "no-ready-targets",
        note: "Presence of Retry-After signals controlled overload or maintenance rejection.",
      },
      {
        id: "endpoints-503",
        label: "Check orchestrator ready endpoints & events",
        command: "kubectl get pods,svc,endpoints -n app-prod && kubectl get events -n app-prod --sort-by=.lastTimestamp",
        simulatedOutput: "ENDPOINTS: <none>\nEvent: Readiness probe failed: connection queue full (SIMULATED)",
        supportsHypothesis: "no-ready-targets",
        note: "Confirms zero ready targets in rotation due to saturation/readiness failure.",
      },
    ],
    hypotheses: [
      { id: "no-ready-targets", title: "Zero eligible ready backends due to overload/saturation", status: "Supported by empty endpoints & Retry-After" },
      { id: "planned-maint", title: "Planned maintenance drain is active", status: "Check change calendar — no active maintenance in simulated record" },
    ],
    diagnosticPaths: [
      {
        id: "unbounded-retry",
        label: "Configure clients to retry immediately in a tight loop",
        isSafe: false,
        feedback: "Harmful! Tight retries ignore Retry-After and create a retry storm that prevents saturated backends from recovering.",
      },
      {
        id: "check-readiness-capacity",
        label: "Inspect ready endpoints, saturation metrics, and change/maintenance status before approved scaling or shedding",
        isSafe: true,
        feedback: "Correct GOAT decision! Respecting Retry-After while restoring eligible capacity prevents cascading overload.",
      },
    ],
    interpretation: {
      beginner: "503 means 'busy or temporarily unavailable right now' — hammering refresh or retrying immediately makes overload worse.",
      engineer: "Empty endpoints + failed readiness probes explain the load balancer's 503 response.",
      advanced: "Evaluate whether readiness probe thresholds or downstream latency drove pool eviction before scaling blindly.",
    },
    remediation: {
      preconditions: ["Verify not in planned maintenance drain", "Owner approves capacity/load adjustment", "Rollback/stop limits defined"],
      action: "Relieve saturation / restore eligible capacity under owner approval and confirm readiness probes stabilize.",
      stopCondition: "Stop scaling if downstream dependency saturates further.",
    },
    recoveryChecks: [
      "Ready endpoints return to 4/4 and stabilize (SIMULATED)",
      "Critical user journey returns expected status and 503 rate drops to baseline (SIMULATED)",
    ],
    prevention: [
      "Enforce bounded retries with jitter and honor Retry-After headers.",
      "Monitor ready endpoint count and queue depth before 100% saturation.",
    ],
  },
];

export function getSimulationScenarios() {
  return SIMULATION_SCENARIOS;
}

export function getSimulationScenario(scenarioId) {
  return SIMULATION_SCENARIOS.find((item) => item.id === scenarioId) ?? SIMULATION_SCENARIOS[0];
}

export function initializeScenarioSimulator(container, { getLevel, openTopicByPath, initialScenarioId = "" } = {}) {
  if (!container) return null;

  let activeScenarioId = getSimulationScenario(initialScenarioId).id;
  let failureActivated = false;
  let collectedEvidence = new Set();
  let selectedPathId = "";
  let recoveryValidated = false;

  const resetRunState = () => {
    failureActivated = false;
    collectedEvidence = new Set();
    selectedPathId = "";
    recoveryValidated = false;
  };

  const render = () => {
    const level = typeof getLevel === "function" ? getLevel() : "engineer";
    const scenario = getSimulationScenario(activeScenarioId);
    container.replaceChildren();

    const banner = document.createElement("div");
    banner.className = "sim-safety-banner";
    banner.setAttribute("role", "note");
    banner.innerHTML = `
      <strong>SIMULATED SCENARIO — EDUCATIONAL LAB ONLY</strong>
      <span>All commands, outputs, and recovery states below are synthetic teaching data. Not real production evidence and never connected to live infrastructure.</span>
    `;

    const scenarioBar = document.createElement("div");
    scenarioBar.className = "sim-scenario-bar";
    for (const item of SIMULATION_SCENARIOS) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `sim-scenario-btn${item.id === scenario.id ? " is-active" : ""}`;
      btn.dataset.scenarioId = item.id;
      btn.setAttribute("aria-pressed", item.id === scenario.id ? "true" : "false");
      btn.innerHTML = `<strong>${item.title}</strong><span>${item.category}</span>`;
      btn.addEventListener("click", () => {
        activeScenarioId = item.id;
        resetRunState();
        render();
      });
      scenarioBar.append(btn);
    }

    const stageGrid = document.createElement("div");
    stageGrid.className = "sim-grid";

    // Stage 2 & 3: Normal Architecture + Activate Failure
    const archCard = document.createElement("section");
    archCard.className = "sim-card";
    archCard.innerHTML = `
      <p class="eyebrow">STAGES 1–3 · NORMAL ARCHITECTURE & SIMULATED FAILURE</p>
      <h3>${scenario.title}</h3>
      <p class="sim-muted">${scenario.normalArchitecture.summary}</p>
      <div class="sim-arch-strip">
        ${(failureActivated ? scenario.simulatedFailure.faultNodes : scenario.normalArchitecture.nodes.map((name) => ({ label: name, state: "ok", detail: "Baseline healthy" })))
          .map((node) => `<div class="sim-arch-node state-${node.state}"><strong>${node.label}</strong><span>${node.detail}</span></div>`)
          .join("")}
      </div>
      <div class="sim-actions-row">
        <button type="button" id="sim-toggle-failure" class="${failureActivated ? "secondary-button" : "primary-button"}">
          ${failureActivated ? "Reset to Normal Baseline" : scenario.simulatedFailure.triggerLabel}
        </button>
      </div>
    `;
    archCard.querySelector("#sim-toggle-failure").addEventListener("click", () => {
      if (failureActivated) {
        resetRunState();
      } else {
        failureActivated = true;
      }
      render();
    });
    stageGrid.append(archCard);

    if (failureActivated) {
      // Stage 4: Observe Symptoms
      const symptomCard = document.createElement("section");
      symptomCard.className = "sim-card sim-alert-card";
      symptomCard.innerHTML = `
        <p class="eyebrow">STAGE 4 · OBSERVED SIMULATED SYMPTOMS</p>
        <h4>${scenario.simulatedFailure.headline}</h4>
        <p>${scenario.symptoms[level] ?? scenario.symptoms.engineer}</p>
      `;
      stageGrid.append(symptomCard);

      // Stage 5: Collect Simulated Evidence
      const evidenceCard = document.createElement("section");
      evidenceCard.className = "sim-card";
      evidenceCard.innerHTML = `
        <p class="eyebrow">STAGE 5 · COLLECT SIMULATED EVIDENCE (${collectedEvidence.size}/${scenario.evidenceChecks.length} COLLECTED)</p>
        <h4>Run read-only simulated checks</h4>
      `;
      const checksList = document.createElement("div");
      checksList.className = "sim-checks-list";
      for (const check of scenario.evidenceChecks) {
        const collected = collectedEvidence.has(check.id);
        const item = document.createElement("div");
        item.className = `sim-check-item${collected ? " is-collected" : ""}`;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "secondary-button";
        btn.dataset.checkId = check.id;
        btn.textContent = collected ? `Collected: ${check.label}` : `Collect: ${check.label}`;
        btn.addEventListener("click", () => {
          collectedEvidence.add(check.id);
          render();
        });
        item.append(btn);
        if (collected) {
          const out = document.createElement("pre");
          out.className = "guide-code";
          out.textContent = `$ ${check.command}\n\n${check.simulatedOutput}`;
          const note = document.createElement("p");
          note.className = "sim-check-note";
          note.textContent = check.note;
          item.append(out, note);
        }
        checksList.append(item);
      }
      evidenceCard.append(checksList);
      stageGrid.append(evidenceCard);

      // Stage 6 & 7: Explore Hypotheses & Select Diagnostic Path
      const hypCard = document.createElement("section");
      hypCard.className = "sim-card";
      hypCard.innerHTML = `
        <p class="eyebrow">STAGES 6–8 · HYPOTHESES, DIAGNOSTIC PATH & INTERPRETATION</p>
        <h4>Compare competing hypotheses</h4>
        <ul class="sim-hypothesis-list">
          ${scenario.hypotheses.map((h) => `<li><strong>${h.title}</strong> — <span>${collectedEvidence.size ? h.status : "Collect simulated evidence above before evaluating"}</span></li>`).join("")}
        </ul>
        <h4>Select diagnostic path</h4>
      `;
      const pathButtons = document.createElement("div");
      pathButtons.className = "sim-paths-list";
      for (const path of scenario.diagnosticPaths) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `sim-path-btn${selectedPathId === path.id ? (path.isSafe ? " is-safe" : " is-unsafe") : ""}`;
        btn.dataset.pathId = path.id;
        btn.textContent = path.label;
        btn.addEventListener("click", () => {
          selectedPathId = path.id;
          render();
        });
        pathButtons.append(btn);
      }
      hypCard.append(pathButtons);

      const chosenPath = scenario.diagnosticPaths.find((p) => p.id === selectedPathId);
      if (chosenPath) {
        const feedback = document.createElement("p");
        feedback.className = `sim-path-feedback ${chosenPath.isSafe ? "is-safe" : "is-unsafe"}`;
        feedback.textContent = chosenPath.feedback;
        hypCard.append(feedback);
      }

      if (collectedEvidence.size > 0) {
        const interp = document.createElement("div");
        interp.className = "sim-interpretation";
        interp.innerHTML = `<strong>Level interpretation (${level}):</strong> <p>${scenario.interpretation[level] ?? scenario.interpretation.engineer}</p>`;
        hypCard.append(interp);
      }
      stageGrid.append(hypCard);

      // Stages 9-11: Safe Remediation, Recovery Validation, Prevention
      const remCard = document.createElement("section");
      remCard.className = "sim-card";
      remCard.innerHTML = `
        <p class="eyebrow">STAGES 9–11 · SAFE REMEDIATION, SIMULATED RECOVERY & PREVENTION</p>
        <h4>Approval-gated remediation plan</h4>
        <ul>${scenario.remediation.preconditions.map((item) => `<li>Precondition: ${item}</li>`).join("")}</ul>
        <p><strong>Action:</strong> ${scenario.remediation.action}</p>
        <p><strong>Stop / Rollback condition:</strong> ${scenario.remediation.stopCondition}</p>
        <div class="sim-actions-row">
          <button type="button" id="sim-validate-recovery" class="primary-button">
            ${recoveryValidated ? "Simulated Recovery Validated" : "Validate Simulated Recovery"}
          </button>
        </div>
      `;
      remCard.querySelector("#sim-validate-recovery").addEventListener("click", () => {
        recoveryValidated = true;
        render();
      });
      if (recoveryValidated) {
        const recBox = document.createElement("div");
        recBox.className = "sim-recovery-box";
        recBox.innerHTML = `
          <h5>Multi-layer simulated recovery signals (SIMULATED)</h5>
          <ul>${scenario.recoveryChecks.map((item) => `<li>${item}</li>`).join("")}</ul>
          <h5>Preventive engineering controls</h5>
          <ul>${scenario.prevention.map((item) => `<li>${item}</li>`).join("")}</ul>
        `;
        if (typeof openTopicByPath === "function") {
          const linkBtn = document.createElement("button");
          linkBtn.type = "button";
          linkBtn.className = "secondary-button";
          linkBtn.textContent = "Open authoritative HTML knowledge record";
          linkBtn.addEventListener("click", () => openTopicByPath(scenario.sourcePath));
          recBox.append(linkBtn);
        }
        remCard.append(recBox);
      }
      stageGrid.append(remCard);
    }

    container.append(banner, scenarioBar, stageGrid);
  };

  render();

  return {
    refresh: render,
    selectScenario(scenarioId) {
      activeScenarioId = getSimulationScenario(scenarioId).id;
      resetRunState();
      render();
    },
  };
}
