const ANIMATION_LABS = [
  {
    id: "http-request-flow",
    title: "HTTP Request & Failure Propagation",
    category: "HTTP / Middleware",
    evidenceBadge: "KNOWN_FACT Protocol Model (RFC 9110) — Conceptual Animation",
    summary: "Watch how a request travels through DNS, a load balancer, an application, and an upstream dependency — and how 200, 500, 502, and 503 responses propagate back.",
    sourcePath: "issues/HTTP-502-Bad-Gateway.md",
    modes: [
      { id: "normal-200", label: "Normal Request (200 OK)" },
      { id: "failure-502", label: "HTTP 502 (Upstream Unavailable / Invalid)" },
      { id: "failure-500", label: "HTTP 500 (Application Server Error)" },
      { id: "failure-503", label: "HTTP 503 (Overload / Maintenance)" },
    ],
    nodes: [
      { id: "client", x: 55, y: 120, label: "Client", sub: "Browser / Probe" },
      { id: "network", x: 205, y: 120, label: "DNS / Network", sub: "Route & TLS" },
      { id: "lb", x: 355, y: 120, label: "Load Balancer", sub: "Proxy / Gateway" },
      { id: "app", x: 515, y: 120, label: "Application", sub: "Service Handler" },
      { id: "upstream", x: 675, y: 120, label: "Dependency", sub: "DB / Upstream API" },
    ],
    framesByMode: {
      "normal-200": [
        {
          activeNode: "client",
          packetFrom: "client",
          packetTo: "network",
          tone: "ok",
          statusBadge: "STEP 1 · REQUEST SENT",
          beginner: "The client (like a browser) asks for a web page or API route and attaches a request ID.",
          engineer: "Client sends GET /api/orders with trace/request context; baseline latency timer starts.",
          advanced: "Client initiates critical user journey; edge observability must correlate client ID with downstream spans.",
        },
        {
          activeNode: "network",
          packetFrom: "network",
          packetTo: "lb",
          tone: "ok",
          statusBadge: "STEP 2 · DNS & TLS RESOLVED",
          beginner: "DNS translates the website name into an IP address so the request reaches the load balancer.",
          engineer: "DNS resolves to edge VIP; TCP handshake and TLS termination succeed cleanly.",
          advanced: "Network and DNS resolution match expected VIP; any intermittent resolution drift here never reaches app logs.",
        },
        {
          activeNode: "lb",
          packetFrom: "lb",
          packetTo: "app",
          tone: "ok",
          statusBadge: "STEP 3 · GATEWAY FORWARDS",
          beginner: "The load balancer picks a healthy application server and forwards the request onward.",
          engineer: "Reverse proxy selects a ready upstream endpoint from the healthy pool and logs the upstream target.",
          advanced: "Gateway enforces routing, timeouts, and pool health checks before handing off to the application tier.",
        },
        {
          activeNode: "app",
          packetFrom: "app",
          packetTo: "upstream",
          tone: "ok",
          statusBadge: "STEP 4 · APP QUERIES DEPENDENCY",
          beginner: "The application handles the logic and asks the database or upstream service for needed data.",
          engineer: "Application service executes business logic and opens a correlated call to its downstream dependency.",
          advanced: "Trace span propagates across service boundary; dependency latency stays within SLO budget.",
        },
        {
          activeNode: "upstream",
          packetFrom: "upstream",
          packetTo: "app",
          tone: "ok",
          statusBadge: "STEP 5 · UPSTREAM RESPONDS",
          beginner: "The database answers normally, so the application can finish preparing the response.",
          engineer: "Dependency returns valid data within timeout; application builds HTTP 200 payload.",
          advanced: "Downstream dependency completes without saturation or retry amplification.",
        },
        {
          activeNode: "client",
          packetFrom: "app",
          packetTo: "client",
          tone: "ok",
          statusBadge: "STEP 6 · HTTP 200 DELIVERED",
          beginner: "The load balancer passes HTTP 200 OK back to the client — normal healthy behavior!",
          engineer: "Gateway returns HTTP 200 to client; access logs, app traces, and metrics all agree.",
          advanced: "End-to-end journey completes within baseline; all telemetry layers corroborate healthy state.",
        },
      ],
      "failure-502": [
        {
          activeNode: "client",
          packetFrom: "client",
          packetTo: "lb",
          tone: "ok",
          statusBadge: "STEP 1 · REQUEST REACHES GATEWAY",
          beginner: "The client sends a normal request across the network to the load balancer.",
          engineer: "Client request arrives cleanly at the edge/load balancer with valid headers and route.",
          advanced: "Ingress layer records inbound request; failure has not occurred yet.",
        },
        {
          activeNode: "lb",
          packetFrom: "lb",
          packetTo: "app",
          tone: "warn",
          statusBadge: "STEP 2 · GATEWAY CALLS UPSTREAM",
          beginner: "The load balancer tries to forward the request to the application server.",
          engineer: "Proxy attempts upstream connection to the configured application port/target.",
          advanced: "Gateway hands off request; watch the boundary between proxy and inbound upstream server.",
        },
        {
          activeNode: "upstream",
          packetFrom: "app",
          packetTo: "upstream",
          tone: "error",
          statusBadge: "STEP 3 · UPSTREAM FAILS / INVALID RESPONSE",
          beginner: "The upstream service crashes, refuses the connection, or sends back a broken response!",
          engineer: "Upstream resets connection, times out, or returns a malformed/invalid HTTP response to the proxy.",
          advanced: "Inbound server fails before returning a valid HTTP frame; RFC 9110 triggers 502 synthesis at the gateway.",
        },
        {
          activeNode: "lb",
          packetFrom: "lb",
          packetTo: "client",
          tone: "error",
          statusBadge: "STEP 4 · GATEWAY RETURNS HTTP 502",
          beginner: "Because the gateway did not get a valid answer from behind it, it sends HTTP 502 Bad Gateway to the client.",
          engineer: "Load balancer logs upstream error (e.g. ECONNREFUSED/premature close) and returns HTTP 502 to client.",
          advanced: "502 proves the gateway observed an invalid upstream response — correlate gateway, endpoint readiness, and app logs before claiming root cause.",
        },
      ],
      "failure-500": [
        {
          activeNode: "client",
          packetFrom: "client",
          packetTo: "lb",
          tone: "ok",
          statusBadge: "STEP 1 · REQUEST ENTERS SYSTEM",
          beginner: "The client sends a valid request and the gateway forwards it to the application.",
          engineer: "Request reaches the application tier with no edge or routing error.",
          advanced: "Edge proxies the request cleanly to an active application worker.",
        },
        {
          activeNode: "app",
          packetFrom: "app",
          packetTo: "upstream",
          tone: "error",
          statusBadge: "STEP 2 · UNEXPECTED SERVER CONDITION",
          beginner: "Inside the application, an unexpected error happens (like a crash or unhandled exception).",
          engineer: "Application encounters an unhandled exception or misconfiguration while fulfilling the request.",
          advanced: "Server-side condition prevents fulfillment; check correlated request ID across app stack traces and dependency spans.",
        },
        {
          activeNode: "client",
          packetFrom: "app",
          packetTo: "client",
          tone: "error",
          statusBadge: "STEP 3 · HTTP 500 RETURNED",
          beginner: "The server replies with HTTP 500 Internal Server Error. The code tells us something failed server-side, not which exact line broke.",
          engineer: "HTTP 500 propagates back through the gateway. Compare gateway vs upstream status to confirm where 500 originated.",
          advanced: "RFC 9110: 500 does not identify which layer generated it without correlated edge + app + dependency logs.",
        },
      ],
      "failure-503": [
        {
          activeNode: "client",
          packetFrom: "client",
          packetTo: "lb",
          tone: "ok",
          statusBadge: "STEP 1 · REQUEST ARRIVES",
          beginner: "Clients send requests to the load balancer during high traffic or maintenance.",
          engineer: "Traffic arrives at the edge while ready capacity is exhausted or targets are draining.",
          advanced: "Queue depth and ready endpoint count cross saturation or maintenance policy thresholds.",
        },
        {
          activeNode: "lb",
          packetFrom: "lb",
          packetTo: "app",
          tone: "warn",
          statusBadge: "STEP 2 · NO READY CAPACITY",
          beginner: "All application servers are busy or turned off for maintenance, so none can take the request right now.",
          engineer: "Load balancer sees zero ready endpoints or full request queues; admission control rejects the request.",
          advanced: "Overload protection or controlled drain prevents cascading queue collapse; Retry-After may be emitted.",
        },
        {
          activeNode: "client",
          packetFrom: "lb",
          packetTo: "client",
          tone: "error",
          statusBadge: "STEP 3 · HTTP 503 + RETRY-AFTER",
          beginner: "The server sends back HTTP 503 Service Unavailable ('try again later') instead of crashing.",
          engineer: "Client receives HTTP 503 (possibly with Retry-After). Do not blindly restart pods — check readiness, capacity, and maintenance windows.",
          advanced: "Respect Retry-After and bounded backoff; unbounded client retries amplify 503 overload into prolonged outages.",
        },
      ],
    },
  },
  {
    id: "jdk-runtime-resolution",
    title: "Java Runtime, JAVA_HOME, PATH & Symlink Resolution",
    category: "Java / Linux",
    evidenceBadge: "KNOWN_FACT Conceptual Runtime Model — Not Live Host Telemetry",
    summary: "See how PATH, symbolic links, JAVA_HOME, and service launchers resolve a Java binary — and why shell output can differ from a running service.",
    sourcePath: "02-troubleshooting/linux/jdk-version-drift.md",
    modes: [
      { id: "standardized", label: "Standardized Match (JDK 21)" },
      { id: "symlink-drift", label: "Symlink Drift (Stale Link)" },
      { id: "service-override", label: "Service JAVA_HOME Override" },
      { id: "startup-mismatch", label: "Runtime Mismatch on Startup" },
    ],
    nodes: [
      { id: "shell", x: 60, y: 120, label: "PATH Lookup", sub: "command -v java" },
      { id: "symlink", x: 225, y: 120, label: "Symlink", sub: "/usr/bin/java" },
      { id: "alternatives", x: 390, y: 120, label: "Target Binary", sub: "/usr/lib/jvm/..." },
      { id: "javahome", x: 545, y: 120, label: "JAVA_HOME", sub: "Service Config" },
      { id: "process", x: 690, y: 120, label: "JVM Process", sub: "Running App" },
    ],
    framesByMode: {
      standardized: [
        {
          activeNode: "shell",
          packetFrom: "shell",
          packetTo: "symlink",
          tone: "ok",
          statusBadge: "STEP 1 · PATH LOOKUP",
          beginner: "When you type 'java', your shell searches the folders in PATH and finds /usr/bin/java.",
          engineer: "`command -v java` resolves /usr/bin/java from the interactive shell PATH.",
          advanced: "Interactive PATH resolution is only the operator shell context; verify service launch path separately.",
        },
        {
          activeNode: "symlink",
          packetFrom: "symlink",
          packetTo: "alternatives",
          tone: "ok",
          statusBadge: "STEP 2 · SYMLINK FOLLOWS TARGET",
          beginner: "The symlink /usr/bin/java points cleanly to the approved JDK 21 folder.",
          engineer: "`readlink -f` resolves /usr/bin/java -> /etc/alternatives/java -> approved JDK 21 binary.",
          advanced: "Preserved symlinks satisfy policy target revision and keep legacy script paths intact.",
        },
        {
          activeNode: "javahome",
          packetFrom: "javahome",
          packetTo: "process",
          tone: "ok",
          statusBadge: "STEP 3 · SERVICE & SHELL AGREE",
          beginner: "JAVA_HOME and the running service both point to the same approved JDK 21!",
          engineer: "Service configuration JAVA_HOME and /proc/<PID>/exe match the approved JDK 21 target.",
          advanced: "Host package inventory, symlinks, service launcher, and running process all reconcile to COMPLIANT.",
        },
      ],
      "symlink-drift": [
        {
          activeNode: "shell",
          packetFrom: "shell",
          packetTo: "symlink",
          tone: "warn",
          statusBadge: "STEP 1 · PACKAGE UPDATED, SYMLINK STALE",
          beginner: "Someone installed a newer JDK package, but the /usr/bin/java signpost still points to an older folder.",
          engineer: "Package inventory shows JDK 21 installed, yet `readlink -f` still resolves to an older JDK 11 path.",
          advanced: "Package state and runtime resolution diverged; package presence alone never proves active runtime.",
        },
        {
          activeNode: "alternatives",
          packetFrom: "symlink",
          packetTo: "alternatives",
          tone: "error",
          statusBadge: "STEP 2 · UNAPPROVED TARGET RESOLVED",
          beginner: "Following the stale symlink leads to the unapproved old Java version instead of the standard one.",
          engineer: "`java -version` reports unapproved older patch level despite JDK 21 existing under /usr/lib/jvm.",
          advanced: "Classify endpoint NONCOMPLIANT; preserve compatibility check before altering symlink or removing old JDK.",
        },
      ],
      "service-override": [
        {
          activeNode: "shell",
          packetFrom: "shell",
          packetTo: "alternatives",
          tone: "ok",
          statusBadge: "STEP 1 · SHELL SHOWS JDK 21",
          beginner: "In your terminal, 'java -version' says JDK 21 — everything looks up to date.",
          engineer: "Interactive shell PATH resolves approved JDK 21 cleanly.",
          advanced: "Trap: assuming `java -version` in SSH proves what production services use.",
        },
        {
          activeNode: "javahome",
          packetFrom: "javahome",
          packetTo: "process",
          tone: "warn",
          statusBadge: "STEP 2 · SERVICE USES PRIVATE JAVA_HOME",
          beginner: "Meanwhile, the application's service file has its own JAVA_HOME pointing to JDK 17!",
          engineer: "Service launcher specifies JAVA_HOME=/opt/legacy-jdk17; `/proc/<PID>/exe` confirms JDK 17 is actually running.",
          advanced: "Check whether this is an APPROVED_EXCEPTION owned by the app team before removing any JDK files.",
        },
      ],
      "startup-mismatch": [
        {
          activeNode: "symlink",
          packetFrom: "symlink",
          packetTo: "alternatives",
          tone: "error",
          statusBadge: "STEP 1 · REMOVED TARGET BREAKS LINK",
          beginner: "If an old JDK folder is deleted while a service still points to it, the signpost leads to nowhere!",
          engineer: "Removing an unsupported JDK without checking service dependencies leaves a dangling symlink or missing JAVA_HOME.",
          advanced: "Pre-change impact analysis and symlink preservation exist specifically to prevent this outage mode.",
        },
        {
          activeNode: "process",
          packetFrom: "javahome",
          packetTo: "process",
          tone: "error",
          statusBadge: "STEP 2 · JVM FAILS TO START",
          beginner: "When the service restarts, the JVM cannot launch and the application fails startup.",
          engineer: "Service startup fails with binary not found or incompatible class-file / library version error.",
          advanced: "Trigger stop condition immediately and execute pre-captured package/symlink rollback.",
        },
      ],
    },
  },
  {
    id: "ansible-jdk-workflow",
    title: "Ansible JDK Standardization Lifecycle",
    category: "Automation / SRE",
    evidenceBadge: "RECONSTRUCTED + KNOWN_FACT Conceptual Automation Flow",
    summary: "Step through an auditable, canary-gated Ansible lifecycle workflow from inventory preconditions to multi-layer validation and rollback readiness.",
    sourcePath: "07-automation/ansible-jdk-lifecycle-management.md",
    modes: [
      { id: "safe-rollout", label: "Canary & Verified Rollout" },
      { id: "canary-stop", label: "Canary Gate Stops & Rolls Back" },
    ],
    nodes: [
      { id: "precheck", x: 60, y: 120, label: "Preconditions", sub: "Allowlist & Policy" },
      { id: "discover", x: 215, y: 120, label: "Discover", sub: "Read-Only Audit" },
      { id: "canary", x: 370, y: 120, label: "Canary Gate", sub: "Small Cohort" },
      { id: "apply", x: 525, y: 120, label: "Standardize", sub: "Pkg + Symlinks" },
      { id: "verify", x: 685, y: 120, label: "Verify & Audit", sub: "App + Compliance" },
    ],
    framesByMode: {
      "safe-rollout": [
        {
          activeNode: "precheck",
          packetFrom: "precheck",
          packetTo: "discover",
          tone: "ok",
          statusBadge: "PHASE 1 · PRECONDITIONS & ALLOWLIST",
          beginner: "Before running automation, confirm which servers are allowed, which JDK version is approved, and who approved the change.",
          engineer: "Verify reconciled allowlist, versioned JDK policy, exception register, and pre-change backup/rollback state.",
          advanced: "Hard gate: automation must never mutate endpoints with UNKNOWN application compatibility or missing rollback state.",
        },
        {
          activeNode: "discover",
          packetFrom: "discover",
          packetTo: "canary",
          tone: "ok",
          statusBadge: "PHASE 2 · READ-ONLY DISCOVERY",
          beginner: "Ansible first checks every server in read-only mode to see what JDKs and symlinks are currently there.",
          engineer: "Dry-run / fact collection captures installed packages, symlink targets, and service configurations per endpoint.",
          advanced: "Separates COMPLIANT, APPROVED_EXCEPTION, NONCOMPLIANT, and UNKNOWN hosts before any package mutation.",
        },
        {
          activeNode: "canary",
          packetFrom: "canary",
          packetTo: "apply",
          tone: "ok",
          statusBadge: "PHASE 3 · CANARY COHORT VALIDATION",
          beginner: "Test the change on a small group of servers first so any problem is caught early.",
          engineer: "Proposed risk control: apply change to canary cohort, verify symlinks and app health before expanding scope.",
          advanced: "Canary gate checks independent application smoke signals and error budgets before fleet wave expansion.",
        },
        {
          activeNode: "apply",
          packetFrom: "apply",
          packetTo: "verify",
          tone: "ok",
          statusBadge: "PHASE 4 · APPLY & PRESERVE SYMLINKS",
          beginner: "Install the approved JDK, preserve required symlinks, and remove unsupported versions only when safe.",
          engineer: "Idempotent Ansible tasks update target packages, preserve approved symlinks, and respect registered exceptions.",
          advanced: "Unsupported JDK removal is strictly gated on confirmed impact review; no blind global purge.",
        },
        {
          activeNode: "verify",
          packetFrom: "verify",
          packetTo: "verify",
          tone: "ok",
          statusBadge: "PHASE 5 · INDEPENDENT AUDIT EVIDENCE",
          beginner: "Confirm the app actually runs on the right JDK and save the report for audit readiness.",
          engineer: "Reconcile changed, failed, skipped, and unreachable hosts; validate both runtime executable and app health.",
          advanced: "Retain endpoint-level evidence with policy version and timestamp; UNKNOWN hosts remain flagged, never compliant.",
        },
      ],
      "canary-stop": [
        {
          activeNode: "precheck",
          packetFrom: "precheck",
          packetTo: "canary",
          tone: "warn",
          statusBadge: "PHASE 1 · CANARY COHORT STARTED",
          beginner: "Automation starts safely on just a tiny canary test group with rollback ready.",
          engineer: "Preconditions pass; canary cohort begins package/symlink alignment while wider estate remains untouched.",
          advanced: "Blast radius strictly bounded to approved canary cohort.",
        },
        {
          activeNode: "canary",
          packetFrom: "canary",
          packetTo: "canary",
          tone: "error",
          statusBadge: "PHASE 2 · STOP CONDITION TRIGGERED",
          beginner: "The canary check spots a broken symlink or unhealthy app — automation stops immediately!",
          engineer: "Post-change validation detects service startup failure or symlink mismatch on canary host; expansion halts.",
          advanced: "Stop trigger prevents fleet-wide outage across 6000+ endpoints; incident commander and app owner notified.",
        },
        {
          activeNode: "precheck",
          packetFrom: "canary",
          packetTo: "precheck",
          tone: "warn",
          statusBadge: "PHASE 3 · ROLLBACK TO KNOWN STATE",
          beginner: "Using the saved backup state, the canary server is restored and re-checked.",
          engineer: "Execute documented rollback: restore previous package state, symlinks, and validate service recovery.",
          advanced: "Audit trail preserves failure evidence and blocks further rollout until root cause and compatibility are resolved.",
        },
      ],
    },
  },
  {
    id: "k8s-troubleshooting-flow",
    title: "Kubernetes Service & Pod Decision Flow",
    category: "Kubernetes / Containers",
    evidenceBadge: "KNOWN_FACT Conceptual GOAT Flow — Not Live Cluster Telemetry",
    summary: "Trace how requests enter Kubernetes through Ingress and Services to Pods, and branch between Endpoint gaps, CrashLoopBackOff, and OOMKilled.",
    sourcePath: "docs/standards/VISUAL_TROUBLESHOOTING_LIBRARY.md",
    modes: [
      { id: "healthy-k8s", label: "Healthy Ingress-to-Pod Path" },
      { id: "crashloop", label: "CrashLoopBackOff / Missing Endpoints" },
      { id: "oomkilled", label: "OOMKilled Memory Pressure" },
    ],
    nodes: [
      { id: "ingress", x: 60, y: 120, label: "Ingress", sub: "Route & TLS" },
      { id: "service", x: 220, y: 120, label: "Service", sub: "ClusterIP" },
      { id: "endpoints", x: 380, y: 120, label: "Endpoints", sub: "Ready Targets" },
      { id: "pod", x: 540, y: 120, label: "App Pod", sub: "Container State" },
      { id: "logs", x: 690, y: 120, label: "Telemetry", sub: "Logs & Events" },
    ],
    framesByMode: {
      "healthy-k8s": [
        {
          activeNode: "ingress",
          packetFrom: "ingress",
          packetTo: "service",
          tone: "ok",
          statusBadge: "STEP 1 · INGRESS MATCHES ROUTE",
          beginner: "Ingress accepts the external request and routes it to the matching Kubernetes Service.",
          engineer: "Ingress rules match host/path and forward traffic to the target Service.",
          advanced: "Correlate ingress access logs and request IDs before diving into pod state.",
        },
        {
          activeNode: "endpoints",
          packetFrom: "service",
          packetTo: "endpoints",
          tone: "ok",
          statusBadge: "STEP 2 · READY ENDPOINTS REGISTERED",
          beginner: "The Service checks its Endpoints list and finds healthy Pods ready for traffic.",
          engineer: "`kubectl get svc,endpoints` shows populated, ready Pod IPs matching selector labels.",
          advanced: "Readiness probes keep only verified pods in active endpoint rotation.",
        },
        {
          activeNode: "pod",
          packetFrom: "endpoints",
          packetTo: "logs",
          tone: "ok",
          statusBadge: "STEP 3 · POD SERVES & LOGS",
          beginner: "The container inside the Pod handles the request and records clean logs.",
          engineer: "Pod remains Running/Ready; telemetry confirms healthy latency and zero restarts.",
          advanced: "End-to-end journey and metrics agree; healthy pod status alone never replaces journey verification.",
        },
      ],
      crashloop: [
        {
          activeNode: "endpoints",
          packetFrom: "service",
          packetTo: "endpoints",
          tone: "warn",
          statusBadge: "STEP 1 · ZERO READY ENDPOINTS",
          beginner: "The Service has no ready Pods to send traffic to, so clients may see 502 or 503.",
          engineer: "`kubectl get endpoints` is empty because pods are failing startup or readiness checks.",
          advanced: "Missing endpoints explain why edge returns 502/503 — next inspect pod status and previous container logs.",
        },
        {
          activeNode: "pod",
          packetFrom: "pod",
          packetTo: "logs",
          tone: "error",
          statusBadge: "STEP 2 · CRASHLOOPBACKOFF OBSERVED",
          beginner: "A Pod starts, crashes right away, and Kubernetes keeps restarting it with delays.",
          engineer: "`kubectl describe pod` shows CrashLoopBackOff; inspect `kubectl logs <pod> --previous` for exit reason.",
          advanced: "Check JDK runtime mismatch, missing config/secrets, or startup probe timeouts before altering deployments.",
        },
      ],
      oomkilled: [
        {
          activeNode: "pod",
          packetFrom: "endpoints",
          packetTo: "pod",
          tone: "error",
          statusBadge: "STEP 1 · CONTAINER EXCEEDS MEMORY LIMIT",
          beginner: "The container uses more memory than its limit allows, so the Linux kernel stops it (OOMKilled).",
          engineer: "`kubectl describe pod` reports Last State: Terminated, Reason: OOMKilled (Exit Code 137).",
          advanced: "Correlate JVM heap/off-heap sizing (-Xmx vs cgroup memory limit) and `kubectl top pod` trends before raising limits.",
        },
        {
          activeNode: "logs",
          packetFrom: "pod",
          packetTo: "logs",
          tone: "warn",
          statusBadge: "STEP 2 · INSPECT EVENTS & MEMORY PROFILE",
          beginner: "Check events and memory metrics to learn why memory spiked before changing limits.",
          engineer: "Compare pod memory working set against limits and recent traffic/deployment changes.",
          advanced: "Distinguish memory leak vs under-sized limit vs JVM container awareness before proposing remediation.",
        },
      ],
    },
  },
];

export function getAnimationLabs() {
  return ANIMATION_LABS;
}

export function getAnimationLab(labId) {
  return ANIMATION_LABS.find((lab) => lab.id === labId) ?? ANIMATION_LABS[0];
}

export function getAnimationFrames(labId, modeId) {
  const lab = getAnimationLab(labId);
  const resolvedMode = lab.modes.some((mode) => mode.id === modeId) ? modeId : lab.modes[0].id;
  return {
    lab,
    modeId: resolvedMode,
    frames: lab.framesByMode[resolvedMode] ?? [],
  };
}

function buildSvgMarkup(lab, frame, reducedMotion) {
  const nodesMap = new Map(lab.nodes.map((node) => [node.id, node]));
  const fromNode = nodesMap.get(frame.packetFrom);
  const toNode = nodesMap.get(frame.packetTo);
  const toneColors = {
    ok: { fill: "#176b3a", bg: "#e8f7ee", stroke: "#176b3a" },
    warn: { fill: "#9a5b00", bg: "#fff7e6", stroke: "#b45309" },
    error: { fill: "#b42318", bg: "#fef3f2", stroke: "#b42318" },
  };
  const palette = toneColors[frame.tone] ?? toneColors.ok;

  const edgesSvg = lab.nodes
    .slice(0, -1)
    .map((node, index) => {
      const next = lab.nodes[index + 1];
      return `<line x1="${node.x + 56}" y1="${node.y}" x2="${next.x - 56}" y2="${next.y}" stroke="currentColor" stroke-opacity="0.32" stroke-width="3" stroke-dasharray="6 4" />`;
    })
    .join("");

  let packetSvg = "";
  if (fromNode && toNode) {
    const midX = Math.round((fromNode.x + toNode.x) / 2);
    const midY = fromNode.id === toNode.id ? fromNode.y - 48 : fromNode.y - 26;
    const pathD = `M ${fromNode.x} ${fromNode.y - 26} Q ${midX} ${midY - 18} ${toNode.x} ${toNode.y - 26}`;
    packetSvg = `
      <path d="${pathD}" fill="none" stroke="${palette.stroke}" stroke-width="3" stroke-linecap="round" />
      <circle cx="${toNode.x}" cy="${toNode.y - 26}" r="7" fill="${palette.fill}" class="${reducedMotion ? "" : "anim-pulse-dot"}" />
    `;
  }

  const nodesSvg = lab.nodes
    .map((node) => {
      const isActive = node.id === frame.activeNode;
      const stroke = isActive ? palette.stroke : "currentColor";
      const strokeOpacity = isActive ? "1" : "0.28";
      const strokeWidth = isActive ? "3" : "1.5";
      const fill = isActive ? palette.bg : "var(--surface-elevated, #ffffff)";
      const textFill = isActive ? "#10233f" : "var(--text-primary, #172033)";
      const subFill = isActive ? "#344967" : "var(--text-muted, #526179)";
      return `
        <g class="anim-node ${isActive ? "is-active" : ""}" transform="translate(${node.x}, ${node.y})">
          <rect x="-56" y="-34" width="112" height="68" rx="10" fill="${fill}" stroke="${stroke}" stroke-opacity="${strokeOpacity}" stroke-width="${strokeWidth}" />
          <text x="0" y="-4" text-anchor="middle" font-size="12.5" font-weight="700" fill="${textFill}">${node.label}</text>
          <text x="0" y="15" text-anchor="middle" font-size="10.5" fill="${subFill}">${node.sub}</text>
        </g>
      `;
    })
    .join("");

  return `
    <svg class="anim-stage-svg" viewBox="0 0 760 220" role="img" aria-label="${lab.title}: ${frame.statusBadge}">
      ${edgesSvg}
      ${packetSvg}
      ${nodesSvg}
    </svg>
  `;
}

export function initializeVisualLabs(container, { getLevel, openTopicByPath, initialLabId = "" } = {}) {
  if (!container) return null;

  const prefersReducedMotion = typeof window !== "undefined"
    && typeof window.matchMedia === "function"
    && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let activeLabId = getAnimationLab(initialLabId).id;
  let activeModeId = getAnimationLab(activeLabId).modes[0].id;
  let frameIndex = 0;
  let isPlaying = false;
  let speedMs = 2400;
  let timerId = null;

  const stopTimer = () => {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
    isPlaying = false;
  };

  const startTimer = () => {
    stopTimer();
    isPlaying = true;
    timerId = setInterval(() => {
      const { frames } = getAnimationFrames(activeLabId, activeModeId);
      if (frameIndex >= frames.length - 1) {
        stopTimer();
        render();
        return;
      }
      frameIndex += 1;
      render();
    }, speedMs);
    render();
  };

  const render = () => {
    const level = typeof getLevel === "function" ? getLevel() : "engineer";
    const { lab, modeId, frames } = getAnimationFrames(activeLabId, activeModeId);
    activeModeId = modeId;
    frameIndex = Math.min(frameIndex, Math.max(frames.length - 1, 0));
    const frame = frames[frameIndex];

    container.replaceChildren();

    const header = document.createElement("div");
    header.className = "labs-header";
    header.innerHTML = `
      <div>
        <p class="eyebrow">VISUAL LABS · INTERACTIVE ANIMATIONS</p>
        <h2>Animated Engineering Explanations</h2>
        <p class="labs-subtitle">Explore how requests, Java runtimes, Ansible gates, and Kubernetes flows behave. Pause, replay, or step through each stage.</p>
      </div>
      <span class="badge">${lab.evidenceBadge}</span>
    `;

    const labTabs = document.createElement("div");
    labTabs.className = "lab-selector-tabs";
    labTabs.setAttribute("role", "tablist");
    labTabs.setAttribute("aria-label", "Select animation lab");
    for (const item of ANIMATION_LABS) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `lab-tab-btn${item.id === lab.id ? " is-active" : ""}`;
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", item.id === lab.id ? "true" : "false");
      btn.dataset.labId = item.id;
      btn.innerHTML = `<strong>${item.title}</strong><span>${item.category}</span>`;
      btn.addEventListener("click", () => {
        stopTimer();
        activeLabId = item.id;
        activeModeId = item.modes[0].id;
        frameIndex = 0;
        render();
      });
      labTabs.append(btn);
    }

    const stageCard = document.createElement("article");
    stageCard.className = "anim-stage-card";

    const modeRow = document.createElement("div");
    modeRow.className = "anim-mode-row";
    const modeLabel = document.createElement("span");
    modeLabel.className = "anim-mode-label";
    modeLabel.textContent = "Scenario mode:";
    modeRow.append(modeLabel);
    for (const mode of lab.modes) {
      const modeBtn = document.createElement("button");
      modeBtn.type = "button";
      modeBtn.className = `anim-mode-btn${mode.id === modeId ? " is-active" : ""}`;
      modeBtn.setAttribute("aria-pressed", mode.id === modeId ? "true" : "false");
      modeBtn.textContent = mode.label;
      modeBtn.addEventListener("click", () => {
        stopTimer();
        activeModeId = mode.id;
        frameIndex = 0;
        render();
      });
      modeRow.append(modeBtn);
    }

    const controlsRow = document.createElement("div");
    controlsRow.className = "anim-controls-row";

    const playBtn = document.createElement("button");
    playBtn.type = "button";
    playBtn.id = "anim-play-pause";
    playBtn.className = "primary-button";
    playBtn.textContent = isPlaying ? "Pause animation" : "Play animation";
    playBtn.addEventListener("click", () => {
      if (isPlaying) {
        stopTimer();
        render();
      } else {
        if (frameIndex >= frames.length - 1) frameIndex = 0;
        startTimer();
      }
    });

    const replayBtn = document.createElement("button");
    replayBtn.type = "button";
    replayBtn.id = "anim-replay";
    replayBtn.className = "secondary-button";
    replayBtn.textContent = "Replay";
    replayBtn.addEventListener("click", () => {
      frameIndex = 0;
      startTimer();
    });

    const prevStepBtn = document.createElement("button");
    prevStepBtn.type = "button";
    prevStepBtn.id = "anim-step-prev";
    prevStepBtn.className = "secondary-button";
    prevStepBtn.textContent = "Step back";
    prevStepBtn.disabled = frameIndex <= 0;
    prevStepBtn.addEventListener("click", () => {
      stopTimer();
      frameIndex = Math.max(0, frameIndex - 1);
      render();
    });

    const nextStepBtn = document.createElement("button");
    nextStepBtn.type = "button";
    nextStepBtn.id = "anim-step-next";
    nextStepBtn.className = "secondary-button";
    nextStepBtn.textContent = "Step forward";
    nextStepBtn.disabled = frameIndex >= frames.length - 1;
    nextStepBtn.addEventListener("click", () => {
      stopTimer();
      frameIndex = Math.min(frames.length - 1, frameIndex + 1);
      render();
    });

    const speedSelect = document.createElement("select");
    speedSelect.className = "anim-speed-select";
    speedSelect.setAttribute("aria-label", "Animation speed");
    for (const [ms, text] of [[3200, "0.75x Slow"], [2400, "1x Normal"], [1500, "1.5x Fast"]]) {
      const opt = document.createElement("option");
      opt.value = String(ms);
      opt.textContent = text;
      if (ms === speedMs) opt.selected = true;
      speedSelect.append(opt);
    }
    speedSelect.addEventListener("change", () => {
      speedMs = Number(speedSelect.value);
      if (isPlaying) startTimer();
    });

    controlsRow.append(playBtn, replayBtn, prevStepBtn, nextStepBtn, speedSelect);

    const canvas = document.createElement("div");
    canvas.className = `anim-canvas tone-${frame.tone}`;
    canvas.innerHTML = buildSvgMarkup(lab, frame, prefersReducedMotion);

    const narration = document.createElement("div");
    narration.className = `anim-narration tone-${frame.tone}`;
    narration.setAttribute("aria-live", "polite");
    const levelLabel = level === "beginner" ? "Beginner / Fresher" : level === "advanced" ? "Advanced / SRE" : "Engineer";
    narration.innerHTML = `
      <div class="anim-narration-head">
        <span class="badge">${frame.statusBadge}</span>
        <span class="anim-step-counter">Frame ${frameIndex + 1} of ${frames.length} · Depth: ${levelLabel}</span>
      </div>
      <p class="anim-narration-text">${frame[level] ?? frame.engineer}</p>
    `;

    const timeline = document.createElement("div");
    timeline.className = "anim-timeline";
    frames.forEach((item, idx) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = `anim-timeline-step${idx === frameIndex ? " is-current" : ""}`;
      dot.textContent = `${idx + 1}. ${item.statusBadge.replace(/^STEP \d+ · |^PHASE \d+ · /, "")}`;
      dot.addEventListener("click", () => {
        stopTimer();
        frameIndex = idx;
        render();
      });
      timeline.append(dot);
    });

    const footer = document.createElement("div");
    footer.className = "anim-stage-footer";
    const disclaimer = document.createElement("p");
    disclaimer.className = "anim-disclaimer";
    disclaimer.textContent = prefersReducedMotion
      ? "Reduced motion preference detected: continuous pulse effects are disabled; use Play or Step forward to inspect frames."
      : "Conceptual educational animation only — does not reflect live telemetry or a specific enterprise topology.";
    footer.append(disclaimer);

    if (typeof openTopicByPath === "function") {
      const topicBtn = document.createElement("button");
      topicBtn.type = "button";
      topicBtn.className = "secondary-button";
      topicBtn.textContent = "Open source topic in HTML reader";
      topicBtn.addEventListener("click", () => openTopicByPath(lab.sourcePath));
      footer.append(topicBtn);
    }

    stageCard.append(modeRow, controlsRow, canvas, narration, timeline, footer);
    container.append(header, labTabs, stageCard);
  };

  render();

  return {
    refresh: render,
    selectLab(labId) {
      stopTimer();
      activeLabId = getAnimationLab(labId).id;
      activeModeId = getAnimationLab(activeLabId).modes[0].id;
      frameIndex = 0;
      render();
    },
    stop: stopTimer,
  };
}
