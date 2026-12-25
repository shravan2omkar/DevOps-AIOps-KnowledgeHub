export const ARCHITECTURE_COMPONENTS = [
  {
    id: "network",
    label: "NETWORK COMPONENT",
    short: "DNS · Firewall · Routing",
    layer: "Edge & Connectivity",
    responsibility: {
      beginner: "Turns human-friendly web names (DNS) into IP addresses and carries packets safely between users and servers.",
      engineer: "Handles DNS resolution, TLS termination/handshake, security groups, and TCP routing to edge load balancers.",
      advanced: "Defines ingress reachability boundaries, split-DNS behavior, TTL propagation, and connection-timeout failure domains.",
    },
    dependencies: ["LOAD BALANCER", "SERVER"],
    symptoms: [
      "Connection timeouts before an HTTP status is even returned",
      "Gateway logs DNS resolution failure or stale upstream IP",
      "Clients reach an unintended environment via split-DNS mismatch",
    ],
    guidance: "Always test name resolution and port connectivity from the caller/gateway boundary; a ping alone does not prove an application port is accepting traffic.",
    knowledgePaths: ["issues/DNS-Failure.md", "patterns/Wrong-DNS-Record.md", "issues/HTTP-502-Bad-Gateway.md"],
  },
  {
    id: "load-balancer",
    label: "LOAD BALANCER",
    short: "Reverse Proxy · Ingress · Health Pool",
    layer: "Traffic Distribution",
    responsibility: {
      beginner: "Sits in front of application servers, checks which ones are healthy, and spreads user requests across them.",
      engineer: "Routes HTTP/HTTPS traffic to registered upstream targets, enforces timeouts, and emits 502/503 when upstreams fail or drain.",
      advanced: "Controls blast radius via readiness gating, circuit breaking, Retry-After signaling, and upstream target correlation.",
    },
    dependencies: ["NETWORK COMPONENT", "APPLICATION", "CONTAINER", "MONITORING COMPONENT"],
    symptoms: [
      "HTTP 502 Bad Gateway when upstream returns invalid or refused responses",
      "HTTP 503 Service Unavailable when zero ready targets exist in pool",
      "Uneven traffic or stale upstream port targets after deployment",
    ],
    guidance: "Correlate gateway access/error logs (selected upstream IP:port + status) with the client request ID before blaming the application.",
    knowledgePaths: ["issues/HTTP-502-Bad-Gateway.md", "issues/HTTP-503.md", "knowledge/http-errors/502-Bad-Gateway.md"],
  },
  {
    id: "server",
    label: "SERVER",
    short: "Linux Host · OS · Packages · Symlinks",
    layer: "Compute Infrastructure",
    responsibility: {
      beginner: "The physical or virtual Linux/Windows machine that hosts filesystems, system services, packages, and symlinks.",
      engineer: "Provides OS process management (systemd), package inventory, /usr/bin/java symlinks, and host-level resource isolation.",
      advanced: "Represents the endpoint unit in fleet-scale configuration management (e.g. 6000+ Linux endpoints managed via Ansible).",
    },
    dependencies: ["JAVA RUNTIME", "CONTAINER", "MONITORING COMPONENT"],
    symptoms: [
      "Stale /usr/bin/java or /etc/alternatives symlinks after package updates",
      "Configuration drift between hosts in the same environment",
      "Host CPU, disk, or memory saturation impacting co-located services",
    ],
    guidance: "Record OS distribution, package inventory, and symlink targets separately from interactive shell PATH checks.",
    knowledgePaths: ["01-fundamentals/linux/jdk-lifecycle-management.md", "02-troubleshooting/linux/jdk-version-drift.md", "06-runbooks/jdk-standardization-runbook.md"],
  },
  {
    id: "java-runtime",
    label: "JAVA RUNTIME",
    short: "JDK · JVM · JAVA_HOME · PATH",
    layer: "Runtime Execution",
    responsibility: {
      beginner: "Executes compiled Java bytecode inside the JVM. Its location can come from PATH, JAVA_HOME, symlinks, or app bundles.",
      engineer: "Determines exact Java vendor, feature version, patch level, and JVM options used by a running Java service.",
      advanced: "Keystone of enterprise JDK compliance: requires balancing security patch alignment with application compatibility and symlink preservation.",
    },
    dependencies: ["SERVER", "APPLICATION", "CONTAINER"],
    symptoms: [
      "UnsupportedClassVersionError or startup failure after runtime change",
      "Interactive `java -version` differs from running service `/proc/<PID>/exe`",
      "Compliance scan flags unapproved or unsupported JDK versions",
    ],
    guidance: "Never assume `command -v java` in SSH matches what a systemd service or container executes; inspect the service definition and process binary.",
    knowledgePaths: ["01-fundamentals/linux/jdk-lifecycle-management.md", "02-troubleshooting/linux/jdk-version-drift.md", "08-prevention/jdk-compliance-control.md"],
  },
  {
    id: "container",
    label: "CONTAINER",
    short: "Pod · Image · cgroup Limits · Probes",
    layer: "Orchestration & Packaging",
    responsibility: {
      beginner: "Packages an application and its bundled runtime together in an isolated box managed by Kubernetes or Docker.",
      engineer: "Enforces cgroup CPU/memory limits, liveness/readiness probes, and bundled container runtimes independent of host packages.",
      advanced: "Failure domain for CrashLoopBackOff, OOMKilled (Exit 137), and endpoint eviction when readiness probes fail under load.",
    },
    dependencies: ["SERVER", "JAVA RUNTIME", "APPLICATION", "LOAD BALANCER"],
    symptoms: [
      "CrashLoopBackOff when container entrypoint or runtime configuration fails",
      "OOMKilled when process memory exceeds container cgroup limit",
      "Pod shows Running yet Service Endpoints list is empty (readiness failing)",
    ],
    guidance: "Inspect `kubectl describe pod`, `kubectl logs --previous`, and `kubectl get endpoints` together before restarting workloads.",
    knowledgePaths: ["issues/CrashLoopBackOff.md", "issues/OOMKilled.md", "docs/standards/VISUAL_TROUBLESHOOTING_LIBRARY.md"],
  },
  {
    id: "application",
    label: "APPLICATION",
    short: "Business Logic · Threads · Endpoints",
    layer: "Service Tier",
    responsibility: {
      beginner: "The software service that handles user requests, runs business logic, and talks to databases or APIs.",
      engineer: "Processes routed requests, emits structured logs/traces with correlation IDs, and manages thread/connection pools.",
      advanced: "Must expose meaningful readiness vs liveness semantics; a healthy /health check does not prove critical user journeys succeed.",
    },
    dependencies: ["JAVA RUNTIME", "CONTAINER", "DATABASE", "MONITORING COMPONENT"],
    symptoms: [
      "HTTP 500 from unhandled exceptions or missing runtime configuration",
      "Thread-pool exhaustion causing HTTP 503 or gateway timeouts",
      "Inconsistent behavior across hosts when runtime versions drift",
    ],
    guidance: "Trace failing requests using X-Request-Id / trace ID across application logs and downstream dependency spans.",
    knowledgePaths: ["issues/HTTP-500.md", "knowledge/http-errors/500-Internal-Server-Error.md", "issues/HTTP-503.md"],
  },
  {
    id: "database",
    label: "DATABASE",
    short: "Storage · Connections · Upstream APIs",
    layer: "Data & Dependencies",
    responsibility: {
      beginner: "Stores persistent data (or acts as an upstream backend service) that the application needs to answer user requests.",
      engineer: "Serves queries within latency/connection limits; slowdowns or pool exhaustion cascade upward into app 500/503/504 responses.",
      advanced: "Critical dependency boundary where latency amplification and unbounded retries can turn minor slowdowns into fleet outages.",
    },
    dependencies: ["APPLICATION", "MONITORING COMPONENT"],
    symptoms: [
      "Connection pool timeouts inside application logs",
      "Elevated dependency p95/p99 latency preceding application 500/503 spikes",
      "Cascading readiness failures across dependent stateless pods",
    ],
    guidance: "Correlate dependency latency, error rate, and connection pool saturation for the exact same time window as the failing user request.",
    knowledgePaths: ["issues/HTTP-500.md", "issues/HTTP-503.md", "issues/HTTP-502-Bad-Gateway.md"],
  },
  {
    id: "monitoring",
    label: "MONITORING COMPONENT",
    short: "Logs · Metrics · Traces · Drift Audits",
    layer: "Observability & Governance",
    responsibility: {
      beginner: "Collects logs, health charts, and alerts so engineers can observe what happened instead of guessing.",
      engineer: "Provides correlated evidence (timestamps with UTC, request IDs, error rates, inventory state) for GOAT investigation.",
      advanced: "Enforces evidence integrity: distinguishes COMPLIANT vs APPROVED_EXCEPTION vs UNKNOWN, and validates recovery across independent signals.",
    },
    dependencies: ["LOAD BALANCER", "APPLICATION", "SERVER", "DATABASE"],
    symptoms: [
      "Missing or unsampled logs creating evidence gaps (must remain UNKNOWN)",
      "Stale inventory snapshots masking endpoint JDK drift",
      "Alert fatigue when alerts fire on symptoms without scope or owner",
    ],
    guidance: "Never treat missing telemetry as proof of health. Verify time zones, sampling, and collection scope before concluding.",
    knowledgePaths: ["docs/standards/GOAT_TROUBLESHOOTING_GUIDE.md", "08-prevention/jdk-compliance-control.md", "docs/standards/EVIDENCE_AND_SCENARIO_STANDARD.md"],
  },
];

export function getArchitectureComponents() {
  return ARCHITECTURE_COMPONENTS;
}

export function getArchitectureComponent(id) {
  return ARCHITECTURE_COMPONENTS.find((item) => item.id === id) ?? ARCHITECTURE_COMPONENTS[0];
}

export function initializeArchitectureExplorer(container, { getLevel, openTopicByPath, documentsByPath } = {}) {
  if (!container) return null;

  let selectedId = "application";

  const render = () => {
    const level = typeof getLevel === "function" ? getLevel() : "engineer";
    const active = getArchitectureComponent(selectedId);
    container.replaceChildren();

    const header = document.createElement("div");
    header.className = "arch-header";
    header.innerHTML = `
      <div>
        <p class="eyebrow">ARCHITECTURE · CLICKABLE SYSTEM TOPOLOGY</p>
        <h2>Interactive Component & Dependency Explorer</h2>
        <p class="arch-subtitle">Click or press Enter on any system component to inspect its responsibility, dependencies, failure symptoms, and source-linked troubleshooting guidance.</p>
      </div>
      <span class="badge">KNOWN_FACT Conceptual Topology — Not Live Infrastructure</span>
    `;

    const layout = document.createElement("div");
    layout.className = "arch-workspace";

    const diagram = document.createElement("div");
    diagram.className = "arch-diagram-grid";
    diagram.setAttribute("role", "group");
    diagram.setAttribute("aria-label", "Clickable system architecture components");

    for (const comp of ARCHITECTURE_COMPONENTS) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `arch-node-card${comp.id === active.id ? " is-selected" : ""}`;
      btn.dataset.componentId = comp.id;
      btn.setAttribute("aria-pressed", comp.id === active.id ? "true" : "false");
      btn.innerHTML = `
        <span class="arch-node-layer">${comp.layer}</span>
        <strong>${comp.label}</strong>
        <span class="arch-node-short">${comp.short}</span>
      `;
      btn.addEventListener("click", () => {
        selectedId = comp.id;
        render();
      });
      diagram.append(btn);
    }

    const inspector = document.createElement("aside");
    inspector.className = "arch-inspector";
    inspector.setAttribute("aria-live", "polite");

    const depsHtml = active.dependencies
      .map((dep) => {
        const target = ARCHITECTURE_COMPONENTS.find((c) => c.label === dep);
        return target
          ? `<button type="button" class="arch-dep-chip" data-jump-id="${target.id}">${dep}</button>`
          : `<span class="badge">${dep}</span>`;
      })
      .join("");

    inspector.innerHTML = `
      <div class="arch-inspector-head">
        <span class="badge">${active.layer}</span>
        <h3>${active.label}</h3>
        <p class="arch-inspector-short">${active.short}</p>
      </div>
      <div class="arch-inspector-section">
        <h4>Responsibility (${level === "beginner" ? "Beginner / Fresher" : level === "advanced" ? "Advanced / SRE" : "Engineer"})</h4>
        <p>${active.responsibility[level] ?? active.responsibility.engineer}</p>
      </div>
      <div class="arch-inspector-section">
        <h4>Connected Dependencies</h4>
        <div class="arch-dep-list">${depsHtml}</div>
      </div>
      <div class="arch-inspector-section">
        <h4>Common Failure Symptoms (Candidate Patterns)</h4>
        <ul>${active.symptoms.map((s) => `<li>${s}</li>`).join("")}</ul>
      </div>
      <div class="arch-inspector-section">
        <h4>Troubleshooting Guidance</h4>
        <p>${active.guidance}</p>
      </div>
      <div class="arch-inspector-section">
        <h4>Linked Knowledge Records (HTML Reader)</h4>
        <ul class="arch-links-list" id="arch-linked-records"></ul>
      </div>
      <p class="arch-disclaimer">Conceptual reference component derived from repository knowledge. Does not invent or inspect an active enterprise topology.</p>
    `;

    for (const chip of inspector.querySelectorAll("[data-jump-id]")) {
      chip.addEventListener("click", () => {
        selectedId = chip.dataset.jumpId;
        render();
      });
    }

    const linksList = inspector.querySelector("#arch-linked-records");
    for (const path of active.knowledgePaths) {
      const li = document.createElement("li");
      const record = documentsByPath?.get(path);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "arch-record-link";
      btn.textContent = record ? `${record.title} (${path})` : path;
      btn.addEventListener("click", () => {
        if (typeof openTopicByPath === "function") openTopicByPath(path);
      });
      li.append(btn);
      linksList.append(li);
    }

    layout.append(diagram, inspector);
    container.append(header, layout);
  };

  render();

  return {
    refresh: render,
    selectComponent(id) {
      selectedId = getArchitectureComponent(id).id;
      render();
    },
  };
}
