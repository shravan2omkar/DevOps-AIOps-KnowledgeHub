from __future__ import annotations

import hashlib
import json
import os
import re
import sqlite3
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from scripts.privacy_security import sanitize_analytics_payload, sanitize_untrusted_text, scrub_sensitive_text

ROOT = Path(__file__).resolve().parents[1]
DISCOVERED_DIR = ROOT / "knowledge" / "discovered"


def default_db_path() -> Path:
    cache_root = (
        os.environ.get("LOCALAPPDATA")
        or os.environ.get("XDG_DATA_HOME")
        or str(Path.home() / ".local" / "share")
    )
    return Path(cache_root) / "KnowledgeHubPortal" / "knowledgehub.sqlite3"


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def normalize_problem_text(text: str) -> str:
    cleaned = scrub_sensitive_text(text, max_length=400).lower()
    cleaned = re.sub(r"[^a-z0-9]+", " ", cleaned).strip()
    return cleaned


def compute_dedup_hash(normalized_problem: str, source_url: str) -> str:
    key = f"{normalized_problem}::{source_url.strip().lower()}"
    return hashlib.sha256(key.encode("utf-8")).hexdigest()


def slugify_topic(text: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", (text or "").lower()).strip("-")
    return slug[:64] or "discovered-topic"


class KnowledgeStore:
    def __init__(self, db_path: Path | None = None) -> None:
        self.db_path = Path(db_path) if db_path else default_db_path()
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        self._init_schema()

    @contextmanager
    def _connect(self):
        conn = sqlite3.connect(self.db_path, timeout=10)
        conn.row_factory = sqlite3.Row
        try:
            conn.execute("PRAGMA journal_mode=WAL;")
            conn.execute("PRAGMA foreign_keys=ON;")
            with conn:
                yield conn
        finally:
            conn.close()

    def _init_schema(self) -> None:
        with self._connect() as conn:
            conn.executescript(
                """
                CREATE TABLE IF NOT EXISTS knowledge_entries (
                    entry_id TEXT PRIMARY KEY,
                    dedup_hash TEXT NOT NULL UNIQUE,
                    topic TEXT NOT NULL,
                    technical_category TEXT NOT NULL,
                    original_question TEXT NOT NULL,
                    normalized_problem TEXT NOT NULL,
                    source_url TEXT NOT NULL,
                    source_title TEXT NOT NULL,
                    source_authority TEXT NOT NULL,
                    retrieval_timestamp TEXT NOT NULL,
                    product_version TEXT NOT NULL DEFAULT 'unspecified',
                    supporting_evidence TEXT NOT NULL,
                    summary TEXT NOT NULL,
                    verification_status TEXT NOT NULL,
                    review_status TEXT NOT NULL,
                    last_validation_timestamp TEXT NOT NULL,
                    conflict_notes TEXT NOT NULL DEFAULT '',
                    approved_markdown_path TEXT NOT NULL DEFAULT ''
                );

                CREATE TABLE IF NOT EXISTS knowledge_gaps (
                    gap_id TEXT PRIMARY KEY,
                    normalized_question TEXT NOT NULL UNIQUE,
                    sanitized_question TEXT NOT NULL,
                    technical_category TEXT NOT NULL,
                    occurrence_count INTEGER NOT NULL DEFAULT 1,
                    first_seen_at TEXT NOT NULL,
                    last_seen_at TEXT NOT NULL,
                    status TEXT NOT NULL,
                    linked_entry_id TEXT NOT NULL DEFAULT ''
                );

                CREATE TABLE IF NOT EXISTS analytics_events (
                    event_id INTEGER PRIMARY KEY AUTOINCREMENT,
                    session_id TEXT NOT NULL,
                    consent_granted INTEGER NOT NULL DEFAULT 0,
                    opt_in_name TEXT,
                    event_type TEXT NOT NULL,
                    learning_level TEXT NOT NULL DEFAULT 'engineer',
                    page_view TEXT NOT NULL DEFAULT '',
                    sanitized_payload TEXT NOT NULL DEFAULT '{}',
                    created_at TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS source_validation_logs (
                    log_id INTEGER PRIMARY KEY AUTOINCREMENT,
                    source_id TEXT NOT NULL,
                    query_text TEXT NOT NULL,
                    status TEXT NOT NULL,
                    detail TEXT NOT NULL,
                    created_at TEXT NOT NULL
                );
                """
            )

    def record_gap(self, question: str, category: str = "General Engineering", linked_entry_id: str = "") -> dict[str, Any]:
        sanitized = scrub_sensitive_text(question, max_length=400)
        normalized = normalize_problem_text(sanitized)
        gap_id = "gap-" + hashlib.sha256(normalized.encode("utf-8")).hexdigest()[:16]
        now = utc_now_iso()
        status = "candidate_created" if linked_entry_id else "open"
        with self._connect() as conn:
            existing = conn.execute(
                "SELECT * FROM knowledge_gaps WHERE normalized_question = ?",
                (normalized,),
            ).fetchone()
            if existing:
                next_status = existing["status"]
                if existing["status"] == "open" and linked_entry_id:
                    next_status = "candidate_created"
                conn.execute(
                    """
                    UPDATE knowledge_gaps
                    SET occurrence_count = occurrence_count + 1,
                        last_seen_at = ?,
                        status = ?,
                        linked_entry_id = CASE WHEN ? != '' THEN ? ELSE linked_entry_id END
                    WHERE gap_id = ?
                    """,
                    (now, next_status, linked_entry_id, linked_entry_id, existing["gap_id"]),
                )
            else:
                conn.execute(
                    """
                    INSERT INTO knowledge_gaps (
                        gap_id, normalized_question, sanitized_question, technical_category,
                        occurrence_count, first_seen_at, last_seen_at, status, linked_entry_id
                    ) VALUES (?, ?, ?, ?, 1, ?, ?, ?, ?)
                    """,
                    (gap_id, normalized, sanitized, category, now, now, status, linked_entry_id),
                )
            row = conn.execute(
                "SELECT * FROM knowledge_gaps WHERE normalized_question = ?",
                (normalized,),
            ).fetchone()
            return dict(row)

    def upsert_candidate_entry(
        self,
        *,
        topic: str,
        technical_category: str,
        original_question: str,
        source_url: str,
        source_title: str,
        source_authority: str,
        product_version: str = "unspecified",
        supporting_evidence: str,
        summary: str,
        verification_status: str = "pending_verification",
        conflict_notes: str = "",
    ) -> tuple[dict[str, Any], bool]:
        sanitized_q = scrub_sensitive_text(original_question, max_length=400)
        normalized = normalize_problem_text(sanitized_q)
        dedup_hash = compute_dedup_hash(normalized, source_url)
        entry_id = "ke-" + dedup_hash[:16]
        now = utc_now_iso()

        clean_title, title_flags = sanitize_untrusted_text(source_title, max_length=240)
        clean_evidence, ev_flags = sanitize_untrusted_text(supporting_evidence, max_length=600)
        clean_summary, sum_flags = sanitize_untrusted_text(summary, max_length=600)
        all_flags = list(dict.fromkeys(title_flags + ev_flags + sum_flags))
        if all_flags and "Untrusted" not in conflict_notes:
            conflict_notes = (conflict_notes + " " + " ".join(all_flags)).strip()

        with self._connect() as conn:
            existing = conn.execute(
                "SELECT * FROM knowledge_entries WHERE dedup_hash = ?",
                (dedup_hash,),
            ).fetchone()
            if existing:
                conn.execute(
                    """
                    UPDATE knowledge_entries
                    SET last_validation_timestamp = ?,
                        supporting_evidence = CASE WHEN length(?) > length(supporting_evidence) THEN ? ELSE supporting_evidence END,
                        conflict_notes = CASE WHEN ? != '' THEN ? ELSE conflict_notes END
                    WHERE entry_id = ?
                    """,
                    (now, clean_evidence, clean_evidence, conflict_notes, conflict_notes, existing["entry_id"]),
                )
                updated = conn.execute(
                    "SELECT * FROM knowledge_entries WHERE entry_id = ?",
                    (existing["entry_id"],),
                ).fetchone()
                return dict(updated), False

            conn.execute(
                """
                INSERT INTO knowledge_entries (
                    entry_id, dedup_hash, topic, technical_category, original_question,
                    normalized_problem, source_url, source_title, source_authority,
                    retrieval_timestamp, product_version, supporting_evidence, summary,
                    verification_status, review_status, last_validation_timestamp,
                    conflict_notes, approved_markdown_path
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'candidate', ?, ?, '')
                """,
                (
                    entry_id,
                    dedup_hash,
                    scrub_sensitive_text(topic, max_length=180),
                    scrub_sensitive_text(technical_category, max_length=100),
                    sanitized_q,
                    normalized,
                    source_url,
                    clean_title,
                    source_authority,
                    now,
                    scrub_sensitive_text(product_version, max_length=80) or "unspecified",
                    clean_evidence,
                    clean_summary,
                    verification_status,
                    now,
                    scrub_sensitive_text(conflict_notes, max_length=400),
                ),
            )
            created = conn.execute(
                "SELECT * FROM knowledge_entries WHERE entry_id = ?",
                (entry_id,),
            ).fetchone()
            return dict(created), True

    def find_approved_matches(self, question: str, limit: int = 5) -> list[dict[str, Any]]:
        normalized = normalize_problem_text(question)
        terms = [t for t in normalized.split() if len(t) > 2]
        if not terms:
            return []
        with self._connect() as conn:
            rows = conn.execute(
                "SELECT * FROM knowledge_entries WHERE review_status = 'approved' ORDER BY last_validation_timestamp DESC"
            ).fetchall()
        scored: list[tuple[int, dict[str, Any]]] = []
        for row in rows:
            item = dict(row)
            haystack = f"{item['topic']} {item['normalized_problem']} {item['summary']} {item['technical_category']}".lower()
            hits = sum(1 for term in terms if term in haystack)
            if hits > 0 and (hits == len(terms) or hits / max(len(terms), 1) >= 0.5):
                scored.append((hits, item))
        scored.sort(key=lambda pair: pair[0], reverse=True)
        return [pair[1] for pair in scored[:limit]]

    def approve_entry(self, entry_id: str, reviewer: str = "local-admin", output_dir: Path | None = None) -> dict[str, Any]:
        target_dir = Path(output_dir) if output_dir else DISCOVERED_DIR
        target_dir.mkdir(parents=True, exist_ok=True)
        now = utc_now_iso()
        with self._connect() as conn:
            row = conn.execute("SELECT * FROM knowledge_entries WHERE entry_id = ?", (entry_id,)).fetchone()
            if not row:
                raise KeyError(f"Unknown knowledge entry: {entry_id}")
            entry = dict(row)
            slug = slugify_topic(entry["topic"])
            md_path = target_dir / f"{slug}-{entry_id[-6:]}.md"
            rel_path = (
                md_path.resolve().relative_to(ROOT.resolve()).as_posix()
                if md_path.resolve().is_relative_to(ROOT.resolve())
                else str(md_path)
            )
            markdown = (
                f"# {entry['topic']}\n\n"
                "## Record Status\n\n"
                f"- Record ID: {entry['entry_id']}\n"
                "- Scenario: KNOWN_FACT\n"
                "- Status: published\n"
                "- Test status: untested\n"
                "- Technical evidence status: DOCUMENTATION_SUPPORTED\n"
                f"- Reviewer: {scrub_sensitive_text(reviewer, 80)}\n"
                f"- Last reviewed: {now[:10]}\n"
                f"- Category: {entry['technical_category']}\n"
                f"- Source authority: {entry['source_authority']}\n"
                f"- Product version: {entry['product_version']}\n"
                "- Verification status: verified\n"
                f"- Last validated: {now}\n\n"
                "## Problem Statement\n\n"
                f"{entry['original_question']}\n\n"
                "## Verified Summary (Original Synthesis)\n\n"
                f"{entry['summary']}\n\n"
                "## Supporting Evidence & Attribution\n\n"
                f"{entry['supporting_evidence']}\n\n"
                "## Technical References\n\n"
                f"- [{entry['source_title']}]({entry['source_url']})\n"
            )
            md_path.write_text(markdown, encoding="utf-8")
            conn.execute(
                """
                UPDATE knowledge_entries
                SET review_status = 'approved',
                    verification_status = 'verified',
                    last_validation_timestamp = ?,
                    approved_markdown_path = ?
                WHERE entry_id = ?
                """,
                (now, rel_path, entry_id),
            )
            conn.execute(
                """
                UPDATE knowledge_gaps
                SET status = 'resolved'
                WHERE linked_entry_id = ? OR normalized_question = ?
                """,
                (entry_id, entry["normalized_problem"]),
            )
            updated = conn.execute("SELECT * FROM knowledge_entries WHERE entry_id = ?", (entry_id,)).fetchone()
            return dict(updated)

    def update_entry_status(self, entry_id: str, review_status: str, verification_status: str | None = None) -> dict[str, Any]:
        if review_status not in {"candidate", "approved", "rejected", "outdated"}:
            raise ValueError(f"Unsupported review_status: {review_status}")
        now = utc_now_iso()
        with self._connect() as conn:
            row = conn.execute("SELECT * FROM knowledge_entries WHERE entry_id = ?", (entry_id,)).fetchone()
            if not row:
                raise KeyError(f"Unknown knowledge entry: {entry_id}")
            next_verification = verification_status or row["verification_status"]
            conn.execute(
                """
                UPDATE knowledge_entries
                SET review_status = ?, verification_status = ?, last_validation_timestamp = ?
                WHERE entry_id = ?
                """,
                (review_status, next_verification, now, entry_id),
            )
            updated = conn.execute("SELECT * FROM knowledge_entries WHERE entry_id = ?", (entry_id,)).fetchone()
            return dict(updated)

    def log_source_validation(self, source_id: str, query_text: str, status: str, detail: str) -> None:
        now = utc_now_iso()
        with self._connect() as conn:
            conn.execute(
                """
                INSERT INTO source_validation_logs (source_id, query_text, status, detail, created_at)
                VALUES (?, ?, ?, ?, ?)
                """,
                (
                    scrub_sensitive_text(source_id, 80),
                    scrub_sensitive_text(query_text, 240),
                    scrub_sensitive_text(status, 40),
                    scrub_sensitive_text(detail, 400),
                    now,
                ),
            )

    def record_analytics_event(
        self,
        *,
        session_id: str,
        event_type: str,
        learning_level: str = "engineer",
        page_view: str = "",
        consent_granted: bool = False,
        opt_in_name: str | None = None,
        payload: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        clean_session = re.sub(r"[^a-zA-Z0-9_-]", "", str(session_id or "anon"))[:64] or "anon"
        clean_event = re.sub(r"[^a-zA-Z0-9_.-]", "", str(event_type or "unknown"))[:64]
        clean_level = learning_level if learning_level in {"beginner", "engineer", "advanced"} else "engineer"
        clean_view = re.sub(r"[^a-zA-Z0-9_.-]", "", str(page_view or ""))[:64]
        safe_name = scrub_sensitive_text(opt_in_name, 80) if (consent_granted and opt_in_name) else None
        safe_payload = sanitize_analytics_payload(payload)
        now = utc_now_iso()
        with self._connect() as conn:
            conn.execute(
                """
                INSERT INTO analytics_events (
                    session_id, consent_granted, opt_in_name, event_type,
                    learning_level, page_view, sanitized_payload, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    clean_session,
                    1 if consent_granted else 0,
                    safe_name,
                    clean_event,
                    clean_level,
                    clean_view,
                    json.dumps(safe_payload, ensure_ascii=False),
                    now,
                ),
            )
        return {
            "recorded": True,
            "session_id": clean_session,
            "consent_granted": bool(consent_granted),
            "identifying_stored": bool(safe_name),
            "created_at": now,
        }

    def get_admin_overview(self) -> dict[str, Any]:
        with self._connect() as conn:
            entries = [dict(r) for r in conn.execute("SELECT * FROM knowledge_entries ORDER BY last_validation_timestamp DESC").fetchall()]
            gaps = [dict(r) for r in conn.execute("SELECT * FROM knowledge_gaps ORDER BY occurrence_count DESC, last_seen_at DESC").fetchall()]
            validation_logs = [dict(r) for r in conn.execute("SELECT * FROM source_validation_logs ORDER BY log_id DESC LIMIT 30").fetchall()]
            events = [dict(r) for r in conn.execute("SELECT event_type, learning_level, page_view, sanitized_payload, created_at FROM analytics_events ORDER BY event_id DESC LIMIT 200").fetchall()]

        topic_counts: dict[str, int] = {}
        unanswered_questions: list[str] = []
        event_summary: dict[str, int] = {}
        for ev in events:
            et = ev["event_type"]
            event_summary[et] = event_summary.get(et, 0) + 1
            try:
                data = json.loads(ev["sanitized_payload"] or "{}")
            except json.JSONDecodeError:
                data = {}
            q = data.get("query") or data.get("topic")
            if q:
                topic_counts[q] = topic_counts.get(q, 0) + 1
            if et == "missing_answer" and data.get("query"):
                unanswered_questions.append(data["query"])

        frequently_requested = [
            {"topic": k, "count": v}
            for k, v in sorted(topic_counts.items(), key=lambda pair: pair[1], reverse=True)[:10]
        ]

        return {
            "summary": {
                "candidate_count": sum(1 for e in entries if e["review_status"] == "candidate"),
                "approved_count": sum(1 for e in entries if e["review_status"] == "approved"),
                "outdated_count": sum(1 for e in entries if e["review_status"] == "outdated"),
                "open_gaps_count": sum(1 for g in gaps if g["status"] != "resolved"),
                "validation_failures_count": sum(1 for l in validation_logs if l["status"] != "ok"),
                "total_anonymous_events": len(events),
            },
            "frequently_requested_topics": frequently_requested,
            "unanswered_questions": list(dict.fromkeys(unanswered_questions))[:15],
            "knowledge_gaps": gaps,
            "candidates": [e for e in entries if e["review_status"] == "candidate"],
            "approved": [e for e in entries if e["review_status"] == "approved"],
            "outdated": [e for e in entries if e["review_status"] == "outdated"],
            "source_validation_logs": validation_logs,
            "anonymous_event_counts": event_summary,
        }
