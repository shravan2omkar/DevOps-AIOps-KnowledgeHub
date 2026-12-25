from __future__ import annotations

import json
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any, Callable

from scripts.privacy_security import sanitize_untrusted_text, scrub_sensitive_text, validate_safe_external_url

ROOT = Path(__file__).resolve().parents[1]
EXTERNAL_QA_REGISTRY = ROOT / "connectors" / "external-qa-sources.json"


class RejectRedirects(urllib.request.HTTPRedirectHandler):
    def redirect_request(
        self, request: Any, response: Any, code: int, message: str, headers: Any, new_url: str
    ) -> None:
        return None


def load_external_registry(path: Path = EXTERNAL_QA_REGISTRY) -> dict[str, Any]:
    return json.loads(path.read_text(encoding="utf-8"))


def default_fetcher(url: str, headers: dict[str, str], timeout_seconds: int, max_bytes: int) -> bytes:
    request = urllib.request.Request(url, headers=headers, method="GET")
    opener = urllib.request.build_opener(RejectRedirects())
    with opener.open(request, timeout=timeout_seconds) as response:
        status = getattr(response, "status", 200)
        if status != 200:
            raise RuntimeError(f"HTTP {status}")
        payload = response.read(max_bytes + 1)
        if len(payload) > max_bytes:
            raise RuntimeError("Response exceeded maximum byte limit.")
        return payload


def _extract_terms(query: str) -> list[str]:
    cleaned = scrub_sensitive_text(query, 300).lower()
    return [tok for tok in cleaned.replace("/", " ").replace("-", " ").split() if len(tok) > 1]


def select_reference_links(query: str, registry: dict[str, Any]) -> list[dict[str, Any]]:
    q_lower = scrub_sensitive_text(query, 300).lower()
    matches: list[dict[str, Any]] = []
    for ref in registry.get("official_reference_catalog", []):
        hits = sum(1 for kw in ref.get("keywords", []) if kw in q_lower)
        if hits > 0:
            matches.append(
                {
                    "id": ref["id"],
                    "name": ref["name"],
                    "category": ref["category"],
                    "url": ref["homepage"],
                    "api_available": bool(ref.get("api_available", False)),
                    "limitation_note": ref.get("limitation_note", ""),
                    "hits": hits,
                }
            )
    matches.sort(key=lambda item: item["hits"], reverse=True)
    return matches[:4]


def _select_adapters(query: str, registry: dict[str, Any]) -> list[dict[str, Any]]:
    q_lower = scrub_sensitive_text(query, 300).lower()
    adapters = [a for a in registry.get("allowed_query_adapters", []) if a.get("enabled")]
    official_matches = [
        a for a in adapters
        if a["authority"] == "official_documentation"
        and any(kw in q_lower for kw in a.get("keywords", []))
    ]
    if not official_matches:
        official_matches = [a for a in adapters if a["id"] == "microsoft-learn-search"]
    community = [a for a in adapters if a["authority"] == "community_supplementary"]
    return official_matches[:2] + community[:2]


def _parse_adapter_results(adapter: dict[str, Any], payload: bytes, limit: int = 3) -> list[dict[str, Any]]:
    data = json.loads(payload.decode("utf-8", errors="replace"))
    results: list[dict[str, Any]] = []
    kind = adapter["adapter"]
    if kind == "mdn_search":
        for doc in (data.get("documents") or [])[:limit]:
            mdn_url = str(doc.get("mdn_url") or "")
            if not mdn_url.startswith("/"):
                continue
            title, title_flags = sanitize_untrusted_text(doc.get("title") or "MDN Document", 180)
            summary, sum_flags = sanitize_untrusted_text(doc.get("summary") or "", 320)
            results.append(
                {
                    "source_id": adapter["id"],
                    "source_name": adapter["name"],
                    "authority": adapter["authority"],
                    "title": title,
                    "url": f"https://developer.mozilla.org{mdn_url}",
                    "excerpt": summary or "Official MDN reference entry.",
                    "security_flags": title_flags + sum_flags,
                    "community_score": None,
                    "is_answered": None,
                }
            )
    elif kind == "microsoft_learn_search":
        for item in (data.get("results") or [])[:limit]:
            raw_url = str(item.get("url") or "")
            if not raw_url.startswith("https://learn.microsoft.com/"):
                continue
            title, title_flags = sanitize_untrusted_text(item.get("title") or "Microsoft Learn Doc", 180)
            desc, desc_flags = sanitize_untrusted_text(item.get("description") or "", 320)
            results.append(
                {
                    "source_id": adapter["id"],
                    "source_name": adapter["name"],
                    "authority": adapter["authority"],
                    "title": title,
                    "url": raw_url,
                    "excerpt": desc or "Official Microsoft Learn reference.",
                    "security_flags": title_flags + desc_flags,
                    "community_score": None,
                    "is_answered": None,
                }
            )
    elif kind == "stackexchange_advanced":
        for item in (data.get("items") or [])[:limit]:
            link = str(item.get("link") or "")
            if not link.startswith("https://stackoverflow.com/"):
                continue
            title, title_flags = sanitize_untrusted_text(item.get("title") or "Stack Overflow Question", 180)
            tags = ", ".join(str(t) for t in (item.get("tags") or [])[:5])
            score = item.get("score")
            answered = bool(item.get("is_answered"))
            excerpt = f"Community Q&A metadata only (score={score}, answered={answered}, tags=[{tags}]). Corroborate with official docs."
            results.append(
                {
                    "source_id": adapter["id"],
                    "source_name": adapter["name"],
                    "authority": adapter["authority"],
                    "title": title,
                    "url": link,
                    "excerpt": excerpt,
                    "security_flags": title_flags,
                    "community_score": score,
                    "is_answered": answered,
                }
            )
    elif kind == "github_issues":
        for item in (data.get("items") or [])[:limit]:
            if item.get("pull_request"):
                continue
            link = str(item.get("html_url") or "")
            if not link.startswith("https://github.com/"):
                continue
            title, title_flags = sanitize_untrusted_text(item.get("title") or "GitHub Issue", 180)
            state = item.get("state") or "unknown"
            results.append(
                {
                    "source_id": adapter["id"],
                    "source_name": adapter["name"],
                    "authority": adapter["authority"],
                    "title": title,
                    "url": link,
                    "excerpt": f"Public issue tracker lead (state={state}). Treat as supplementary signal, not official guidance.",
                    "security_flags": title_flags,
                    "community_score": None,
                    "is_answered": None,
                }
            )
    return results


def detect_conflicts(results: list[dict[str, Any]]) -> list[str]:
    conflicts: list[str] = []
    official = [r for r in results if r["authority"] == "official_documentation"]
    community = [r for r in results if r["authority"] == "community_supplementary"]
    if any(r.get("is_answered") is False for r in community):
        conflicts.append("One or more retrieved community leads are unanswered or unconfirmed; do not rely on them as authoritative.")
    if any((r.get("community_score") or 0) < 0 for r in community):
        conflicts.append("A retrieved community thread has a negative vote score, signaling disputed or unreliable guidance.")
    if official and community:
        off_titles = " ".join(r["title"].lower() for r in official)
        com_titles = " ".join(r["title"].lower() for r in community)
        if ("deprecated" in off_titles and "deprecated" not in com_titles) or ("deprecated" in com_titles and "deprecated" not in off_titles):
            conflicts.append("Retrieved official and community sources diverge on deprecation status; verify against the latest official version docs.")
    # Check contradictory guidance markers in excerpts
    joined = " | ".join((r.get("excerpt") or "").lower() for r in results)
    if ("always disable" in joined or "turn off tls" in joined) and ("do not disable" in joined or "never disable" in joined or official):
        conflicts.append("Conflicting security/operational recommendations detected across retrieved sources; prefer official documentation.")
    if len(results) >= 2:
        has_version_mismatch = (
            any("v1" in r["title"].lower() or "1." in r["title"].lower() for r in results)
            and any("v2" in r["title"].lower() or "2." in r["title"].lower() for r in results)
        )
        if has_version_mismatch:
            conflicts.append("Retrieved sources span multiple major product versions; verify which version matches your environment.")
    return conflicts


class ExternalKnowledgeDiscoverer:
    def __init__(
        self,
        registry: dict[str, Any] | None = None,
        fetcher: Callable[[str, dict[str, str], int, int], bytes] = default_fetcher,
    ) -> None:
        self.registry = registry or load_external_registry()
        self.fetcher = fetcher
        self._last_fetch_by_host: dict[str, float] = {}

    def discover(self, question: str, limit_per_source: int = 3) -> dict[str, Any]:
        safe_query = scrub_sensitive_text(question, 220)
        terms = _extract_terms(safe_query)
        search_q = " ".join(terms[:8]) or safe_query
        adapters = _select_adapters(safe_query, self.registry)
        reference_links = select_reference_links(safe_query, self.registry)
        timeout_seconds = int(self.registry.get("timeout_seconds", 8))
        max_bytes = int(self.registry.get("max_response_bytes", 1048576))
        min_interval = int(self.registry.get("min_interval_seconds", 2))

        retrieved: list[dict[str, Any]] = []
        validation_logs: list[dict[str, str]] = []
        limitations: list[str] = []

        for ref in reference_links:
            if not ref["api_available"] and ref["limitation_note"]:
                limitations.append(f"{ref['name']}: {ref['limitation_note']}")

        allowed_hosts = {a["allowed_host"] for a in self.registry.get("allowed_query_adapters", []) if a.get("allowed_host")}
        for adapter in adapters:
            host = adapter["allowed_host"]
            last_ts = self._last_fetch_by_host.get(host, 0.0)
            now_mono = time.monotonic()
            if now_mono - last_ts < min_interval:
                limitations.append(f"{adapter['name']}: skipped due to local rate-limit cooldown.")
                validation_logs.append({"source_id": adapter["id"], "status": "rate_limited", "detail": "Local per-host cooldown active."})
                continue

            kind = adapter["adapter"]
            params: dict[str, str | int] = {}
            headers = {"User-Agent": "DevOps-AIOps-KnowledgeHub/0.2", "Accept": "application/json"}
            if kind == "mdn_search":
                params = {"q": search_q, "locale": "en-US"}
            elif kind == "microsoft_learn_search":
                params = {"search": search_q, "locale": "en-us", "$top": limit_per_source}
            elif kind == "stackexchange_advanced":
                params = {"order": "desc", "sort": "relevance", "q": search_q, "site": adapter.get("site", "stackoverflow"), "pagesize": limit_per_source}
            elif kind == "github_issues":
                params = {"q": f"is:issue {search_q}", "sort": "updated", "order": "desc", "per_page": limit_per_source}
                headers["Accept"] = "application/vnd.github+json"

            full_url = f"{adapter['endpoint']}?{urllib.parse.urlencode(params)}"
            try:
                safe_url = validate_safe_external_url(full_url, allowed_hosts=allowed_hosts)
                self._last_fetch_by_host[host] = time.monotonic()
                payload = self.fetcher(safe_url, headers, timeout_seconds, max_bytes)
                parsed = _parse_adapter_results(adapter, payload, limit=limit_per_source)
                retrieved.extend(parsed)
                validation_logs.append({"source_id": adapter["id"], "status": "ok", "detail": f"Retrieved {len(parsed)} sanitized metadata item(s)."})
            except (urllib.error.URLError, TimeoutError, OSError, ValueError, RuntimeError, json.JSONDecodeError) as exc:
                msg = scrub_sensitive_text(str(exc), 200)
                limitations.append(f"{adapter['name']} unavailable ({msg}).")
                validation_logs.append({"source_id": adapter["id"], "status": "failed", "detail": msg})

        retrieved.sort(key=lambda item: (0 if item["authority"] == "official_documentation" else 1))
        conflicts = detect_conflicts(retrieved)
        security_notes = list(dict.fromkeys(flag for item in retrieved for flag in item.get("security_flags", [])))

        return {
            "query": safe_query,
            "retrieved_items": retrieved,
            "official_reference_links": reference_links,
            "conflicts": conflicts,
            "limitations": list(dict.fromkeys(limitations)),
            "security_notes": security_notes,
            "validation_logs": validation_logs,
        }
