import { LEARNING_LEVELS } from "./knowledge-reader-core.mjs";

export const NAV_VIEWS = [
  { id: "home", label: "HOME", description: "Platform overview, role tracks, and guided entry points" },
  { id: "learn", label: "LEARN", description: "Interactive HTML topic reader, 7-stage journey, and JDK/HTTP pathways" },
  { id: "troubleshoot", label: "TROUBLESHOOT", description: "Evidence-led GOAT workflow and interactive scenario simulator" },
  { id: "visual-labs", label: "VISUAL LABS", description: "Animated engineering explanations with pause, replay, and step controls" },
  { id: "explorer", label: "KNOWLEDGE EXPLORER", description: "Search and filter all indexed engineering knowledge in HTML" },
  { id: "architecture", label: "ARCHITECTURE", description: "Clickable system components and platform knowledge architecture" },
  { id: "prevention", label: "PREVENTION", description: "Compliance controls, reliability guardrails, and closure checklists" },
];

export const LEARNING_STAGES = [
  { id: "understand", number: 1, label: "UNDERSTAND", summary: "Grasp core concepts, normal state, and evidence boundaries." },
  { id: "explore", number: 2, label: "EXPLORE", summary: "Inspect system components, runtime paths, and dependencies." },
  { id: "visualize", number: 3, label: "VISUALIZE", summary: "Watch animated request and runtime resolution flows." },
  { id: "practice", number: 4, label: "PRACTICE", summary: "Run a labeled educational simulation without touching production." },
  { id: "troubleshoot", number: 5, label: "TROUBLESHOOT", summary: "Follow GOAT: gather evidence, compare hypotheses, act safely." },
  { id: "validate", number: 6, label: "VALIDATE", summary: "Verify recovery across independent service and host signals." },
  { id: "prevent", number: 7, label: "PREVENT", summary: "Establish drift controls, monitoring, ownership, and closure." },
];

export function isValidView(view) {
  return NAV_VIEWS.some((item) => item.id === view);
}

export function getPortalHref({ view = "home", topic = "", level = "engineer", lab = "", sim = "" } = {}) {
  const safeView = isValidView(view) ? view : "home";
  const safeLevel = LEARNING_LEVELS.includes(level) ? level : "engineer";
  const params = new URLSearchParams();
  if (topic) {
    params.set("topic", topic);
    params.set("level", safeLevel);
    if (safeView !== "learn") params.set("view", safeView);
  } else {
    params.set("view", safeView);
    params.set("level", safeLevel);
  }
  if (lab) params.set("lab", lab);
  if (sim) params.set("sim", sim);
  return `?${params.toString()}`;
}

export function getJdkJourneyModel(level = "engineer") {
  const models = {
    beginner: {
      level: "beginner",
      badge: "KNOWN_FACT Fundamentals · Beginner / Fresher",
      title: "JDK Fundamentals: From Java Source to Version Drift",
      subtitle: "Build a mental model of Java, JVM, JRE, JDK, JAVA_HOME, PATH, symbolic links, and why an endpoint can show unexpected Java versions.",
      sourcePath: "01-fundamentals/linux/jdk-lifecycle-management.md",
      relatedPaths: [
        "02-troubleshooting/linux/jdk-version-drift.md",
        "06-runbooks/jdk-standardization-runbook.md",
      ],
      cards: [
        {
          id: "java",
          term: "What is Java?",
          analogy: "Think of Java as a universal recipe language: you write instructions once, compile them into portable steps (bytecode), and any compatible kitchen (JVM) can run them.",
          explanation: "Java is an application platform where source code (.java) is compiled into platform-independent bytecode (.class). Services, web apps, and batch tools run on top of it.",
          command: "java -version",
          expectedObservation: "Prints the vendor, feature version, and patch level of the binary invoked in the current shell — not necessarily every running service on the host.",
        },
        {
          id: "jvm",
          term: "What is JVM?",
          analogy: "The Java Virtual Machine is the engine inside the car — it actually reads the compiled bytecode and runs it on your OS and CPU.",
          explanation: "The JVM (Java Virtual Machine) loads class files, manages heap memory and garbage collection, and executes bytecode safely on Linux or Windows.",
          command: "ps -eo pid,comm | grep java",
          expectedObservation: "Shows running Java processes (illustrative Linux check). Each process may point to a different JVM binary on disk.",
        },
        {
          id: "jre",
          term: "What is JRE?",
          analogy: "A JRE is the passenger car ready to drive (JVM + standard libraries), without the mechanic's toolkit.",
          explanation: "Historically, the Java Runtime Environment provided just the JVM and core runtime libraries to run Java apps. In many modern JDK distributions (Java 11+), a separate JRE package is no longer shipped; check vendor documentation.",
          command: "ls -la /usr/lib/jvm",
          expectedObservation: "Lists installed JVM directories if that layout is used on the Linux distribution. Missing paths can be normal on custom layouts.",
        },
        {
          id: "jdk",
          term: "What is JDK?",
          analogy: "The Java Development Kit is both the car and the full mechanic workshop: it includes the compiler (javac), diagnostics, and the JVM runtime.",
          explanation: "A JDK contains development tools (such as javac) plus the JVM and runtime libraries. Enterprise servers often standardize on an approved JDK distribution and patch level.",
          command: "javac -version",
          expectedObservation: "Reports the Java compiler version if development tools are in PATH; some production hosts only expose the runtime launcher or specific paths.",
        },
        {
          id: "java-home",
          term: "What is JAVA_HOME?",
          analogy: "JAVA_HOME is a sticky note on the fridge telling launchers where the preferred Java folder lives.",
          explanation: "JAVA_HOME is an environment variable convention that build tools and service wrappers often read to locate a JDK installation directory. Not every service honors it.",
          command: "printenv JAVA_HOME",
          expectedObservation: "Shows the current shell's JAVA_HOME value if set (or empty). A systemd unit or container may override JAVA_HOME independently.",
        },
        {
          id: "path",
          term: "What is PATH?",
          analogy: "PATH is the ordered checklist of folders your terminal searches left-to-right when you type 'java'.",
          explanation: "PATH is an ordered list of directories searched by an interactive shell. Whichever directory contains a 'java' executable first wins for that shell session.",
          command: "command -v java",
          expectedObservation: "Prints the exact path the current shell resolves for 'java', such as /usr/bin/java, or exits non-zero if none is in PATH.",
        },
        {
          id: "symlink",
          term: "What is a Symbolic Link?",
          analogy: "A symlink is a street signpost that forwards /usr/bin/java to the real JDK folder stored elsewhere.",
          explanation: "A symbolic link is a filesystem pointer (e.g. /usr/bin/java -> /etc/alternatives/java -> /usr/lib/jvm/jdk-21/bin/java). Preserving required symlinks avoids breaking applications when older JDKs are removed.",
          command: "readlink -f \"$(command -v java)\"",
          expectedObservation: "Resolves the chain of symlinks to the canonical binary on disk (when readlink -f is supported by the host).",
        },
        {
          id: "drift",
          term: "What is JDK Version Drift?",
          analogy: "Version drift is when different servers (or different apps on the same server) silently end up using mismatched toolkits instead of the approved standard.",
          explanation: "JDK version drift happens when installed packages, symlinks, environment variables, or running services diverge from the approved target JDK policy. A mismatch is a symptom to investigate — not automatic proof of an outage.",
          command: "ls -l /usr/bin/java",
          expectedObservation: "Shows the symlink target if present. Compare shell resolution, service process executable, package inventory, and policy exceptions together.",
        },
      ],
    },
    engineer: {
      level: "engineer",
      badge: "KNOWN_FACT Diagnostics · Engineer",
      title: "Engineer Path: Runtime Resolution, Conflicting Evidence, and Safe Validation",
      subtitle: "Separate interactive shell observations from running service executables, evaluate competing hypotheses, and validate recovery across independent layers.",
      sourcePath: "02-troubleshooting/linux/jdk-version-drift.md",
      relatedPaths: [
        "01-fundamentals/linux/jdk-lifecycle-management.md",
        "06-runbooks/jdk-standardization-runbook.md",
        "05-patterns/configuration/jdk-version-drift.md",
      ],
      cards: [
        {
          id: "shell-vs-service",
          term: "1. Separate Shell vs Service Resolution",
          analogy: "Diagnostic boundary: what your SSH session runs is not proof of what systemd or a container runs.",
          explanation: "Always collect two independent paths: (a) interactive shell PATH + readlink resolution, and (b) the affected service configuration plus /proc/<PID>/exe (via approved tooling).",
          command: "command -v java && readlink -f \"$(command -v java)\" && java -version",
          expectedObservation: "Illustrative check: compare resolved binary path, vendor, feature version, and patch level against the approved policy version.",
        },
        {
          id: "conflicting-evidence",
          term: "2. Handle Conflicting Runtime Evidence",
          analogy: "When package inventory says JDK 21 is installed, but the process runs JDK 17, keep both facts — do not guess.",
          explanation: "Common conflicts include: a service unit setting JAVA_HOME explicitly, a stale /etc/alternatives symlink, a container-bundled JRE, or stale endpoint inventory.",
          command: "readlink -f \"/proc/<AUTHORIZED_PID>/exe\"",
          expectedObservation: "Reveals the canonical binary executed by the running service process without dumping credentials from full environment listings.",
        },
        {
          id: "hypothesis-eval",
          term: "3. Hypothesis Evaluation Matrix",
          analogy: "Every candidate explanation requires supporting evidence, weakening evidence, and a safe next check.",
          explanation: "Test competing hypotheses: (1) Shell/service divergence, (2) Unapproved package state, (3) Intentional private/bundled runtime, (4) Incomplete Ansible target coverage, (5) Stale inventory snapshot.",
          command: "ls -la /usr/lib/jvm",
          expectedObservation: "Confirms which JDK directories exist on disk; compare with package manager inventory and approved exception register.",
        },
        {
          id: "safe-remediation",
          term: "4. Safe Remediation & Layered Validation",
          analogy: "Never delete an old JDK solely because a scanner flags it; verify service compatibility and rollback first.",
          explanation: "Before changing packages or symlinks: confirm allowlist scope, application owner approval, previous symlink/package backup, stop conditions, and multi-layer validation (host, app health, Ansible counts, baseline metrics).",
          command: "# Gate: Confirm Host + Symlink + App Process + Health + Control",
          expectedObservation: "Classify endpoint only as COMPLIANT, APPROVED_EXCEPTION, NONCOMPLIANT, or UNKNOWN. Never count UNKNOWN as compliant.",
        },
      ],
    },
    advanced: {
      level: "advanced",
      badge: "RECONSTRUCTED + KNOWN_FACT Governance · Advanced / SRE",
      title: "Advanced / SRE: Enterprise JDK Lifecycle, Ansible Standardization, and Prevention",
      subtitle: "Govern JDK compliance across thousands of Linux endpoints with phased Ansible rollouts, canary gates, rollback criteria, and drift controls.",
      sourcePath: "07-automation/ansible-jdk-lifecycle-management.md",
      relatedPaths: [
        "06-runbooks/jdk-standardization-runbook.md",
        "08-prevention/jdk-compliance-control.md",
        "09-leadership/jdk-standardization-lessons.md",
        "incidents/INC-2026-001-Enterprise-JDK-Lifecycle-Transformation.md",
      ],
      cards: [
        {
          id: "estate-scale",
          term: "1. Fleet-Scale Lifecycle & Evidence Provenance",
          analogy: "At 6000+ Linux endpoints, 'one host looks fine' is meaningless without per-endpoint reconciliation.",
          explanation: "Repository records document a reconstructed enterprise scenario (6000+ Linux endpoints, Ansible automation, unsupported JDK removal, symlink preservation). Original execution logs and savings math remain UNKNOWN and must not be fabricated.",
          command: "# Terminal state per host: COMPLIANT | APPROVED_EXCEPTION | FAILED | UNREACHABLE | SKIPPED | UNKNOWN",
          expectedObservation: "Reconcile every targeted host against the approved allowlist; unreachable or skipped hosts must remain explicit gaps.",
        },
        {
          id: "ansible-control",
          term: "2. Idempotent Ansible Standardization",
          analogy: "Automation must be derived from a proven runbook — never jump straight to unguarded fleet mutation.",
          explanation: "Standardized Ansible lifecycle stages: Inventory & Policy Check -> Dry-Run -> Package State Alignment -> Scoped Unsupported Removal -> Symlink Preservation -> Independent Installation & App Validation -> Audit Record.",
          command: "# Preconditions: Allowlist + Policy Version + Owner Approval + Rollback State + Canary Gate",
          expectedObservation: "Audit output tracks changed, unchanged, failed, skipped, and unreachable counts alongside before/after package and symlink states.",
        },
        {
          id: "rollout-rollback",
          term: "3. Canary Rollout & Rollback Decisions",
          analogy: "A canary gate is a recommended risk control: halt expansion on the first unexpected runtime impact.",
          explanation: "Stop immediately if application requirements are UNKNOWN, target hosts fall outside the allowlist, symlinks fail verification, or canary health checks degrade. Rollback restores prior packages, symlinks, and service config.",
          command: "# Stop trigger: Canary failure | Symlink mismatch | Unowned dependency | Missing rollback",
          expectedObservation: "Rollback must re-verify service startup and application owner smoke checks, not just package downgrade exit codes.",
        },
        {
          id: "drift-prevention",
          term: "4. Continuous Drift Prevention & Compliance",
          analogy: "One-time cleanup decays quickly; prevention requires continuous detection, time-bounded exceptions, and clear ownership.",
          explanation: "Combine central JDK policy, scheduled read-only drift detection, time-bounded exception expiry alerts, and control effectiveness reviews across Platform, Linux, App, and Security owners.",
          command: "# Prevention metrics: Known State % · Compliant % · Exception Expiry · Recurrent Drift Count",
          expectedObservation: "Compliance dashboards must never count UNKNOWN endpoints as compliant.",
        },
      ],
    },
  };

  return models[level] ?? models.engineer;
}

export function getPreventionModel(level = "engineer") {
  const depthNotes = {
    beginner: "Prevention turns a confirmed fix into a clear rule or check so the same failure does not surprise the team twice.",
    engineer: "Connect confirmed root causes to automated detection alerts, pre-deployment checks, runbook validation gates, and explicit owners.",
    advanced: "Measure control effectiveness, track time-bounded exceptions, enforce rollout/rollback gates, and prevent UNKNOWN state from masking risk.",
  };

  return {
    level,
    summary: depthNotes[level] ?? depthNotes.engineer,
    controls: [
      {
        id: "jdk-drift-control",
        title: "JDK Compliance & Drift Control",
        domain: "Java / Linux",
        status: "Design documented; operational effectiveness unverified",
        sourcePath: "08-prevention/jdk-compliance-control.md",
        points: [
          "Maintain a single versioned JDK policy and time-bounded exception register.",
          "Separate package inventory, symlink target verification, and service process checks.",
          "Never count UNKNOWN, unreachable, or skipped endpoints as compliant.",
          "Use canary cohorts, stop conditions, and pre-captured rollback state before fleet changes.",
        ],
      },
      {
        id: "http-500-502-503-control",
        title: "HTTP Edge, Upstream & Capacity Resilience",
        domain: "HTTP / Middleware",
        status: "KNOWN_FACT preventive patterns; environment tuning required",
        sourcePath: "issues/HTTP-502-Bad-Gateway.md",
        points: [
          "Propagate request/correlation IDs across edge, gateway, application, and dependencies.",
          "Validate upstream port/route alignment and readiness probes before shifting traffic.",
          "Enforce bounded timeouts, circuit behavior, and Retry-After handling on 503 overload.",
          "Alert on critical user-journey error rates and saturation, not isolated pod status alone.",
        ],
      },
      {
        id: "goat-closure-control",
        title: "GOAT Incident Closure & Safety Gate",
        domain: "SRE / Operations",
        status: "Standardized repository checklist",
        sourcePath: "docs/standards/INCIDENT_CLOSURE_CHECKLIST.md",
        points: [
          "Keep facts, assumptions, hypotheses, and confirmed findings strictly separated.",
          "Require independent multi-signal recovery validation before closing an incident.",
          "Capture human-error system improvements without blame.",
          "Require explicit human approval before any production remediation or automation.",
        ],
      },
    ],
  };
}
