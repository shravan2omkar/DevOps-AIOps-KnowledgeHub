from __future__ import annotations

import argparse
import hmac
import json
import os
import secrets
import sys
import urllib.parse
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from scripts.build_search_index import build_index, write_index
from scripts.knowledge_store import KnowledgeStore, default_db_path
from scripts.privacy_security import MAX_FEEDBACK_LENGTH, scrub_sensitive_text
from scripts.qa_engine import KnowledgeQAEngine

MAX_JSON_BODY_BYTES = 64 * 1024


def default_admin_token_path() -> Path:
    cache_root = (
        os.environ.get("LOCALAPPDATA")
        or os.environ.get("XDG_DATA_HOME")
        or str(Path.home() / ".local" / "share")
    )
    return Path(cache_root) / "KnowledgeHubPortal" / "admin-token.txt"


def ensure_admin_token(token_path: Path | None = None) -> str:
    path = Path(token_path) if token_path else default_admin_token_path()
    path.parent.mkdir(parents=True, exist_ok=True)
    if path.exists():
        existing = path.read_text(encoding="utf-8").strip()
        if len(existing) >= 24:
            return existing
    token = secrets.token_urlsafe(32)
    path.write_text(token + "\n", encoding="utf-8")
    return token


class PortalAppContext:
    def __init__(
        self,
        *,
        db_path: Path | None = None,
        index_path: Path | None = None,
        admin_token: str | None = None,
        token_path: Path | None = None,
        allow_external: bool = True,
        qa_engine: KnowledgeQAEngine | None = None,
    ) -> None:
        self.store = KnowledgeStore(db_path or default_db_path())
        self.index_path = Path(index_path) if index_path else (ROOT / "search" / "knowledge-index.json")
        self.qa_engine = qa_engine or KnowledgeQAEngine(store=self.store, index_path=self.index_path)
        self.admin_token = admin_token or ensure_admin_token(token_path)
        self.allow_external = allow_external


class PortalRequestHandler(SimpleHTTPRequestHandler):
    server_version = "KnowledgeHubPortal/0.2"

    def __init__(self, *args: Any, directory: str | None = None, context: PortalAppContext, **kwargs: Any) -> None:
        self.context = context
        super().__init__(*args, directory=directory or str(ROOT), **kwargs)

    def end_headers(self) -> None:
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "SAMEORIGIN")
        self.send_header("Referrer-Policy", "no-referrer")
        super().end_headers()

    def log_message(self, format: str, *args: Any) -> None:
        # Avoid logging raw client IP addresses or query parameters.
        sys.stderr.write(f"[portal-server] {self.command} {self.path.split('?', 1)[0]} -> {args[1] if len(args) > 1 else ''}\n")

    def _is_loopback(self) -> bool:
        addr = self.client_address[0] if self.client_address else ""
        return addr in {"127.0.0.1", "::1", "::ffff:127.0.0.1"}

    def _require_admin(self) -> bool:
        if not self._is_loopback():
            self._send_json(
                HTTPStatus.FORBIDDEN,
                {"error": "Administrative governance and analytics are restricted to localhost."},
            )
            return False
        provided = self.headers.get("X-Admin-Token", "").strip()
        if not provided or not hmac.compare_digest(provided, self.context.admin_token):
            self._send_json(
                HTTPStatus.UNAUTHORIZED,
                {"error": "Valid local operator admin token required in X-Admin-Token."},
            )
            return False
        return True

    def _send_json(self, status: int, payload: dict[str, Any]) -> None:
        body = (json.dumps(payload, ensure_ascii=False) + "\n").encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _read_json_body(self) -> dict[str, Any] | None:
        raw_len = self.headers.get("Content-Length")
        if not raw_len:
            return {}
        try:
            length = int(raw_len)
        except ValueError:
            self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Invalid Content-Length."})
            return None
        if length < 0 or length > MAX_JSON_BODY_BYTES:
            self._send_json(HTTPStatus.REQUEST_ENTITY_TOO_LARGE, {"error": "Request body too large."})
            return None
        raw = self.rfile.read(length)
        try:
            parsed = json.loads(raw.decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError):
            self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Malformed JSON body."})
            return None
        if not isinstance(parsed, dict):
            self._send_json(HTTPStatus.BAD_REQUEST, {"error": "JSON payload must be an object."})
            return None
        return parsed

    def translate_path(self, path: str) -> str:
        clean = urllib.parse.urlsplit(path).path
        parts = [p for p in clean.split("/") if p]
        if any(p.startswith(".") for p in parts):
            return str(ROOT / "__forbidden_dotfile__")
        return super().translate_path(path)

    def do_GET(self) -> None:
        parsed = urllib.parse.urlsplit(self.path)
        if parsed.path == "/api/health":
            self._send_json(
                HTTPStatus.OK,
                {
                    "ok": True,
                    "mode": "python-intelligence-server",
                    "external_discovery_enabled": self.context.allow_external,
                    "is_loopback_client": self._is_loopback(),
                },
            )
            return

        if parsed.path == "/api/admin/overview":
            if not self._require_admin():
                return
            self._send_json(HTTPStatus.OK, self.context.store.get_admin_overview())
            return

        if parsed.path.startswith("/api/"):
            self._send_json(HTTPStatus.NOT_FOUND, {"error": "Unknown API endpoint."})
            return

        parts = [p for p in parsed.path.split("/") if p]
        if any(p.startswith(".") for p in parts):
            self.send_error(HTTPStatus.FORBIDDEN, "Access to hidden files is prohibited.")
            return

        super().do_GET()

    def do_POST(self) -> None:
        parsed = urllib.parse.urlsplit(self.path)
        body = self._read_json_body()
        if body is None:
            return

        if parsed.path == "/api/qa/ask":
            question = str(body.get("question") or "")
            level = str(body.get("level") or "engineer")
            session_id = str(body.get("session_id") or "anon")
            consent_granted = bool(body.get("consent_granted", False))
            opt_in_name = body.get("opt_in_name") if consent_granted else None
            allow_external = self.context.allow_external and bool(body.get("allow_external", True))

            result = self.context.qa_engine.answer_question(
                question,
                level=level,
                allow_external=allow_external,
            )
            self.context.store.record_analytics_event(
                session_id=session_id,
                event_type="qa_question",
                learning_level=result["learning_level"],
                page_view=str(body.get("page_view") or "qa"),
                consent_granted=consent_granted,
                opt_in_name=opt_in_name,
                payload={
                    "query": result["question"],
                    "category": result["category"],
                    "sufficiency": result["evidence_sufficiency"],
                    "answered_from": result["answered_from"],
                },
            )
            if result["gap_recorded"]:
                self.context.store.record_analytics_event(
                    session_id=session_id,
                    event_type="missing_answer",
                    learning_level=result["learning_level"],
                    page_view=str(body.get("page_view") or "qa"),
                    consent_granted=consent_granted,
                    opt_in_name=opt_in_name,
                    payload={"query": result["question"], "category": result["category"]},
                )
            self._send_json(HTTPStatus.OK, result)
            return

        if parsed.path == "/api/analytics/event":
            event_type = str(body.get("event_type") or "")
            if event_type not in {
                "session_start", "page_visit", "search_query", "learning_level_change",
                "article_view", "missing_answer", "feedback_submit", "portal_error",
            }:
                self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Unsupported analytics event_type."})
                return
            consent_granted = bool(body.get("consent_granted", False))
            res = self.context.store.record_analytics_event(
                session_id=str(body.get("session_id") or "anon"),
                event_type=event_type,
                learning_level=str(body.get("learning_level") or "engineer"),
                page_view=str(body.get("page_view") or ""),
                consent_granted=consent_granted,
                opt_in_name=body.get("opt_in_name") if consent_granted else None,
                payload=body.get("payload") if isinstance(body.get("payload"), dict) else {},
            )
            self._send_json(HTTPStatus.OK, res)
            return

        if parsed.path == "/api/feedback":
            rating = str(body.get("rating") or "helpful")
            comment = scrub_sensitive_text(str(body.get("comment") or ""), MAX_FEEDBACK_LENGTH)
            topic = scrub_sensitive_text(str(body.get("topic") or ""), 200)
            consent_granted = bool(body.get("consent_granted", False))
            res = self.context.store.record_analytics_event(
                session_id=str(body.get("session_id") or "anon"),
                event_type="feedback_submit",
                learning_level=str(body.get("learning_level") or "engineer"),
                page_view=str(body.get("page_view") or "qa"),
                consent_granted=consent_granted,
                opt_in_name=body.get("opt_in_name") if consent_granted else None,
                payload={"rating": rating[:32], "topic": topic, "comment": comment},
            )
            self._send_json(HTTPStatus.OK, res)
            return

        # Admin lifecycle routes
        if parsed.path.startswith("/api/admin/"):
            if not self._require_admin():
                return
            parts = [p for p in parsed.path.split("/") if p]
            # /api/admin/candidates/<id>/approve|reject
            if len(parts) == 5 and parts[2] == "candidates":
                entry_id, action = parts[3], parts[4]
                try:
                    if action == "approve":
                        updated = self.context.store.approve_entry(entry_id, reviewer=str(body.get("reviewer") or "local-admin"))
                        rebuilt = build_index(ROOT)
                        write_index(rebuilt, self.context.index_path)
                        self._send_json(HTTPStatus.OK, {"entry": updated, "index_rebuilt": True, "document_count": rebuilt["document_count"]})
                        return
                    if action == "reject":
                        updated = self.context.store.update_entry_status(entry_id, "rejected")
                        self._send_json(HTTPStatus.OK, {"entry": updated})
                        return
                except KeyError as exc:
                    self._send_json(HTTPStatus.NOT_FOUND, {"error": str(exc)})
                    return

            # /api/admin/entries/<id>/outdated|revalidate
            if len(parts) == 5 and parts[2] == "entries":
                entry_id, action = parts[3], parts[4]
                try:
                    if action == "outdated":
                        updated = self.context.store.update_entry_status(entry_id, "outdated")
                        self._send_json(HTTPStatus.OK, {"entry": updated})
                        return
                    if action == "revalidate":
                        updated = self.context.store.update_entry_status(entry_id, "approved", verification_status="verified")
                        self._send_json(HTTPStatus.OK, {"entry": updated})
                        return
                except KeyError as exc:
                    self._send_json(HTTPStatus.NOT_FOUND, {"error": str(exc)})
                    return

            self._send_json(HTTPStatus.NOT_FOUND, {"error": "Unknown admin action."})
            return

        self._send_json(HTTPStatus.NOT_FOUND, {"error": "Unknown API endpoint."})


def create_server(host: str, port: int, context: PortalAppContext) -> ThreadingHTTPServer:
    def handler_factory(*args: Any, **kwargs: Any) -> PortalRequestHandler:
        return PortalRequestHandler(*args, directory=str(ROOT), context=context, **kwargs)

    return ThreadingHTTPServer((host, port), handler_factory)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Run the DevOps-AIOps KnowledgeHub static + intelligence portal server.")
    parser.add_argument("--bind", default="127.0.0.1", help="Bind IP address (e.g. 127.0.0.1 or 0.0.0.0)")
    parser.add_argument("--port", type=int, default=8000, help="TCP port (default: 8000)")
    parser.add_argument("--db-path", type=Path, default=default_db_path(), help="SQLite knowledge/analytics store path")
    parser.add_argument("--disable-external", action="store_true", help="Disable live external documentation retrieval")
    args = parser.parse_args(argv)

    token_path = default_admin_token_path()
    context = PortalAppContext(
        db_path=args.db_path,
        token_path=token_path,
        allow_external=not args.disable_external,
    )
    server = create_server(args.bind, args.port, context)
    sys.stderr.write(
        f"[portal-server] Listening on {args.bind}:{args.port}; SQLite={context.store.db_path}; "
        f"Local admin token stored at {token_path}\n"
    )
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
