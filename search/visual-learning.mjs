const JDK_SOURCES = {
  fundamentals: "01-fundamentals/linux/jdk-lifecycle-management.md",
  troubleshooting: "02-troubleshooting/linux/jdk-version-drift.md",
  runbook: "06-runbooks/jdk-standardization-runbook.md",
  automation: "07-automation/ansible-jdk-lifecycle-management.md",
  prevention: "08-prevention/jdk-compliance-control.md",
};

const JDK_VISUALS = {
  beginner: {
    title: "How Java runs and selects a runtime",
    overview: "Follow the conceptual path from Java source to a running application. Installed packages, a shell command, and a service process are different observations.",
    evidenceNote: "KNOWN_FACT fundamentals; this is a teaching model, not a diagram of a measured endpoint.",
    sourcePaths: [JDK_SOURCES.fundamentals, JDK_SOURCES.troubleshooting],
    lanes: [
      {
        title: "Java execution flow",
        nodes: [
          { id: "java-source", label: "Java source", caption: "Program text", detail: "Java source is commonly compiled before a Java Virtual Machine runs the resulting bytecode.", sourcePaths: [JDK_SOURCES.fundamentals] },
          { id: "jdk-tools", label: "JDK tools", caption: "javac compiles source", detail: "A JDK commonly provides javac, the Java compiler, along with runtime components. The exact distribution contents can vary.", sourcePaths: [JDK_SOURCES.fundamentals] },
          { id: "bytecode", label: "Bytecode", caption: ".class files", detail: "The compiler produces class files that can be executed by a compatible JVM.", sourcePaths: [JDK_SOURCES.fundamentals] },
          { id: "jvm", label: "JVM", caption: "Executes bytecode", detail: "The Java Virtual Machine executes bytecode. A separate JRE package is not present in every modern Java distribution.", sourcePaths: [JDK_SOURCES.fundamentals] },
          { id: "java-application", label: "Application", caption: "Runs in a process", detail: "A Java application needs a compatible runtime, but it may use a service-specific, container, or bundled runtime instead of the interactive shell's java command.", sourcePaths: [JDK_SOURCES.fundamentals] },
        ],
      },
      {
        title: "Installed JDK versus active runtime",
        nodes: [
          { id: "jdk-installed", label: "Package installed", caption: "Availability", detail: "Package inventory establishes package state. It does not prove which runtime a shell or service uses.", sourcePaths: [JDK_SOURCES.fundamentals, JDK_SOURCES.troubleshooting] },
          { id: "runtime-selection", label: "Selection context", caption: "PATH · JAVA_HOME · links · service config", detail: "PATH affects interactive shell lookup. JAVA_HOME is a convention some launchers honor. Symlinks, service configuration, containers, and bundled runtimes can also affect selection.", sourcePaths: [JDK_SOURCES.fundamentals] },
          { id: "active-runtime", label: "Active process", caption: "Executable actually used", detail: "Inspecting the affected process or approved service configuration is separate from checking the shell. Collect only authorized, redacted evidence.", sourcePaths: [JDK_SOURCES.troubleshooting] },
        ],
      },
      {
        title: "What version drift means",
        nodes: [
          { id: "jdk-approved", label: "Approved target", caption: "Policy and exceptions", detail: "The approved version and any exceptions must come from the authoritative, versioned policy.", sourcePaths: [JDK_SOURCES.fundamentals, JDK_SOURCES.troubleshooting] },
          { id: "jdk-observed", label: "Observed state", caption: "Packages and runtime", detail: "Record package state, shell resolution, symlink state, and the affected service runtime as distinct observations.", sourcePaths: [JDK_SOURCES.troubleshooting] },
          { id: "jdk-compare", label: "Compare evidence", caption: "Same host and time scope", detail: "A version difference is a symptom to investigate. It is not by itself proof of service impact or root cause.", sourcePaths: [JDK_SOURCES.troubleshooting] },
          { id: "jdk-drift-state", label: "Classify the result", caption: "Compliant · exception · drift · unknown", detail: "Use the evidence and policy to classify state. Keep incomplete or conflicting evidence as UNKNOWN; do not call it compliant.", sourcePaths: [JDK_SOURCES.troubleshooting] },
        ],
      },
    ],
    decision: {
      question: "Do the package, shell, and service observations match the approved target?",
      options: [
        { id: "jdk-match", label: "They match", caption: "Within the checked scope", detail: "Record the evidence source, timestamp, policy version, and scope. This does not prove other endpoints or application health.", sourcePaths: [JDK_SOURCES.troubleshooting] },
        { id: "jdk-differ", label: "They differ", caption: "Investigate the context", detail: "Compare PATH, symlink/alternatives, service configuration, process executable, package inventory, and approved exceptions. The mismatch alone does not identify a cause.", sourcePaths: [JDK_SOURCES.troubleshooting] },
        { id: "jdk-unknown", label: "Evidence is missing", caption: "Keep it UNKNOWN", detail: "Collect the missing read-only evidence through an authorized method. Do not remove packages or change symlinks based on this visual.", sourcePaths: [JDK_SOURCES.troubleshooting, JDK_SOURCES.runbook] },
      ],
    },
  },
  engineer: {
    title: "Compare shell and service runtime resolution",
    overview: "Use separate evidence paths for an interactive shell and the affected service, then compare both with the approved policy.",
    evidenceNote: "Read-only diagnostic workflow; command behavior and paths remain distribution- and service-specific.",
    sourcePaths: [JDK_SOURCES.troubleshooting, JDK_SOURCES.runbook],
    lanes: [
      {
        title: "Interactive shell evidence",
        nodes: [
          { id: "shell-context", label: "Shell context", caption: "User and environment", detail: "Record host, user, shell, timestamp, and relevant environment context. Do not expose full environment output; it may contain secrets.", sourcePaths: [JDK_SOURCES.troubleshooting] },
          { id: "shell-lookup", label: "PATH lookup", caption: "command -v java", detail: "This identifies the java command found by this shell only. It does not prove which runtime the service uses.", sourcePaths: [JDK_SOURCES.troubleshooting] },
          { id: "symlink-resolution", label: "Resolve link", caption: "readlink -f, if supported", detail: "Record the resolved path and exit status. Utility support and filesystem layout vary by distribution.", sourcePaths: [JDK_SOURCES.troubleshooting] },
          { id: "shell-version", label: "Inspect version", caption: "java -version", detail: "Compare vendor, feature version, and patch level with the approved policy. Output formatting and stream behavior can vary.", sourcePaths: [JDK_SOURCES.troubleshooting] },
        ],
      },
      {
        title: "Affected service evidence",
        nodes: [
          { id: "service-config", label: "Service context", caption: "Launcher, container, or bundle", detail: "Inspect only the relevant, approved configuration. Identify service-specific JAVA_HOME/PATH overrides or bundled runtimes when present.", sourcePaths: [JDK_SOURCES.troubleshooting, JDK_SOURCES.runbook] },
          { id: "process-runtime", label: "Running process", caption: "Executable path", detail: "Use an approved service or process inspection method to identify the binary used by the affected process. Do not dump credentials or full process environments.", sourcePaths: [JDK_SOURCES.troubleshooting] },
          { id: "policy-comparison", label: "Compare to policy", caption: "Packages · runtime · exceptions", detail: "Reconcile package inventory, active process, service configuration, target policy, and approved exceptions for the same endpoint and time.", sourcePaths: [JDK_SOURCES.troubleshooting, JDK_SOURCES.runbook] },
        ],
      },
    ],
    decision: {
      question: "Which observation differs or remains unverified?",
      options: [
        { id: "shell-service-differ", label: "Shell and service differ", caption: "Check execution context", detail: "Compare PATH, symlink/alternatives, service launcher, container image, and process executable. A context difference is not itself a confirmed fault.", sourcePaths: [JDK_SOURCES.troubleshooting] },
        { id: "package-policy-differ", label: "Package state differs", caption: "Check scope and exception", detail: "Reconcile inventory freshness, approved policy version, endpoint scope, and application-owner exceptions before proposing a change.", sourcePaths: [JDK_SOURCES.troubleshooting, JDK_SOURCES.runbook] },
        { id: "runtime-unknown", label: "Evidence conflicts or is missing", caption: "Preserve UNKNOWN", detail: "Record contradictory evidence and collect the next safe, read-only observation. Do not infer the runtime or root cause.", sourcePaths: [JDK_SOURCES.troubleshooting] },
      ],
    },
  },
  advanced: {
    title: "Govern JDK lifecycle and endpoint compliance",
    overview: "Connect application requirements, policy, endpoint inventory, controlled automation, independent validation, and ongoing drift prevention.",
    evidenceNote: "Conceptual control architecture based on repository knowledge. No exact production topology, canary implementation, or measured outcome is asserted.",
    sourcePaths: [JDK_SOURCES.fundamentals, JDK_SOURCES.troubleshooting, JDK_SOURCES.runbook, JDK_SOURCES.automation, JDK_SOURCES.prevention],
    lanes: [
      {
        title: "Lifecycle and compliance control loop",
        nodes: [
          { id: "app-requirements", label: "Application requirements", caption: "Owner and compatibility", detail: "Capture application runtime needs and approved exceptions. The exact application estate and owners are not supplied.", sourcePaths: [JDK_SOURCES.fundamentals, JDK_SOURCES.runbook] },
          { id: "jdk-policy", label: "Versioned policy", caption: "Approved target and exceptions", detail: "Maintain the approved JDK distribution/version, support policy, exception process, and policy revision used for comparison.", sourcePaths: [JDK_SOURCES.fundamentals, JDK_SOURCES.prevention] },
          { id: "endpoint-inventory", label: "Endpoint inventory", caption: "Scope and current state", detail: "Reconcile endpoint membership, package inventory, service runtime evidence, and freshness before selecting a remediation scope.", sourcePaths: [JDK_SOURCES.troubleshooting, JDK_SOURCES.prevention] },
          { id: "scoped-automation", label: "Scoped Ansible lifecycle", caption: "Approved target allowlist", detail: "The repository reports Ansible as the automation approach. Exact playbook, inventory, sequencing, and execution evidence remain unknown.", sourcePaths: [JDK_SOURCES.automation, JDK_SOURCES.runbook] },
          { id: "canary-gate", label: "Canary gate", caption: "Recommended, not evidenced as used", detail: "A canary is a proposed risk-control for phased rollout, not a claim about the supplied JDK estate. Require owner approval, success criteria, stop conditions, and rollback before expansion.", sourcePaths: [JDK_SOURCES.runbook, JDK_SOURCES.fundamentals] },
          { id: "endpoint-validation", label: "Per-endpoint validation", caption: "Package · links · process", detail: "Validate package state, required symlinks, affected application runtime, and automation result independently. Unknown results must not count as compliant.", sourcePaths: [JDK_SOURCES.runbook, JDK_SOURCES.prevention] },
          { id: "drift-controls", label: "Drift monitoring", caption: "Owner · evidence · exceptions", detail: "Monitor approved policy, endpoint state, exceptions, and evidence freshness; assign control ownership and review effectiveness.", sourcePaths: [JDK_SOURCES.prevention] },
        ],
      },
      {
        title: "Failure and recovery safety loop",
        nodes: [
          { id: "preconditions", label: "Preconditions", caption: "Scope · owner · approval", detail: "Confirm the endpoint allowlist, application requirements, approved target, backup state, and change authorization before mutation.", sourcePaths: [JDK_SOURCES.runbook] },
          { id: "stop-condition", label: "Stop condition", caption: "Unexpected or incomplete evidence", detail: "Stop and escalate when scope is unclear, endpoint results conflict, a dependency is at risk, or acceptance criteria fail.", sourcePaths: [JDK_SOURCES.runbook] },
          { id: "rollback", label: "Rollback plan", caption: "Previous known state", detail: "Document the authorized previous package/link state, rollback owner, trigger, and expected result before execution.", sourcePaths: [JDK_SOURCES.runbook] },
          { id: "recovery-signals", label: "Recovery signals", caption: "Service · runtime · compliance", detail: "Use independent application, process/runtime, endpoint, and compliance evidence. A successful automation task alone is not recovery proof.", sourcePaths: [JDK_SOURCES.runbook, JDK_SOURCES.prevention] },
        ],
      },
    ],
    decision: {
      question: "Is the evidence sufficient to advance the scoped change?",
      options: [
        { id: "advance-scoped", label: "Complete and approved", caption: "Proceed only within the allowlist", detail: "Use the approved staged plan, monitor the stated acceptance criteria, preserve audit evidence, and stop on the first failed gate.", sourcePaths: [JDK_SOURCES.runbook] },
        { id: "hold-mismatch", label: "Mismatch or risk found", caption: "Hold and review with the owner", detail: "Do not remove or switch runtimes speculatively. Validate compatibility, rollback readiness, and the evidence-supported hypothesis first.", sourcePaths: [JDK_SOURCES.runbook, JDK_SOURCES.troubleshooting] },
        { id: "hold-unknown", label: "Evidence is incomplete", caption: "UNKNOWN; do not advance", detail: "Keep the endpoint UNKNOWN, gather the missing evidence, and preserve the exception or escalation path.", sourcePaths: [JDK_SOURCES.troubleshooting, JDK_SOURCES.prevention] },
      ],
    },
  },
};

const HTTP_STATUS_FACTS = {
  "http-500": {
    code: "500",
    title: "Internal Server Error",
    meaning: "RFC 9110 defines 500 for an unexpected server condition that prevented the request from being fulfilled. The status alone does not identify which component sent it or why.",
  },
  "http-502": {
    code: "502",
    title: "Bad Gateway",
    meaning: "RFC 9110 defines 502 when a gateway or proxy receives an invalid response from an inbound server while attempting to fulfill a request. This does not establish the underlying root cause.",
  },
  "http-503": {
    code: "503",
    title: "Service Unavailable",
    meaning: "RFC 9110 defines 503 for a server currently unable to handle a request. Overload and maintenance are examples, not conclusions; a Retry-After header may be present.",
  },
};

const HTTP_VISUALS = {
  beginner: {
    title: "Follow a request and understand the response",
    overview: "This conceptual path shows common request components. Real deployments differ; a status code describes the response, not a confirmed failure location.",
    evidenceNote: "KNOWN_FACT protocol semantics from RFC 9110; the path is illustrative, not observed service topology.",
    lanes: [
      {
        title: "A request may pass through these components",
        nodes: [
          { id: "http-client", label: "Client", caption: "Browser or service", detail: "A client sends an HTTP request and receives a response. Record the route, timestamp, and request identifier when available." },
          { id: "http-edge", label: "Edge / gateway", caption: "May route or respond", detail: "An edge, proxy, or gateway can route requests and may generate or transform a response. This diagram does not identify the actual topology." },
          { id: "http-app", label: "Application", caption: "Handles the request", detail: "The application processes the request and may call dependencies. A status alone does not prove the application generated it." },
          { id: "http-dependency", label: "Dependency", caption: "Database or service", detail: "A dependency may influence the application's response. Correlate evidence for the same request and time before making a claim." },
        ],
      },
      {
        title: "The observed status is a symptom",
        nodes: [
          { id: "http-response", label: "HTTP response", caption: "Status code observed by client", detail: "The selected status has a protocol-defined meaning shown above. It does not by itself establish impact, component failure, or root cause." },
          { id: "http-evidence", label: "Correlated evidence", caption: "Logs · traces · metrics", detail: "Match records by request/trace identifier, time, route, and scope. Missing or uncorrelated telemetry remains an evidence gap." },
          { id: "http-next-step", label: "Safe next step", caption: "Read-only investigation", detail: "Use the linked troubleshooting record for authorized checks. Do not restart, scale, or change configuration from a status code alone." },
        ],
      },
    ],
    decision: {
      question: "What do you know about this response so far?",
      options: [
        { id: "http-response-only", label: "Only the status is known", caption: "Keep the cause unknown", detail: "Record the route, time, and exact response. A status code alone does not identify a failed component or root cause." },
        { id: "http-more-evidence", label: "More evidence is available", caption: "Match request and time", detail: "Compare the response with gateway, application, and dependency records for the same request and time window. Keep uncorrelated observations separate." },
        { id: "http-recovery-check", label: "The service appears recovered", caption: "Check independent signals", detail: "Verify the affected user journey and relevant service signals against the baseline. One successful request does not prove sustained recovery." },
      ],
    },
  },
  engineer: {
    title: "Investigate an HTTP response across the request path",
    overview: "Correlate the client observation with edge, upstream, application, and dependency evidence before comparing hypotheses.",
    evidenceNote: "Read-only investigative workflow. Logs, metrics, and changes must be correlated to the affected route and time window.",
    lanes: [
      {
        title: "Evidence collection and recovery",
        nodes: [
          { id: "http-observation", label: "Record observation", caption: "Status · route · time · request ID", detail: "Capture the observed response, route, scope, timestamp/time zone, baseline, and request/trace identifier from an authorized client or probe." },
          { id: "http-gateway-evidence", label: "Inspect edge evidence", caption: "Access/error logs", detail: "Compare the client response with gateway logs, selected upstream, and reported response/error for the same request. Redact sensitive fields." },
          { id: "http-upstream-evidence", label: "Inspect upstream", caption: "Application and dependency traces", detail: "Use correlated traces/logs and dependency health. An uncorrelated exception or metric is not proof for this request." },
          { id: "http-change-evidence", label: "Compare baseline and changes", caption: "Metrics · readiness · deployments", detail: "Check baseline, affected cohort, readiness, saturation, and approved change history. Temporal proximity alone does not prove causation." },
          { id: "http-recovery-evidence", label: "Validate recovery", caption: "Journey · service · metrics", detail: "Confirm the affected user journey and independent service signals recover against the service's acceptance criteria and observation window." },
        ],
      },
    ],
    decision: {
      question: "Do records correlate to the same route, request, and time window?",
      options: [
        { id: "http-correlated", label: "Evidence correlates", caption: "Compare supporting and contrary signals", detail: "Trace the request across edge, upstream, application, and dependencies. Correlation supports a hypothesis but does not alone prove causation.", },
        { id: "http-unmatched", label: "Records do not match", caption: "Do not infer a cause", detail: "Verify time zones, trace/request ID propagation, route, sampling, and collection window. Record the gap and collect an authorized read-only observation.", },
        { id: "http-conflict", label: "Signals conflict", caption: "Keep competing hypotheses", detail: "Preserve contradictory evidence, compare unaffected cohorts and baselines, and choose the next safe test. Do not collapse uncertainty into a single cause.", },
      ],
    },
  },
  advanced: {
    title: "Correlate dependencies, failure hypotheses, and recovery",
    overview: "Explore a conceptual multi-component request path, then correlate traces, logs, metrics, and changes without treating topology or causality as known.",
    evidenceNote: "Conceptual SRE view; no live topology, incident timeline, root cause, or service recovery evidence is supplied.",
    lanes: [
      {
        title: "Potential request and dependency path",
        nodes: [
          { id: "sre-client", label: "Client", caption: "Journey and scope", detail: "Define the critical journey, affected cohort, route, region, and baseline. Do not infer business impact from the status code alone." },
          { id: "sre-dns-network", label: "DNS / network", caption: "Resolution and connectivity", detail: "Use gateway-side DNS, route, and connection evidence for the affected time. A successful ping does not prove the application port or request path works." },
          { id: "sre-edge", label: "Load balancer / edge", caption: "Routing and response", detail: "Correlate edge logs, target selection, response status, and request identifiers. A missing log may reflect sampling or a different path." },
          { id: "sre-gateway", label: "Gateway / proxy", caption: "Upstream handoff", detail: "Compare the gateway's reported upstream, response/error, and time with the client observation. The status does not establish the gateway as root cause." },
          { id: "sre-application", label: "Application service", caption: "Trace and readiness", detail: "Inspect the same request's application span/log and readiness state. Healthy process or pod status does not prove the user journey succeeded." },
          { id: "sre-dependency", label: "Dependencies", caption: "Database or external service", detail: "Compare dependency spans, latency, errors, and health for the correlated request and time window; correlation alone is not causation." },
        ],
      },
      {
        title: "Evidence correlation and control loop",
        nodes: [
          { id: "sre-identity", label: "Align identity and time", caption: "Request ID · trace ID · UTC", detail: "Normalize identifiers, collection source, time zones, and observation windows across telemetry systems." },
          { id: "sre-signals", label: "Compare independent signals", caption: "Logs · traces · metrics · changes", detail: "Correlate signals with the affected scope and baseline. Capture contradictory and missing evidence explicitly." },
          { id: "sre-hypotheses", label: "Rank hypotheses", caption: "Evidence for and against", detail: "Keep plausible failure layers as hypotheses until supported by direct evidence. Preserve alternatives and the next safe test." },
          { id: "sre-prevention", label: "Validate and prevent", caption: "Recovery · controls · residual risk", detail: "Verify the critical journey and independent service signals; then assign evidence-supported prevention controls, owners, and residual risks." },
        ],
      },
    ],
    decision: {
      question: "What does the correlated evidence support?",
      options: [
        { id: "sre-supports-layer", label: "A layer hypothesis is supported", caption: "Still review contradictions", detail: "Document the finding and counterevidence. Only call a root cause confirmed when direct evidence supports it and alternative explanations are addressed.", },
        { id: "sre-incomplete", label: "Evidence is missing or conflicting", caption: "Keep the cause unknown", detail: "Preserve uncertainty and perform the next approved read-only check at the boundary with the largest evidence gap.", },
        { id: "sre-recovered", label: "Recovery signals agree", caption: "Close with prevention evidence", detail: "Confirm the user journey, service telemetry, and observation window. Record remaining risks and prevention ownership before closure.", },
      ],
    },
  },
};

function diagramLabel(value) {
  return String(value)
    .replace(/[\r\n]+/g, " ")
    .replace(/[<>{}\[\]|"]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120);
}

function diagramId(value) {
  return String(value).toLowerCase().replace(/[^a-z0-9_]+/g, "_");
}

export function visualModelToMermaid(model) {
  if (!model || !Array.isArray(model.lanes) || !model.lanes.length) {
    throw new TypeError("A visual model with at least one lane is required");
  }

  const lines = ["flowchart TD"];
  let finalNode = "";
  for (const [laneIndex, lane] of model.lanes.entries()) {
    const laneId = `lane_${laneIndex + 1}`;
    lines.push(`  subgraph ${laneId}["${diagramLabel(lane.title)}"]`);
    lines.push("    direction LR");
    for (const [nodeIndex, node] of lane.nodes.entries()) {
      const nodeId = `node_${diagramId(node.id)}`;
      const label = diagramLabel(`${node.label}: ${node.caption}`);
      lines.push(`    ${nodeId}["${label}"]`);
      if (nodeIndex > 0) {
        const previousNode = `node_${diagramId(lane.nodes[nodeIndex - 1].id)}`;
        lines.push(`    ${previousNode} --> ${nodeId}`);
      }
      finalNode = nodeId;
    }
    lines.push("  end");
  }

  if (model.decision?.options?.length) {
    const decisionId = "evidence_decision";
    lines.push(`  ${decisionId}{"${diagramLabel(model.decision.question)}"}`);
    if (finalNode) lines.push(`  ${finalNode} --> ${decisionId}`);
    for (const [index, option] of model.decision.options.entries()) {
      const optionId = `decision_option_${index + 1}`;
      lines.push(`  ${optionId}["${diagramLabel(`${option.label}: ${option.caption}`)}"]`);
      lines.push(`  ${decisionId} -->|"${index + 1}"| ${optionId}`);
    }
  }

  return lines.join("\n");
}

export function getVisualLearningModel(guideId, audience) {
  if (!["beginner", "engineer", "advanced"].includes(audience)) {
    return null;
  }

  if (guideId === "jdk-version-drift") {
    const model = JDK_VISUALS[audience];
    return {
      ...model,
      id: `${guideId}-${audience}`,
      kind: "Conceptual JDK learning model",
      statusFact: "",
      evidenceLabel: "KNOWN_FACT",
    };
  }

  const status = HTTP_STATUS_FACTS[guideId];
  if (!status) {
    return null;
  }

  const model = HTTP_VISUALS[audience];
  return {
    ...model,
    id: `${guideId}-${audience}`,
    title: `HTTP ${status.code}: ${status.title} — ${model.title}`,
    kind: "Conceptual HTTP request-path model",
    statusFact: status.meaning,
    evidenceLabel: "KNOWN_FACT",
  };
}
