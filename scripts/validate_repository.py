from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
VALID_SCENARIOS = {"REAL", "RECONSTRUCTED", "SYNTHETIC", "KNOWN_FACT", "UNVERIFIED"}
IGNORED_TOOL_DIRECTORIES = {".git", ".venv", "venv", "node_modules", "__pycache__"}

SECRET_PATTERNS = {
    "private key": r"-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----",
    "AWS access key": r"AKIA[0-9A-Z]{16}",
    "GitHub token": r"gh[pousr]_[A-Za-z0-9]{36,255}",
    "generic password assignment": r"(?i)(password|passwd|pwd|api[_-]?key|secret|token)\s*[:=]\s*[\"'][^\"']{8,}[\"']",
}

LINK_PATTERN = re.compile(r"(?<!!)\[[^\]]+\]\(([^)]+)\)")
FRONTMATTER_PATTERN = re.compile(r"\A---\s*$.*?^---\s*$", re.MULTILINE | re.DOTALL)


def repo_markdown_files() -> list[Path]:
    excluded = IGNORED_TOOL_DIRECTORIES | {".github"}
    return [p for p in ROOT.rglob("*.md") if not excluded.intersection(p.relative_to(ROOT).parts)]


def ignored_tool_path(path: Path) -> bool:
    return bool(IGNORED_TOOL_DIRECTORIES.intersection(path.relative_to(ROOT).parts))


def customization_files() -> list[Path]:
    github = ROOT / ".github"
    if not github.exists():
        return []
    patterns = ("*.agent.md", "*.prompt.md", "*.instructions.md", "SKILL.md")
    return sorted({p for pattern in patterns for p in github.rglob(pattern)})


def rel(path: Path) -> str:
    return str(path.relative_to(ROOT))


def check_secrets(path: Path, text: str, findings: list[str]) -> None:
    for label, pattern in SECRET_PATTERNS.items():
        if re.search(pattern, text):
            findings.append(f"SECRET:{rel(path)}:{label}")


def check_links(path: Path, text: str, findings: list[str]) -> None:
    for raw in LINK_PATTERN.findall(text):
        target = raw.strip().split()[0].strip("<>")
        if not target or target.startswith(("http://", "https://", "mailto:")):
            continue
        target = target.split("#", 1)[0]
        if not target:
            continue
        resolved = (path.parent / target).resolve()
        if not resolved.exists():
            findings.append(f"BROKEN_LINK:{rel(path)}:{target}")


def check_scenario(path: Path, text: str, findings: list[str]) -> None:
    if "incidents" not in path.parts:
        return
    found = re.findall(r"(?:^|[-*]\s*)Scenario:\s*([A-Z_]+)", text, re.MULTILINE)
    if not found:
        found = re.findall(r"Scenario:\s*([A-Z_]+)", text)
    if not found:
        findings.append(f"INCIDENT_METADATA:{rel(path)}:missing Scenario")
        return
    for item in found:
        if item not in VALID_SCENARIOS:
            findings.append(f"INCIDENT_METADATA:{rel(path)}:invalid scenario {item}")


def check_heading(path: Path, text: str, findings: list[str]) -> None:
    if not text.startswith("# "):
        findings.append(f"HEADING:{rel(path)}:missing level-1 heading")


def check_frontmatter(path: Path, findings: list[str]) -> None:
    text = path.read_text(encoding="utf-8", errors="replace")
    if not text.startswith("---\n"):
        findings.append(f"CUSTOMIZATION:{rel(path)}:missing frontmatter")
        return
    match = FRONTMATTER_PATTERN.match(text)
    if not match:
        findings.append(f"CUSTOMIZATION:{rel(path)}:invalid frontmatter boundaries")
        return
    block = text.split("---", 2)[1]
    if "description:" not in block:
        findings.append(f"CUSTOMIZATION:{rel(path)}:missing description")


def check_json(path: Path, findings: list[str]) -> None:
    try:
        json.loads(path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        findings.append(f"JSON:{rel(path)}:line {exc.lineno}, column {exc.colno}: {exc.msg}")


def check_yaml(path: Path, findings: list[str]) -> None:
    text = path.read_text(encoding="utf-8", errors="replace")
    if "\t" in text:
        findings.append(f"YAML:{rel(path)}:tabs are not valid indentation")
    if not text.strip():
        findings.append(f"YAML:{rel(path)}:empty file")


def check_execution_tracking(path: Path, findings: list[str]) -> None:
    valid_statuses = {"COMPLETED", "IN_PROGRESS", "BLOCKED", "PENDING", "FUTURE"}
    try:
        tracking = json.loads(path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        findings.append(f"EXECUTION_TRACKING:{rel(path)}:line {exc.lineno}: {exc.msg}")
        return

    tasks = tracking.get("tasks", [])
    seen: set[str] = set()
    for task in tasks:
        task_id = task.get("id", "UNKNOWN")
        if task_id in seen:
            findings.append(f"EXECUTION_TRACKING:{rel(path)}:duplicate task {task_id}")
        seen.add(task_id)

        status = task.get("status")
        if status not in valid_statuses:
            findings.append(f"EXECUTION_TRACKING:{rel(path)}:{task_id}:invalid status {status}")

        if status == "COMPLETED":
            if not task.get("validation") or not task.get("evidence"):
                findings.append(f"EXECUTION_TRACKING:{rel(path)}:{task_id}:completed without validation or evidence")
            for artifact in task.get("artifacts", []):
                if not (ROOT / artifact).exists():
                    findings.append(f"EXECUTION_TRACKING:{rel(path)}:{task_id}:missing completed artifact {artifact}")

        if status == "BLOCKED" and not task.get("dependency"):
            findings.append(f"EXECUTION_TRACKING:{rel(path)}:{task_id}:blocked without dependency")
        if status in {"IN_PROGRESS", "PENDING"} and not task.get("next_action"):
            findings.append(f"EXECUTION_TRACKING:{rel(path)}:{task_id}:{status} without next action")


def main() -> int:
    findings: list[str] = []

    markdown = repo_markdown_files()
    for path in markdown:
        text = path.read_text(encoding="utf-8", errors="replace")
        check_secrets(path, text, findings)
        check_links(path, text, findings)
        check_scenario(path, text, findings)
        check_heading(path, text, findings)

    customizations = customization_files()
    for path in customizations:
        check_frontmatter(path, findings)

    for path in ROOT.rglob("*.json"):
        if not ignored_tool_path(path):
            check_json(path, findings)

    for path in ROOT.rglob("*.yaml"):
        if not ignored_tool_path(path):
            check_yaml(path, findings)
    for path in ROOT.rglob("*.yml"):
        if not ignored_tool_path(path):
            check_yaml(path, findings)

    execution_tracking_files = []
    execution_tracking = ROOT / "artifacts" / "execution-tracking.json"
    if execution_tracking.exists():
        execution_tracking_files = [execution_tracking]
        check_execution_tracking(execution_tracking, findings)

    print(f"Validated {len(markdown)} repository Markdown files")
    print(f"Validated {len(customizations)} VS Code customization files")
    print(f"Validated {len(execution_tracking_files)} execution tracking files")

    if findings:
        print("Repository QA found issues:")
        for finding in sorted(set(findings)):
            print(f"- {finding}")
        return 1

    print("Repository QA passed")
    return 0


if __name__ == "__main__":
    sys.exit(main())
