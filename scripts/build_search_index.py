from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "search" / "knowledge-index.json"
TROUBLESHOOTING_CATALOG = ROOT / "search" / "troubleshooting-catalog.json"
EXCLUDED_DIRECTORIES = {
    ".git",
    ".github",
    ".venv",
    "__pycache__",
    "node_modules",
    "venv",
}
CATEGORY_BY_DIRECTORY = {
    "01-fundamentals": "Fundamentals",
    "02-troubleshooting": "Troubleshooting",
    "05-patterns": "Patterns",
    "06-runbooks": "Runbooks",
    "07-automation": "Automation",
    "08-prevention": "Prevention",
    "09-leadership": "Leadership",
    "10-ai": "AI and AIOps",
    "aiops": "AI and AIOps",
    "architecture": "Architecture",
    "artifacts": "Project Status",
    "automation": "Automation",
    "automations": "Automation",
    "case-studies": "Case Studies",
    "connectors": "Connectors",
    "dashboards": "Dashboards",
    "docs": "Standards and Architecture",
    "executive-reports": "Executive Reports",
    "incidents": "Incidents",
    "issues": "Issues",
    "knowledge": "Knowledge",
    "knowledge-base": "Knowledge",
    "leadership": "Leadership",
    "patterns": "Patterns",
    "presentations": "Presentations",
    "runbooks": "Runbooks",
    "schemas": "Schemas",
    "templates": "Templates",
}
SCENARIO_PATTERN = re.compile(
    r"(?im)\bscenario\b\s*:?\s*\*{0,2}\s*"
    r"(REAL|RECONSTRUCTED|SYNTHETIC|KNOWN_FACT|UNVERIFIED)\b"
)
HEADING_PATTERN = re.compile(r"^\s{0,3}#{1,6}\s+(.+?)\s*#*\s*$")
LINK_PATTERN = re.compile(r"!?\[([^\]]*)\]\([^)]*\)")
INLINE_LINK_PATTERN = re.compile(r"(?<!!)\[([^\]]+)\]\(([^)]+)\)")


def markdown_files(root: Path) -> list[Path]:
    return sorted(
        path
        for path in root.rglob("*.md")
        if not EXCLUDED_DIRECTORIES.intersection(path.relative_to(root).parts)
    )


def remove_frontmatter(text: str) -> str:
    lines = text.splitlines()
    if not lines or lines[0].strip() != "---":
        return text

    for index in range(1, len(lines)):
        if lines[index].strip() == "---":
            return "\n".join(lines[index + 1 :])
    return text


def frontmatter_value(text: str, key: str) -> str | None:
    lines = text.splitlines()
    if not lines or lines[0].strip() != "---":
        return None
    for index in range(1, len(lines)):
        if lines[index].strip() == "---":
            header = "\n".join(lines[1:index])
            match = re.search(rf"(?m)^{re.escape(key)}\s*:\s*([^#\n]+?)\s*$", header)
            return match.group(1).strip().strip("\"'") if match else None
    return None


def topic_id_for_path(path: str) -> str:
    stem = Path(path).with_suffix("").as_posix().lower()
    slug = re.sub(r"[^a-z0-9]+", "-", stem).strip("-")
    if not slug:
        raise ValueError(f"Cannot create a topic ID for path: {path}")
    return f"topic-{slug}"


def clean_markdown(text: str) -> str:
    text = remove_frontmatter(text)
    text = LINK_PATTERN.sub(r"\1", text)
    text = re.sub(r"`([^`]*)`", r"\1", text)
    text = re.sub(r"(?m)^\s{0,3}#{1,6}\s*", "", text)
    text = re.sub(r"[*_~]+", " ", text)
    return re.sub(r"\s+", " ", text).strip()


def extract_sections(markdown: str) -> list[dict[str, str | int]]:
    sections: list[dict[str, str | int]] = []
    current_heading: str | None = None
    current_level = 0
    current_lines: list[str] = []
    inside_fence = False

    def append_section() -> None:
        if current_heading is not None:
            sections.append({
                "heading": current_heading,
                "level": current_level,
                "content": "\n".join(current_lines).strip(),
            })

    for line in remove_frontmatter(markdown).splitlines():
        if line.lstrip().startswith(("```", "~~~")):
            inside_fence = not inside_fence
            if current_heading is not None:
                current_lines.append(line)
            continue

        match = None if inside_fence else HEADING_PATTERN.match(line)
        if match:
            append_section()
            current_level = len(line) - len(line.lstrip("#"))
            current_heading = match.group(1).strip()
            current_lines = []
        elif current_heading is not None:
            current_lines.append(line)

    append_section()
    return sections


def extract_references(path: Path, source: str, root: Path) -> list[dict[str, str]]:
    references: list[dict[str, str]] = []
    seen: set[tuple[str, str]] = set()
    for label, raw_target in INLINE_LINK_PATTERN.findall(source):
        target = raw_target.strip()
        if target.startswith(("https://", "http://")):
            reference = {"label": label.strip(), "target": target, "kind": "external"}
        else:
            destination = target.split("#", 1)[0].split("?", 1)[0]
            if not destination.lower().endswith(".md"):
                continue
            resolved = (path.parent / destination).resolve()
            try:
                relative = resolved.relative_to(root.resolve()).as_posix()
            except ValueError:
                continue
            if not resolved.is_file():
                continue
            fragment = target.partition("#")[2]
            reference = {
                "label": label.strip(),
                "target": relative + (f"#{fragment}" if fragment else ""),
                "kind": "internal",
            }

        key = (reference["target"], reference["label"])
        if key not in seen:
            references.append(reference)
            seen.add(key)
    return references


def category_for(path: Path, root: Path) -> str:
    relative = path.relative_to(root)
    if len(relative.parts) > 1:
        return CATEGORY_BY_DIRECTORY.get(relative.parts[0], "Knowledge")
    return "Overview and Governance"


def build_document(path: Path, root: Path) -> dict[str, object]:
    source = path.read_text(encoding="utf-8", errors="replace")
    content = remove_frontmatter(source)
    relative_path = path.relative_to(root).as_posix()
    headings = [
        LINK_PATTERN.sub(r"\1", match.group(1)).strip()
        for line in content.splitlines()
        if (match := HEADING_PATTERN.match(line))
    ]
    title = next((heading for heading in headings if heading), path.stem)
    plain_text = clean_markdown(source)
    summary = next(
        (
            clean_markdown(line)
            for line in content.splitlines()
            if line.strip()
            and not line.lstrip().startswith(("#", "```", "|"))
            and len(clean_markdown(line)) > 20
        ),
        plain_text[:280],
    )
    scenario_match = SCENARIO_PATTERN.search(source)

    return {
        "path": relative_path,
        "topic_id": topic_id_for_path(relative_path),
        "content_status": frontmatter_value(source, "status") or "NOT_RECORDED",
        "test_status": frontmatter_value(source, "test_status") or "NOT_RECORDED",
        "technical_evidence_status": frontmatter_value(source, "technical_evidence_status") or "UNVERIFIED",
        "title": title,
        "category": category_for(path, root),
        "scenario": scenario_match.group(1) if scenario_match else "UNCLASSIFIED",
        "headings": headings,
        "summary": summary[:280],
        "text": plain_text,
        "sections": extract_sections(source),
        "references": extract_references(path, source, root),
    }


def build_guided_articles(
    root: Path,
    documents: list[dict[str, object]],
) -> list[dict[str, object]]:
    catalog_path = root / TROUBLESHOOTING_CATALOG.relative_to(ROOT)
    if not catalog_path.exists():
        return []

    catalog = json.loads(catalog_path.read_text(encoding="utf-8"))
    if catalog.get("schema_version") != 1 or not isinstance(catalog.get("guides"), list):
        raise ValueError(f"Invalid troubleshooting catalog: {catalog_path}")

    documents_by_path = {document["path"]: document for document in documents}
    guides: list[dict[str, object]] = []
    seen_ids: set[str] = set()
    for item in catalog["guides"]:
        guide_id = item.get("id")
        source_path = item.get("path")
        if not isinstance(guide_id, str) or not guide_id or guide_id in seen_ids:
            raise ValueError(f"Missing or duplicate guide ID in {catalog_path}: {guide_id}")
        if not isinstance(source_path, str) or source_path not in documents_by_path:
            raise ValueError(f"Missing guide source for {guide_id}: {source_path}")
        related_paths = item.get("related_paths", [])
        if not isinstance(related_paths, list) or any(
            not isinstance(related, str) or related not in documents_by_path
            for related in related_paths
        ):
            raise ValueError(f"Invalid related source paths for {guide_id}")
        source = documents_by_path[source_path]
        guides.append({
            **item,
            "scenario": source["scenario"],
            "summary": source["summary"],
        })
        seen_ids.add(guide_id)
    return guides


def build_index(root: Path) -> dict[str, object]:
    documents = [build_document(path, root) for path in markdown_files(root)]
    if not documents:
        raise ValueError(f"No Markdown documents found under {root}")
    topic_ids = [document["topic_id"] for document in documents]
    if len(topic_ids) != len(set(topic_ids)):
        raise ValueError("Topic ID collision detected; each indexed path must have a unique stable route ID")
    return {
        "schema_version": 2,
        "document_count": len(documents),
        "documents": documents,
        "guided_articles": build_guided_articles(root, documents),
    }


def write_index(index: dict[str, object], output: Path) -> None:
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(
        json.dumps(index, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )


def main() -> int:
    try:
        index = build_index(ROOT)
        write_index(index, OUTPUT)
    except (OSError, ValueError) as exc:
        print(f"Search index generation failed: {exc}", file=sys.stderr)
        return 1

    print(f"Indexed {index['document_count']} Markdown documents into {OUTPUT.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
