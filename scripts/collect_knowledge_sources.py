from __future__ import annotations

import argparse
import email.utils
import hashlib
import json
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Callable

ROOT = Path(__file__).resolve().parents[1]
REGISTRY = ROOT / "connectors" / "knowledge-sources.json"
DEFAULT_TIMEOUT_SECONDS = 15
DEFAULT_MAX_RESPONSE_BYTES = 2 * 1024 * 1024
DEFAULT_MAX_RESULTS = 20
DEFAULT_MIN_INTERVAL_SECONDS = 6


class CollectionError(RuntimeError):
    pass


class RateLimitError(CollectionError):
    def __init__(self, message: str, retry_after_seconds: int | None):
        super().__init__(message)
        self.retry_after_seconds = retry_after_seconds


class RejectRedirects(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, request: Any, response: Any, code: int, message: str,
                         headers: Any, new_url: str) -> None:
        return None


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


def iso_utc(value: datetime) -> str:
    return value.astimezone(timezone.utc).isoformat()


def default_state_path() -> Path:
    cache_root = (
        os.environ.get("LOCALAPPDATA")
        or os.environ.get("XDG_CACHE_HOME")
        or str(Path.home() / ".cache")
    )
    return Path(cache_root) / "devops-aiops-knowledgehub" / "source-collector-state.json"


def load_registry(path: Path = REGISTRY) -> dict[str, Any]:
    try:
        registry = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise CollectionError(f"Cannot read source registry {path}: {exc}") from exc

    if not isinstance(registry, dict):
        raise CollectionError("Source registry root must be a JSON object.")
    sources = registry.get("sources")
    if not isinstance(sources, list):
        raise CollectionError("Source registry must contain a sources list.")
    if any(not isinstance(source, dict) for source in sources):
        raise CollectionError("Every source registry entry must be an object.")

    for key, default, minimum, maximum in (
        ("timeout_seconds", DEFAULT_TIMEOUT_SECONDS, 1, 60),
        ("max_response_bytes", DEFAULT_MAX_RESPONSE_BYTES, 1024, 10 * 1024 * 1024),
        ("max_results_per_source", DEFAULT_MAX_RESULTS, 1, DEFAULT_MAX_RESULTS),
        ("min_request_interval_seconds", DEFAULT_MIN_INTERVAL_SECONDS, 0, 3600),
    ):
        value = registry.get(key, default)
        if type(value) is not int or value < minimum or value > maximum:
            raise CollectionError(f"Registry setting '{key}' must be an integer from {minimum} to {maximum}.")

    identifiers = [source.get("id") for source in sources]
    if any(not isinstance(identifier, str) or not identifier for identifier in identifiers):
        raise CollectionError("Source registry IDs must be non-empty strings.")
    if len(set(identifiers)) != len(identifiers):
        raise CollectionError("Source registry IDs must be present and unique.")
    for source in sources:
        if not isinstance(source.get("enabled"), bool):
            raise CollectionError(f"{source['id']}: enabled must be true or false.")
        if source.get("enabled"):
            required = {
                "publisher",
                "source_group",
                "source_type",
                "adapter",
                "endpoint",
                "allowed_host",
                "reference",
                "access_reviewed_at",
            }
            missing = sorted(required - source.keys())
            if missing:
                raise CollectionError(f"{source['id']}: missing enabled-source fields: {', '.join(missing)}")
            if source["adapter"] not in {"rss", "statuspage_v2", "stackexchange", "github_search"}:
                raise CollectionError(f"{source['id']}: unsupported enabled adapter '{source['adapter']}'.")
            for key in ("publisher", "source_group", "source_type", "reference", "access_reviewed_at"):
                if not isinstance(source[key], str) or not source[key]:
                    raise CollectionError(f"{source['id']}: {key} must be a non-empty string.")
            validate_endpoint(source)
            adapter_fields = {
                "rss": (),
                "statuspage_v2": (),
                "stackexchange": ("site", "tags"),
                "github_search": ("query",),
            }
            for key in adapter_fields[source["adapter"]]:
                if not isinstance(source.get(key), str) or not source[key]:
                    raise CollectionError(f"{source['id']}: {key} must be a non-empty string.")
            interval = source.get("min_interval_seconds", 0)
            if type(interval) is not int or interval < 0 or interval > 3600:
                raise CollectionError(f"{source['id']}: min_interval_seconds must be between 0 and 3600.")
    if not isinstance(registry.get("user_agent", "DevOps-AIOps-KnowledgeHub/0.1"), str):
        raise CollectionError("Registry setting 'user_agent' must be a string.")
    return registry


def validate_endpoint(source: dict[str, Any]) -> str:
    endpoint = source.get("endpoint")
    allowed_host = source.get("allowed_host")
    try:
        parsed = urllib.parse.urlsplit(endpoint or "")
        port = parsed.port
    except (TypeError, ValueError) as exc:
        raise CollectionError(f"{source.get('id', 'unknown')}: endpoint is invalid.") from exc
    if (
        parsed.scheme != "https"
        or parsed.hostname != allowed_host
        or parsed.username
        or parsed.password
        or port is not None
    ):
        raise CollectionError(f"{source.get('id', 'unknown')}: endpoint is outside its HTTPS host allowlist.")
    return endpoint


def build_request(source: dict[str, Any], limit: int, user_agent: str) -> tuple[str, dict[str, str]]:
    endpoint = validate_endpoint(source)
    adapter = source.get("adapter")
    params: dict[str, str | int] = {}
    headers = {
        "User-Agent": user_agent,
        "Accept-Encoding": "identity",
    }

    if adapter == "stackexchange":
        params = {
            "site": source["site"],
            "tagged": source["tags"],
            "sort": "activity",
            "order": "desc",
            "pagesize": limit,
        }
        headers["Accept"] = "application/json"
    elif adapter == "github_search":
        params = {
            "q": source["query"],
            "sort": "updated",
            "order": "desc",
            "per_page": limit,
        }
        headers["Accept"] = "application/vnd.github+json"
        headers["X-GitHub-Api-Version"] = "2022-11-28"
    elif adapter == "statuspage_v2":
        headers["Accept"] = "application/json"
    elif adapter == "rss":
        headers["Accept"] = "application/rss+xml, application/atom+xml, application/xml"
    else:
        raise CollectionError(f"{source.get('id', 'unknown')}: unsupported or disabled adapter '{adapter}'.")

    if params:
        endpoint = f"{endpoint}?{urllib.parse.urlencode(params)}"
    return endpoint, headers


def fetch_bytes(
    url: str,
    headers: dict[str, str],
    timeout_seconds: int,
    max_response_bytes: int,
) -> bytes:
    request = urllib.request.Request(url, headers=headers, method="GET")
    opener = urllib.request.build_opener(RejectRedirects())
    try:
        with opener.open(request, timeout=timeout_seconds) as response:
            status = getattr(response, "status", 200)
            if status != 200:
                raise CollectionError(f"Source returned HTTP {status}.")
            payload = response.read(max_response_bytes + 1)
    except urllib.error.HTTPError as exc:
        if exc.code in {403, 429}:
            headers = exc.headers or {}
            retry_after = headers.get("Retry-After")
            delay: int | None = None
            if retry_after:
                try:
                    delay = max(0, int(retry_after))
                except ValueError:
                    try:
                        retry_time = email.utils.parsedate_to_datetime(retry_after)
                        if retry_time.tzinfo is None:
                            retry_time = retry_time.replace(tzinfo=timezone.utc)
                        delay = max(0, int((retry_time - utc_now()).total_seconds()) + 1)
                    except (TypeError, ValueError, OverflowError):
                        delay = None
            if delay is None and headers.get("X-RateLimit-Reset"):
                try:
                    reset_time = datetime.fromtimestamp(
                        float(headers["X-RateLimit-Reset"]),
                        tz=timezone.utc,
                    )
                    delay = max(0, int((reset_time - utc_now()).total_seconds()) + 1)
                except (TypeError, ValueError, OverflowError):
                    delay = None
            if exc.code == 429 or delay is not None:
                retry_text = f"; retry after at least {delay} seconds" if delay is not None else ""
                raise RateLimitError(
                    f"Source rate-limited the request (HTTP {exc.code}{retry_text}).",
                    delay,
                ) from exc
        if 300 <= exc.code < 400:
            raise CollectionError(f"Source redirected the request (HTTP {exc.code}); redirects are disabled.") from exc
        raise CollectionError(f"Source returned HTTP {exc.code}.") from exc
    except (urllib.error.URLError, TimeoutError, OSError) as exc:
        raise CollectionError(f"Source request failed: {exc}") from exc

    if len(payload) > max_response_bytes:
        raise CollectionError(f"Source response exceeded the {max_response_bytes}-byte limit.")
    return payload


def normalize_timestamp(value: Any) -> str | None:
    if value is None or value == "":
        return None
    try:
        if isinstance(value, (int, float)):
            parsed = datetime.fromtimestamp(value, tz=timezone.utc)
        else:
            text = str(value).strip()
            try:
                parsed = datetime.fromisoformat(text.replace("Z", "+00:00"))
            except ValueError:
                parsed = email.utils.parsedate_to_datetime(text)
            if parsed.tzinfo is None:
                parsed = parsed.replace(tzinfo=timezone.utc)
        return iso_utc(parsed)
    except (OverflowError, TypeError, ValueError):
        return None


def local_name(tag: str) -> str:
    return tag.rsplit("}", 1)[-1]


def element_text(element: ET.Element, name: str) -> str | None:
    for child in element:
        if local_name(child.tag) == name:
            return (child.text or "").strip() or None
    return None


def record(
    source: dict[str, Any],
    title: str,
    url: str,
    collected_at: str,
    published_at: Any = None,
    updated_at: Any = None,
    attributes: dict[str, Any] | None = None,
) -> dict[str, Any] | None:
    if len(url) > 2048:
        return None
    try:
        parsed_url = urllib.parse.urlsplit(url)
        hostname = parsed_url.hostname
    except (TypeError, ValueError):
        return None
    if (
        parsed_url.scheme != "https"
        or not hostname
        or parsed_url.username
        or parsed_url.password
    ):
        return None

    stable_id = hashlib.sha256(f"{source['id']}:{url}".encode("utf-8")).hexdigest()
    result: dict[str, Any] = {
        "record_id": stable_id,
        "source_id": source["id"],
        "publisher": source["publisher"],
        "source_group": source["source_group"],
        "source_type": source["source_type"],
        "retrieval_method": source["adapter"],
        "source_reference": source["reference"],
        "source_access_reviewed_at": source["access_reviewed_at"],
        "title": title.strip()[:500],
        "source_url": url,
        "published_at": normalize_timestamp(published_at),
        "updated_at": normalize_timestamp(updated_at),
        "collected_at": collected_at,
        "triage_status": "UNREVIEWED",
        "metadata_only": True,
    }
    if attributes:
        result.update(attributes)
    return result


def parse_rss(
    source: dict[str, Any], payload: bytes, limit: int, collected_at: str
) -> list[dict[str, Any]]:
    if b"<!DOCTYPE" in payload.upper() or b"<!ENTITY" in payload.upper():
        raise CollectionError("RSS/Atom documents with DTD or entity declarations are not accepted.")
    try:
        root = ET.fromstring(payload)
    except ET.ParseError as exc:
        raise CollectionError(f"Invalid RSS/Atom XML: {exc}") from exc

    records: list[dict[str, Any]] = []
    for entry in root.iter():
        if local_name(entry.tag) not in {"item", "entry"}:
            continue
        title = element_text(entry, "title")
        link = element_text(entry, "link")
        if not link:
            for child in entry:
                if local_name(child.tag) == "link":
                    link = child.attrib.get("href")
                    if link:
                        break
        if not title or not link:
            continue

        url = urllib.parse.urljoin(source["endpoint"], link)
        published = (
            element_text(entry, "pubDate")
            or element_text(entry, "published")
            or element_text(entry, "date")
        )
        updated = element_text(entry, "updated")
        item = record(source, title, url, collected_at, published, updated)
        if item:
            records.append(item)
        if len(records) >= limit:
            break
    return records


def parse_statuspage(
    source: dict[str, Any], payload: bytes, limit: int, collected_at: str
) -> list[dict[str, Any]]:
    try:
        data = json.loads(payload)
    except (UnicodeDecodeError, json.JSONDecodeError) as exc:
        raise CollectionError(f"Invalid Statuspage JSON: {exc}") from exc
    if not isinstance(data, dict):
        raise CollectionError("Statuspage response root must be a JSON object.")

    page = data.get("page") or {}
    fallback_url = page.get("url") or source["endpoint"]
    records: list[dict[str, Any]] = []
    incidents = data.get("incidents") or []
    components = data.get("components") or []
    if not isinstance(incidents, list) or not isinstance(components, list):
        raise CollectionError("Statuspage incidents and components must be lists.")
    for incident in incidents:
        if not isinstance(incident, dict):
            raise CollectionError("Statuspage incident entries must be objects.")
        title = incident.get("name")
        if not title:
            continue
        item = record(
            source,
            title,
            incident.get("shortlink") or fallback_url,
            collected_at,
            incident.get("created_at"),
            incident.get("updated_at"),
            {
                "status": incident.get("status"),
                "impact": incident.get("impact"),
            },
        )
        if item:
            records.append(item)
        if len(records) >= limit:
            break

    if records:
        return records

    for component in components:
        if not isinstance(component, dict):
            raise CollectionError("Statuspage component entries must be objects.")
        status = component.get("status")
        if not status or status == "operational":
            continue
        item = record(
            source,
            component.get("name") or "Unnamed service component",
            fallback_url,
            collected_at,
            component.get("created_at"),
            component.get("updated_at"),
            {"status": status},
        )
        if item:
            records.append(item)
        if len(records) >= limit:
            break
    return records


def parse_stackexchange(
    source: dict[str, Any], payload: bytes, limit: int, collected_at: str
) -> list[dict[str, Any]]:
    try:
        data = json.loads(payload)
    except (UnicodeDecodeError, json.JSONDecodeError) as exc:
        raise CollectionError(f"Invalid Stack Exchange API JSON: {exc}") from exc
    if not isinstance(data, dict) or not isinstance(data.get("items", []), list):
        raise CollectionError("Stack Exchange response must contain an items list.")
    if data.get("backoff"):
        raise CollectionError(f"Stack Exchange API requested a {data['backoff']}-second backoff.")

    records: list[dict[str, Any]] = []
    for item in data.get("items") or []:
        if not isinstance(item, dict):
            raise CollectionError("Stack Exchange item entries must be objects.")
        title = item.get("title")
        url = item.get("link")
        if not title or not url:
            continue
        output = record(
            source,
            title,
            url,
            collected_at,
            item.get("creation_date"),
            item.get("last_activity_date"),
            {
                "tags": item.get("tags", []),
                "score": item.get("score"),
                "is_answered": item.get("is_answered"),
            },
        )
        if output:
            records.append(output)
        if len(records) >= limit:
            break
    return records


def parse_github_search(
    source: dict[str, Any], payload: bytes, limit: int, collected_at: str
) -> tuple[list[dict[str, Any]], list[str]]:
    try:
        data = json.loads(payload)
    except (UnicodeDecodeError, json.JSONDecodeError) as exc:
        raise CollectionError(f"Invalid GitHub Search API JSON: {exc}") from exc
    if not isinstance(data, dict) or not isinstance(data.get("items", []), list):
        raise CollectionError("GitHub Search response must contain an items list.")

    records: list[dict[str, Any]] = []
    for item in data.get("items") or []:
        if not isinstance(item, dict):
            raise CollectionError("GitHub Search item entries must be objects.")
        if item.get("pull_request"):
            continue
        title = item.get("title")
        url = item.get("html_url")
        if not title or not url:
            continue
        repository_url = item.get("repository_url", "")
        repository = repository_url.rstrip("/").rsplit("/", 1)[-1] or None
        labels = item.get("labels") or []
        if not isinstance(labels, list):
            raise CollectionError("GitHub issue labels must be a list.")
        output = record(
            source,
            title,
            url,
            collected_at,
            item.get("created_at"),
            item.get("updated_at"),
            {
                "repository": repository,
                "state": item.get("state"),
                "labels": [label.get("name") for label in labels if isinstance(label, dict) and label.get("name")],
            },
        )
        if output:
            records.append(output)
        if len(records) >= limit:
            break

    warnings = []
    if data.get("incomplete_results"):
        warnings.append("GitHub Search API marked these results as potentially incomplete.")
    return records, warnings


def parse_response(
    source: dict[str, Any], payload: bytes, limit: int, collected_at: str
) -> tuple[list[dict[str, Any]], list[str]]:
    adapter = source["adapter"]
    if adapter == "rss":
        return parse_rss(source, payload, limit, collected_at), []
    if adapter == "statuspage_v2":
        return parse_statuspage(source, payload, limit, collected_at), []
    if adapter == "stackexchange":
        return parse_stackexchange(source, payload, limit, collected_at), []
    if adapter == "github_search":
        return parse_github_search(source, payload, limit, collected_at)
    raise CollectionError(f"{source['id']}: unsupported adapter '{adapter}'.")


def load_state(path: Path) -> dict[str, str]:
    if not path.exists():
        return {}
    try:
        state = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise CollectionError(f"Cannot read collector rate-limit state {path}: {exc}") from exc
    if not isinstance(state, dict) or any(not isinstance(value, str) for value in state.values()):
        raise CollectionError("Collector rate-limit state must be a JSON object of timestamps.")
    return state


def save_state(path: Path, state: dict[str, str]) -> None:
    try:
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(json.dumps(state, indent=2) + "\n", encoding="utf-8")
    except OSError as exc:
        raise CollectionError(f"Cannot write collector rate-limit state {path}: {exc}") from exc


def request_key(url: str) -> str:
    return hashlib.sha256(url.encode("utf-8")).hexdigest()


def collect(
    registry: dict[str, Any],
    source_ids: list[str],
    limit: int,
    state_path: Path,
    fetcher: Callable[[str, dict[str, str], int, int], bytes] = fetch_bytes,
    now: datetime | None = None,
    sleeper: Callable[[float], None] = time.sleep,
) -> dict[str, Any]:
    if limit < 1 or limit > min(registry.get("max_results_per_source", DEFAULT_MAX_RESULTS), DEFAULT_MAX_RESULTS):
        raise CollectionError(f"Limit must be between 1 and {DEFAULT_MAX_RESULTS}.")
    if len(set(source_ids)) != len(source_ids):
        raise CollectionError("Each source ID may be requested only once per invocation.")

    source_map = {source["id"]: source for source in registry["sources"]}
    unknown = sorted(set(source_ids) - set(source_map))
    if unknown:
        raise CollectionError(f"Unknown source ID(s): {', '.join(unknown)}")

    state = load_state(state_path)
    collected_at = iso_utc(now or utc_now())
    records: list[dict[str, Any]] = []
    warnings: list[str] = []
    failures: list[dict[str, str]] = []
    previous_request = False
    global_interval = registry.get("min_request_interval_seconds", DEFAULT_MIN_INTERVAL_SECONDS)

    for source_id in source_ids:
        source = source_map[source_id]
        if not source.get("enabled") or source.get("adapter") == "manual":
            failures.append({
                "source_id": source_id,
                "error": source.get("review_note", "Source is disabled pending review."),
            })
            continue

        current = now or utc_now()
        try:
            if previous_request:
                sleeper(global_interval)
                current = utc_now() if now is None else current + timedelta(seconds=global_interval)

            url, headers = build_request(
                source,
                limit,
                registry.get("user_agent", "DevOps-AIOps-KnowledgeHub/0.1"),
            )
            key = request_key(source_id)
            interval = max(
                global_interval,
                source.get("min_interval_seconds", 0),
            )
            blocked_key = request_key(f"blocked:{source_id}")
            blocked_until = state.get(blocked_key)
            if blocked_until:
                try:
                    blocked_at = datetime.fromisoformat(blocked_until)
                except ValueError as exc:
                    raise CollectionError("Invalid blocked-until timestamp in collector rate-limit state.") from exc
                remaining = (blocked_at - current).total_seconds()
                if remaining > 0:
                    raise CollectionError(f"Source-directed backoff: retry in at least {int(remaining) + 1} seconds.")

            cooldowns = (
                (request_key("global"), global_interval),
                (key, interval),
            )
            for cooldown_key, minimum_interval in cooldowns:
                last_request = state.get(cooldown_key)
                if not last_request:
                    continue
                try:
                    previous = datetime.fromisoformat(last_request)
                except ValueError as exc:
                    raise CollectionError("Invalid timestamp in collector rate-limit state.") from exc
                elapsed = (current - previous).total_seconds()
                if elapsed < minimum_interval:
                    remaining = int(minimum_interval - elapsed) + 1
                    raise CollectionError(f"Rate limit: retry this request in at least {remaining} seconds.")

            state[request_key("global")] = iso_utc(current)
            state[key] = iso_utc(current)
            save_state(state_path, state)
            previous_request = True
            payload = fetcher(
                url,
                headers,
                registry.get("timeout_seconds", DEFAULT_TIMEOUT_SECONDS),
                registry.get("max_response_bytes", DEFAULT_MAX_RESPONSE_BYTES),
            )
            source_records, source_warnings = parse_response(
                source,
                payload,
                limit,
                iso_utc(current),
            )
            records.extend(source_records)
            warnings.extend(f"{source_id}: {warning}" for warning in source_warnings)
        except RateLimitError as exc:
            if exc.retry_after_seconds is not None:
                state[request_key(f"blocked:{source_id}")] = iso_utc(
                    current + timedelta(seconds=exc.retry_after_seconds)
                )
                try:
                    save_state(state_path, state)
                except CollectionError as state_error:
                    failures.append({"source_id": source_id, "error": str(state_error)})
            failures.append({"source_id": source_id, "error": str(exc)})
        except (CollectionError, OSError) as exc:
            failures.append({"source_id": source_id, "error": str(exc)})

    return {
        "schema_version": 1,
        "collector": "metadata-only",
        "collected_at": collected_at,
        "source_count": len(source_ids),
        "record_count": len(records),
        "records": records,
        "warnings": warnings,
        "failures": failures,
    }


def write_output(path: Path, result: dict[str, Any]) -> None:
    try:
        with path.open("x", encoding="utf-8", newline="\n") as handle:
            json.dump(result, handle, ensure_ascii=False, indent=2)
            handle.write("\n")
    except FileExistsError as exc:
        raise CollectionError(f"Refusing to overwrite existing output: {path}") from exc
    except OSError as exc:
        raise CollectionError(f"Cannot write output {path}: {exc}") from exc


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Collect metadata only from explicitly selected public knowledge sources."
    )
    parser.add_argument("--source-id", nargs="+", required=True, help="IDs from connectors/knowledge-sources.json")
    parser.add_argument("--limit", type=int, default=10, help="Maximum metadata records per source (1-20)")
    parser.add_argument("--output", type=Path, help="Create a new JSON intake file; existing files are never overwritten")
    parser.add_argument("--state-file", type=Path, default=default_state_path(), help="Local rate-limit state file")
    return parser


def main(argv: list[str] | None = None) -> int:
    args = build_parser().parse_args(argv)
    try:
        registry = load_registry()
        result = collect(registry, args.source_id, args.limit, args.state_file)
        output = json.dumps(result, ensure_ascii=False, indent=2) + "\n"
        if args.output:
            write_output(args.output, result)
            print(f"Wrote {result['record_count']} metadata records to {args.output}")
        else:
            sys.stdout.write(output)
        if result["failures"]:
            print(f"Collection completed with {len(result['failures'])} source failure(s).", file=sys.stderr)
            return 1
    except CollectionError as exc:
        print(f"Collection failed: {exc}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
