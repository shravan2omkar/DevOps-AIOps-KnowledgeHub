const CONSENT_STORAGE_KEY = "knowledgehub_analytics_consent";
const SESSION_STORAGE_KEY = "knowledgehub_anon_session_id";

export function scrubClientText(value, maxLen = 240) {
  return String(value ?? "")
    .replace(/-----BEGIN [^-]+-----.*?-----END [^-]+-----/gs, "[REDACTED_KEY]")
    .replace(/\bAKIA[0-9A-Z]{16}\b/g, "[REDACTED_AWS_KEY]")
    .replace(/\bgh[pousr]_[A-Za-z0-9]{20,255}\b/g, "[REDACTED_GITHUB_TOKEN]")
    .replace(/\b(password|passwd|pwd|api[_-]?key|secret|token)\s*[:=]\s*\S+/gi, "$1=[REDACTED]")
    .replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, "[REDACTED_EMAIL]")
    .replace(/\b(?:10\.\d{1,3}|172\.(?:1[6-9]|2\d|3[01])|192\.168)\.\d{1,3}\.\d{1,3}\b/g, "[REDACTED_INTERNAL_IP]")
    .slice(0, maxLen)
    .trim();
}

export function getAnonymousSessionId() {
  try {
    let existing = window.sessionStorage?.getItem(SESSION_STORAGE_KEY);
    if (!existing) {
      existing = typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? `sess-${crypto.randomUUID()}`
        : `sess-${Math.random().toString(36).slice(2, 12)}`;
      window.sessionStorage?.setItem(SESSION_STORAGE_KEY, existing);
    }
    return existing;
  } catch {
    return "sess-ephemeral";
  }
}

export function getConsentState() {
  try {
    const raw = window.localStorage?.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return { decided: false, consentGranted: false, optInName: "" };
    const parsed = JSON.parse(raw);
    return {
      decided: Boolean(parsed.decided),
      consentGranted: Boolean(parsed.consentGranted),
      optInName: parsed.consentGranted ? scrubClientText(parsed.optInName || "", 80) : "",
    };
  } catch {
    return { decided: false, consentGranted: false, optInName: "" };
  }
}

export function setConsentState({ consentGranted, optInName = "" }) {
  const next = {
    decided: true,
    consentGranted: Boolean(consentGranted),
    optInName: consentGranted ? scrubClientText(optInName, 80) : "",
  };
  try {
    window.localStorage?.setItem(CONSENT_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage failures
  }
  return next;
}

export function createAnalyticsClient({ getBackendAvailable, getLevel, getView } = {}) {
  const sessionId = getAnonymousSessionId();

  const track = async (eventType, payload = {}) => {
    const backendUp = typeof getBackendAvailable === "function" ? getBackendAvailable() : false;
    if (!backendUp) return { sent: false, reason: "static-mode" };
    const consent = getConsentState();
    const body = {
      session_id: sessionId,
      event_type: eventType,
      learning_level: typeof getLevel === "function" ? getLevel() : "engineer",
      page_view: typeof getView === "function" ? getView() : "",
      consent_granted: consent.consentGranted,
      opt_in_name: consent.consentGranted ? consent.optInName : null,
      payload,
    };
    try {
      const response = await fetch("../api/analytics/event", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      return { sent: response.ok };
    } catch {
      return { sent: false, reason: "network-error" };
    }
  };

  const renderConsentBanner = (container) => {
    if (!container) return;
    const render = () => {
      const state = getConsentState();
      container.replaceChildren();

      const bar = document.createElement("div");
      bar.className = "privacy-consent-bar";

      const info = document.createElement("div");
      info.className = "privacy-consent-info";
      const title = document.createElement("strong");
      title.textContent = state.consentGranted && state.optInName
        ? `Privacy mode: Anonymous session (${sessionId.slice(0, 13)}…) + voluntary display name "${state.optInName}"`
        : `Privacy mode: Anonymous session (${sessionId.slice(0, 13)}…) — no names, IPs, or personal identifiers collected`;
      const desc = document.createElement("p");
      desc.textContent = "Usage metrics (page views, sanitized search topics, learning level, and missing-answer gaps) help improve KnowledgeHub coverage. Sensitive strings are redacted automatically. Optional name identification is strictly opt-in.";
      info.append(title, desc);

      const controls = document.createElement("div");
      controls.className = "privacy-consent-controls";

      const nameInput = document.createElement("input");
      nameInput.type = "text";
      nameInput.id = "analytics-optin-name";
      nameInput.placeholder = "Optional display name (opt-in only)";
      nameInput.maxLength = 60;
      nameInput.value = state.optInName;
      nameInput.setAttribute("aria-label", "Optional display name for usage feedback attribution");

      const optInBtn = document.createElement("button");
      optInBtn.type = "button";
      optInBtn.id = "analytics-optin-btn";
      optInBtn.className = "secondary-button";
      optInBtn.textContent = "Save optional opt-in";
      optInBtn.addEventListener("click", () => {
        const cleanName = scrubClientText(nameInput.value, 60);
        setConsentState({ consentGranted: Boolean(cleanName), optInName: cleanName });
        render();
      });

      const declineBtn = document.createElement("button");
      declineBtn.type = "button";
      declineBtn.id = "analytics-decline-btn";
      declineBtn.className = "secondary-button";
      declineBtn.textContent = state.decided && !state.consentGranted ? "Anonymous Only (Active)" : "Decline / Stay Anonymous";
      declineBtn.addEventListener("click", () => {
        setConsentState({ consentGranted: false, optInName: "" });
        render();
      });

      controls.append(nameInput, optInBtn, declineBtn);
      bar.append(info, controls);
      container.append(bar);
    };

    render();
  };

  return { sessionId, track, renderConsentBanner };
}
