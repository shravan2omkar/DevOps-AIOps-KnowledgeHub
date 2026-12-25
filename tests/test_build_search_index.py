from __future__ import annotations

import json
import tempfile
import unittest
from pathlib import Path

from scripts.build_search_index import (
    build_document,
    build_index,
    extract_sections,
    markdown_files,
    topic_id_for_path,
    write_index,
)
from scripts.validate_repository import ROOT as REPOSITORY_ROOT, ignored_tool_path


class SearchIndexTests(unittest.TestCase):
    def test_build_document_extracts_title_category_scenario_and_searchable_text(self) -> None:
        with tempfile.TemporaryDirectory() as temporary_directory:
            root = Path(temporary_directory)
            document = root / "02-troubleshooting" / "dns.md"
            document.parent.mkdir()
            document.write_text(
                "---\nstatus: published\n---\n"
                "# DNS Resolution Failure\n\n"
                "## Evidence\n\n"
                "Scenario: SYNTHETIC\n\n"
                "Check the resolver response before changing configuration.\n",
                encoding="utf-8",
            )

            indexed = build_document(document, root)

        self.assertEqual(indexed["title"], "DNS Resolution Failure")
        self.assertEqual(indexed["category"], "Troubleshooting")
        self.assertEqual(indexed["scenario"], "SYNTHETIC")
        self.assertEqual(indexed["topic_id"], "topic-02-troubleshooting-dns")
        self.assertEqual(indexed["content_status"], "published")
        self.assertEqual(indexed["test_status"], "NOT_RECORDED")
        self.assertEqual(indexed["technical_evidence_status"], "UNVERIFIED")
        self.assertIn("resolver response", indexed["text"])
        self.assertEqual(indexed["path"], "02-troubleshooting/dns.md")
        self.assertEqual(indexed["sections"][0]["heading"], "DNS Resolution Failure")
        self.assertIn("resolver response", indexed["sections"][1]["content"])

    def test_extract_sections_does_not_treat_fenced_code_as_headings(self) -> None:
        sections = extract_sections(
            "# Troubleshooting\n\n"
            "## Evidence\n\nCollect logs.\n\n"
            "```text\n"
            "# this is command output\n"
            "```\n\n"
            "## Validation\n\nCheck the user journey.\n"
        )

        self.assertEqual(
            [section["heading"] for section in sections],
            ["Troubleshooting", "Evidence", "Validation"],
        )
        self.assertIn("# this is command output", sections[1]["content"])

    def test_markdown_discovery_excludes_tooling_and_virtual_environment(self) -> None:
        with tempfile.TemporaryDirectory() as temporary_directory:
            root = Path(temporary_directory)
            for relative_path in (
                "README.md",
                ".github/instructions/private.md",
                ".venv/Lib/site-packages/package/README.md",
                "knowledge/article.md",
            ):
                path = root / relative_path
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_text("# Example\n", encoding="utf-8")

            discovered = [path.relative_to(root).as_posix() for path in markdown_files(root)]

        self.assertCountEqual(discovered, ["README.md", "knowledge/article.md"])

    def test_index_writer_creates_valid_json(self) -> None:
        with tempfile.TemporaryDirectory() as temporary_directory:
            root = Path(temporary_directory)
            article = root / "knowledge" / "dns.md"
            article.parent.mkdir()
            article.write_text("# DNS\n\nResolver guide.\n", encoding="utf-8")
            output = root / "search" / "knowledge-index.json"

            write_index(build_index(root), output)
            loaded = json.loads(output.read_text(encoding="utf-8"))

        self.assertEqual(loaded["document_count"], 1)
        self.assertEqual(loaded["documents"][0]["path"], "knowledge/dns.md")
        self.assertEqual(loaded["documents"][0]["topic_id"], "topic-knowledge-dns")
        self.assertEqual(loaded["guided_articles"], [])

    def test_topic_ids_are_stable_and_build_rejects_slug_collisions(self) -> None:
        self.assertEqual(
            topic_id_for_path("02-troubleshooting/linux/jdk-version-drift.md"),
            "topic-02-troubleshooting-linux-jdk-version-drift",
        )

        with tempfile.TemporaryDirectory() as temporary_directory:
            root = Path(temporary_directory)
            for name in ("a_b.md", "a-b.md"):
                (root / name).write_text(f"# {name}\n", encoding="utf-8")

            with self.assertRaisesRegex(ValueError, "Topic ID collision"):
                build_index(root)

    def test_guided_article_catalog_resolves_all_four_supported_sources(self) -> None:
        index = build_index(REPOSITORY_ROOT)
        guides = {guide["id"]: guide for guide in index["guided_articles"]}
        documents = {document["path"]: document for document in index["documents"]}

        self.assertEqual(
            set(guides),
            {"jdk-version-drift", "http-500", "http-502", "http-503"},
        )
        for guide in guides.values():
            source = documents[guide["path"]]
            self.assertEqual(guide["scenario"], source["scenario"])
            self.assertTrue(source["sections"])
            self.assertTrue(guide["related_paths"])
            self.assertTrue(all(path in documents for path in guide["related_paths"]))
            self.assertTrue(source["references"])
        self.assertTrue(all(guide["scenario"] == "KNOWN_FACT" for guide in guides.values()))

    def test_repository_validator_ignores_local_tool_environments(self) -> None:
        self.assertTrue(ignored_tool_path(REPOSITORY_ROOT / ".venv" / "Lib" / "example.md"))
        self.assertFalse(ignored_tool_path(REPOSITORY_ROOT / "search" / "index.html"))


if __name__ == "__main__":
    unittest.main()
