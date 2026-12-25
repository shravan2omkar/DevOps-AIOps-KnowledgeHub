from __future__ import annotations

import json
import tempfile
import unittest
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlsplit
from unittest.mock import Mock

from scripts.collect_knowledge_sources import (
    CollectionError,
    RateLimitError,
    build_request,
    collect,
    load_registry,
    parse_github_search,
    parse_rss,
    parse_stackexchange,
    parse_statuspage,
    request_key,
    write_output,
)


class KnowledgeSourceCollectorTests(unittest.TestCase):
    def test_rss_collector_keeps_metadata_and_discards_article_content(self) -> None:
        source = {
            "id": "test-feed",
            "publisher": "Example Publisher",
            "source_group": "first_party_engineering",
            "source_type": "engineering_blog",
            "adapter": "rss",
            "endpoint": "https://example.com/feed.xml",
            "reference": "https://example.com/feed.xml",
            "access_reviewed_at": "2026-12-12",
        }
        payload = b"""<?xml version="1.0"?>
        <rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/">
          <channel><item>
            <title>Example failure analysis</title>
            <link>https://example.com/post</link>
            <pubDate>Tue, 01 Dec 2026 10:00:00 +0000</pubDate>
            <description>Do not persist this summary.</description>
            <content:encoded><![CDATA[Do not persist the full article text.]]></content:encoded>
          </item></channel>
        </rss>"""

        records = parse_rss(source, payload, 5, "2026-12-12T00:00:00+00:00")

        self.assertEqual(len(records), 1)
        self.assertEqual(records[0]["title"], "Example failure analysis")
        self.assertEqual(records[0]["source_url"], "https://example.com/post")
        self.assertEqual(records[0]["triage_status"], "UNREVIEWED")
        self.assertTrue(records[0]["metadata_only"])
        serialized = json.dumps(records)
        self.assertNotIn("Do not persist", serialized)

    def test_rss_rejects_dtd_and_entity_declarations(self) -> None:
        source = {
            "id": "test-feed",
            "publisher": "Example",
            "source_group": "first_party_engineering",
            "source_type": "engineering_blog",
            "adapter": "rss",
            "endpoint": "https://example.com/feed.xml",
            "reference": "https://example.com/feed.xml",
            "access_reviewed_at": "2026-12-12",
        }

        with self.assertRaisesRegex(CollectionError, "DTD or entity"):
            parse_rss(source, b"<!DOCTYPE rss [<!ENTITY x 'unsafe'>]><rss>&x;</rss>", 5, "now")

    def test_stackexchange_collector_discards_question_body(self) -> None:
        source = {
            "id": "stackoverflow-kubernetes",
            "publisher": "Stack Exchange",
            "source_group": "community",
            "source_type": "community_qna",
            "adapter": "stackexchange",
            "reference": "https://api.stackexchange.com/docs/search",
            "access_reviewed_at": "2026-12-12",
        }
        payload = json.dumps({
            "items": [{
                "title": "Pod remains Pending",
                "link": "https://stackoverflow.com/questions/123/example",
                "creation_date": 1796126400,
                "last_activity_date": 1796212800,
                "tags": ["kubernetes"],
                "score": 4,
                "is_answered": True,
                "body": "Question body must not be persisted.",
            }]
        }).encode("utf-8")

        records = parse_stackexchange(source, payload, 10, "2026-12-12T00:00:00+00:00")

        self.assertEqual(records[0]["title"], "Pod remains Pending")
        self.assertEqual(records[0]["tags"], ["kubernetes"])
        self.assertNotIn("body", records[0])

    def test_github_search_excludes_pull_requests_and_reports_incomplete_results(self) -> None:
        source = {
            "id": "github-kubernetes-issues",
            "publisher": "GitHub",
            "source_group": "issue_tracker",
            "source_type": "issue_tracker",
            "adapter": "github_search",
            "reference": "https://docs.github.com/",
            "access_reviewed_at": "2026-12-12",
        }
        payload = json.dumps({
            "incomplete_results": True,
            "items": [
                {
                    "title": "Pod crash loop",
                    "html_url": "https://github.com/example/project/issues/1",
                    "repository_url": "https://api.github.com/repos/example/project",
                    "created_at": "2026-12-01T10:00:00Z",
                    "updated_at": "2026-12-02T10:00:00Z",
                    "state": "open",
                    "body": "Issue body must not be persisted.",
                    "labels": [{"name": "bug"}],
                },
                {
                    "title": "A pull request",
                    "html_url": "https://github.com/example/project/pull/2",
                    "pull_request": {"url": "https://api.github.com/repos/example/project/pulls/2"},
                },
            ],
        }).encode("utf-8")

        records, warnings = parse_github_search(source, payload, 10, "2026-12-12T00:00:00+00:00")

        self.assertEqual([item["title"] for item in records], ["Pod crash loop"])
        self.assertEqual(records[0]["repository"], "project")
        self.assertNotIn("body", records[0])
        self.assertTrue(warnings)

    def test_statuspage_collector_keeps_incident_metadata_only(self) -> None:
        source = {
            "id": "test-status",
            "publisher": "Example",
            "source_group": "public_status",
            "source_type": "incident_status",
            "adapter": "statuspage_v2",
            "endpoint": "https://status.example.com/api/v2/summary.json",
            "reference": "https://status.example.com/api/v2/summary.json",
            "access_reviewed_at": "2026-12-12",
        }
        payload = json.dumps({
            "page": {"name": "Example Status", "url": "https://status.example.com"},
            "incidents": [{
                "name": "Elevated API errors",
                "status": "monitoring",
                "impact": "minor",
                "shortlink": "https://status.example.com/incidents/abc",
                "created_at": "2026-12-01T10:00:00Z",
                "updated_at": "2026-12-01T11:00:00Z",
                "body": "Incident details must not be persisted.",
            }],
            "components": [],
        }).encode("utf-8")

        records = parse_statuspage(source, payload, 5, "2026-12-12T00:00:00+00:00")

        self.assertEqual(records[0]["status"], "monitoring")
        self.assertEqual(records[0]["impact"], "minor")
        self.assertNotIn("body", records[0])

    def test_disabled_manual_source_never_calls_fetcher(self) -> None:
        fetcher = Mock(side_effect=AssertionError("disabled sources must not fetch"))
        with tempfile.TemporaryDirectory() as temporary_directory:
            result = collect(
                {
                    "sources": [{
                        "id": "manual-source",
                        "enabled": False,
                        "adapter": "manual",
                        "review_note": "Access method needs review.",
                    }]
                },
                ["manual-source"],
                5,
                Path(temporary_directory) / "state.json",
                fetcher=fetcher,
            )

        fetcher.assert_not_called()
        self.assertEqual(result["failures"][0]["source_id"], "manual-source")
        self.assertIn("needs review", result["failures"][0]["error"])

    def test_persisted_rate_limit_blocks_repeating_identical_query(self) -> None:
        source = {
            "id": "test-search",
            "publisher": "GitHub",
            "source_group": "issue_tracker",
            "source_type": "issue_tracker",
            "adapter": "github_search",
            "enabled": True,
            "endpoint": "https://api.github.com/search/issues",
            "allowed_host": "api.github.com",
            "query": "is:issue test",
            "min_interval_seconds": 60,
        }
        registry = {
            "sources": [source],
            "min_request_interval_seconds": 6,
            "user_agent": "test",
        }
        request_url, _ = build_request(source, 5, "test")
        self.assertIn("q=is%3Aissue+test", request_url)
        fixed_now = datetime(2026, 12, 12, 12, 0, tzinfo=timezone.utc)
        fetcher = Mock(side_effect=AssertionError("rate-limited request must not fetch"))

        with tempfile.TemporaryDirectory() as temporary_directory:
            state_path = Path(temporary_directory) / "state.json"
            state_path.write_text(
                json.dumps({request_key("test-search"): fixed_now.isoformat()}),
                encoding="utf-8",
            )
            result = collect(
                registry,
                ["test-search"],
                5,
                state_path,
                fetcher=fetcher,
                now=fixed_now,
            )

        fetcher.assert_not_called()
        self.assertIn("Rate limit", result["failures"][0]["error"])

    def test_collector_returns_unreviewed_metadata_and_persists_rate_state(self) -> None:
        registry = load_registry()
        payload = b"""<rss><channel><item>
          <title>Image pull troubleshooting overview</title>
          <link>https://kubernetes.io/blog/2026/12/01/example/</link>
          <pubDate>Tue, 01 Dec 2026 10:00:00 +0000</pubDate>
          <description>Content is intentionally ignored.</description>
        </item></channel></rss>"""
        fetcher = Mock(return_value=payload)
        fixed_now = datetime(2026, 12, 12, 12, 0, tzinfo=timezone.utc)

        with tempfile.TemporaryDirectory() as temporary_directory:
            state_path = Path(temporary_directory) / "state.json"
            result = collect(
                registry,
                ["kubernetes-blog"],
                5,
                state_path,
                fetcher=fetcher,
                now=fixed_now,
            )
            state = json.loads(state_path.read_text(encoding="utf-8"))

        self.assertEqual(result["record_count"], 1)
        self.assertEqual(result["records"][0]["triage_status"], "UNREVIEWED")
        self.assertTrue(result["records"][0]["metadata_only"])
        self.assertEqual(result["records"][0]["source_access_reviewed_at"], "2026-12-12")
        self.assertIn(request_key("global"), state)
        fetcher.assert_called_once()

    def test_global_rate_limit_applies_across_different_source_ids(self) -> None:
        source = {
            "id": "test-search",
            "publisher": "GitHub",
            "source_group": "issue_tracker",
            "source_type": "issue_tracker",
            "adapter": "github_search",
            "enabled": True,
            "endpoint": "https://api.github.com/search/issues",
            "allowed_host": "api.github.com",
            "query": "is:issue test",
            "reference": "https://docs.github.com/",
            "access_reviewed_at": "2026-12-12",
        }
        registry = {"sources": [source], "min_request_interval_seconds": 6}
        fixed_now = datetime(2026, 12, 12, 12, 0, tzinfo=timezone.utc)
        fetcher = Mock(side_effect=AssertionError("global rate limit must prevent the request"))

        with tempfile.TemporaryDirectory() as temporary_directory:
            state_path = Path(temporary_directory) / "state.json"
            state_path.write_text(
                json.dumps({request_key("global"): fixed_now.isoformat()}),
                encoding="utf-8",
            )
            result = collect(
                registry,
                ["test-search"],
                5,
                state_path,
                fetcher=fetcher,
                now=fixed_now,
            )

        fetcher.assert_not_called()
        self.assertIn("Rate limit", result["failures"][0]["error"])

    def test_collection_waits_between_sources_in_the_same_batch(self) -> None:
        sources = [
            {
                "id": f"feed-{index}",
                "publisher": "Example",
                "source_group": "first_party_engineering",
                "source_type": "engineering_blog",
                "adapter": "rss",
                "enabled": True,
                "endpoint": f"https://example{index}.com/feed.xml",
                "allowed_host": f"example{index}.com",
                "reference": f"https://example{index}.com/feed.xml",
                "access_reviewed_at": "2026-12-12",
            }
            for index in (1, 2)
        ]
        registry = {"sources": sources, "min_request_interval_seconds": 6}
        payload = b"<rss><channel><item><title>Example</title><link>https://example.com/post</link></item></channel></rss>"
        fetcher = Mock(return_value=payload)
        sleeper = Mock()
        fixed_now = datetime(2026, 12, 12, 12, 0, tzinfo=timezone.utc)

        with tempfile.TemporaryDirectory() as temporary_directory:
            result = collect(
                registry,
                ["feed-1", "feed-2"],
                1,
                Path(temporary_directory) / "state.json",
                fetcher=fetcher,
                now=fixed_now,
                sleeper=sleeper,
            )

        self.assertEqual(result["record_count"], 2)
        self.assertEqual(result["failures"], [])
        sleeper.assert_called_once_with(6)
        self.assertEqual(
            result["records"][1]["collected_at"],
            "2026-12-12T12:00:06+00:00",
        )

    def test_server_retry_after_is_persisted_and_prevents_repeated_fetches(self) -> None:
        source = {
            "id": "test-search",
            "publisher": "GitHub",
            "source_group": "issue_tracker",
            "source_type": "issue_tracker",
            "adapter": "github_search",
            "enabled": True,
            "endpoint": "https://api.github.com/search/issues",
            "allowed_host": "api.github.com",
            "query": "is:issue test",
            "reference": "https://docs.github.com/",
            "access_reviewed_at": "2026-12-12",
        }
        registry = {"sources": [source], "min_request_interval_seconds": 6}
        fixed_now = datetime(2026, 12, 12, 12, 0, tzinfo=timezone.utc)
        first_fetcher = Mock(side_effect=RateLimitError("retry later", 120))
        second_fetcher = Mock(side_effect=AssertionError("server backoff must block another fetch"))

        with tempfile.TemporaryDirectory() as temporary_directory:
            state_path = Path(temporary_directory) / "state.json"
            first_result = collect(
                registry,
                ["test-search"],
                5,
                state_path,
                fetcher=first_fetcher,
                now=fixed_now,
            )
            second_result = collect(
                registry,
                ["test-search"],
                5,
                state_path,
                fetcher=second_fetcher,
                now=fixed_now,
            )

        self.assertIn("retry later", first_result["failures"][0]["error"])
        self.assertIn("Source-directed backoff", second_result["failures"][0]["error"])
        second_fetcher.assert_not_called()

    def test_output_refuses_to_overwrite_existing_file(self) -> None:
        with tempfile.TemporaryDirectory() as temporary_directory:
            output = Path(temporary_directory) / "inbox.json"
            output.write_text("reviewed data", encoding="utf-8")

            with self.assertRaisesRegex(CollectionError, "Refusing to overwrite"):
                write_output(output, {"records": []})

            self.assertEqual(output.read_text(encoding="utf-8"), "reviewed data")

    def test_registry_disables_sources_without_verified_access_method(self) -> None:
        registry = load_registry()
        source_map = {source["id"]: source for source in registry["sources"]}

        self.assertFalse(source_map["microsoft-learn-docs"]["enabled"])
        self.assertFalse(source_map["reddit-devops"]["enabled"])
        self.assertTrue(source_map["kubernetes-blog"]["enabled"])
        for source in registry["sources"]:
            if source["enabled"]:
                endpoint, _ = build_request(source, 1, registry["user_agent"])
                self.assertEqual(urlsplit(endpoint).hostname, source["allowed_host"])


if __name__ == "__main__":
    unittest.main()
