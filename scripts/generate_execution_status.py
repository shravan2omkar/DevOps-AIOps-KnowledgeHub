from __future__ import annotations

import html
import json
import sys
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TRACKING = ROOT / "artifacts" / "execution-tracking.json"
SUMMARY = ROOT / "artifacts" / "execution-status.json"
DASHBOARD = ROOT / "dashboards" / "execution-status.html"
VALID_STATUSES = {"COMPLETED", "IN_PROGRESS", "BLOCKED", "PENDING", "FUTURE"}


def load_tracking() -> dict:
    with TRACKING.open("r", encoding="utf-8") as handle:
        return json.load(handle)


def validate_tracking(registry: dict) -> list[str]:
    findings: list[str] = []
    tasks = registry.get("tasks", [])
    if not tasks:
        return ["No tasks found"]

    seen: set[str] = set()
    for task in tasks:
        task_id = task.get("id", "UNKNOWN")
        if task_id in seen:
            findings.append(f"Duplicate task ID: {task_id}")
        seen.add(task_id)

        status = task.get("status")
        if status not in VALID_STATUSES:
            findings.append(f"{task_id}: invalid status {status}")

        if status == "COMPLETED":
            for artifact in task.get("artifacts", []):
                if not (ROOT / artifact).exists():
                    findings.append(f"{task_id}: missing completed artifact {artifact}")
        if status == "BLOCKED" and not task.get("dependency"):
            findings.append(f"{task_id}: blocked task lacks dependency")
        if status in {"PENDING", "IN_PROGRESS"} and not task.get("next_action"):
            findings.append(f"{task_id}: {status} task lacks next_action")

    return findings


def build_summary(registry: dict) -> dict:
    tasks = registry.get("tasks", [])
    counts = {status: 0 for status in ("COMPLETED", "IN_PROGRESS", "BLOCKED", "PENDING", "FUTURE")}
    for task in tasks:
        counts[task.get("status", "PENDING")] += 1

    priority = next((task for task in tasks if task["status"] == "IN_PROGRESS"), None)
    if priority is None:
        priority = next((task for task in tasks if task["status"] == "BLOCKED"), None)
    if priority is None:
        priority = next((task for task in tasks if task["status"] == "PENDING"), None)

    return {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "tracking_version": registry.get("tracking_version"),
        "counts": counts,
        "tasks": tasks,
        "health_gaps": registry.get("health_gaps", []),
        "recommended_next_action": None if priority is None else {
            "id": priority["id"],
            "title": priority["title"],
            "status": priority["status"],
            "action": priority.get("next_action") or priority.get("dependency")
        }
    }


def status_class(status: str) -> str:
    return status.lower().replace("_", "-")


def build_dashboard(summary: dict) -> str:
    counts = summary["counts"]
    cards = "".join(
        f'<div class="card {status_class(status)}"><strong>{count}</strong><span>{status.replace("_", " ")}</span></div>'
        for status, count in counts.items()
    )

    task_rows = ""
    for task in summary["tasks"]:
        artifacts = "<br>".join(html.escape(a) for a in task.get("artifacts", []))
        task_rows += f"""
        <tr>
          <td>{html.escape(task['id'])}</td>
          <td>{html.escape(task['title'])}</td>
          <td>{html.escape(task['category'])}</td>
          <td><span class="badge {status_class(task['status'])}">{html.escape(task['status'])}</span></td>
          <td>{html.escape(task.get('business_value', ''))}</td>
          <td>{artifacts}</td>
          <td>{html.escape(task.get('validation') or task.get('dependency') or task.get('next_action') or '-')}</td>
        </tr>
        """.rstrip()

    health_rows = ""
    for gap in summary["health_gaps"]:
        health_rows += f"""
        <tr>
          <td>{html.escape(gap['area'])}</td>
          <td><span class="badge {status_class(gap['status'])}">{html.escape(gap['status'])}</span></td>
          <td>{html.escape(gap['evidence'])}</td>
        </tr>
        """.rstrip()

    next_action = summary["recommended_next_action"]
    next_html = "None"
    if next_action:
        next_html = (
            f"<strong>{html.escape(next_action['id'])}</strong> - "
            f"{html.escape(next_action['title'])}<br>{html.escape(next_action['action'] or '')}"
        )

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Enterprise Platform Commander — Execution Status</title>
  <style>
    :root {{ --navy:#0f172a; --blue:#2563eb; --green:#16a34a; --amber:#d97706; --red:#dc2626; --gray:#64748b; --light:#f8fafc; }}
    body {{ margin:0; font-family:Segoe UI,Arial,sans-serif; background:#eef2f7; color:#172033; }}
    header {{ background:var(--navy); color:white; padding:24px 32px; }}
    header h1 {{ margin:0; font-size:24px; }}
    main {{ max-width:1500px; margin:auto; padding:24px; }}
    .cards {{ display:grid; grid-template-columns:repeat(5,minmax(140px,1fr)); gap:12px; margin-bottom:20px; }}
    .card {{ background:white; border-radius:10px; padding:18px; box-shadow:0 2px 8px #0001; border-top:5px solid var(--gray); }}
    .card strong {{ display:block; font-size:30px; }}
    .card span {{ color:var(--gray); font-weight:700; }}
    .card.completed {{ border-color:var(--green); }} .card.in-progress {{ border-color:var(--blue); }} .card.blocked {{ border-color:var(--red); }} .card.pending {{ border-color:var(--amber); }} .card.future {{ border-color:var(--gray); }}
    .panel {{ background:white; border-radius:10px; padding:18px; margin-bottom:20px; box-shadow:0 2px 8px #0001; }}
    table {{ width:100%; border-collapse:collapse; }} th,td {{ text-align:left; border-bottom:1px solid #e2e8f0; padding:10px; vertical-align:top; }} th {{ background:#f8fafc; }}
    .badge {{ display:inline-block; border-radius:999px; padding:4px 8px; font-size:12px; font-weight:700; }}
    .badge.completed {{ background:#dcfce7; color:#166534; }} .badge.in-progress {{ background:#dbeafe; color:#1d4ed8; }} .badge.blocked {{ background:#fee2e2; color:#991b1b; }} .badge.pending {{ background:#fef3c7; color:#92400e; }} .badge.future {{ background:#e2e8f0; color:#475569; }}
    .next {{ font-size:16px; border-left:5px solid var(--blue); }}
  </style>
</head>
<body>
<header><h1>Enterprise Platform Commander — Executive Execution Status</h1></header>
<main>
  <div class="cards">{cards}</div>
  <section class="panel next"><h2>Highest-Value Next Action</h2><p>{next_html}</p></section>
  <section class="panel"><h2>Execution Tasks</h2><div style="overflow:auto"><table><thead><tr><th>ID</th><th>Task</th><th>Category</th><th>Status</th><th>Business Value</th><th>Artifacts</th><th>Validation / Dependency</th></tr></thead><tbody>{task_rows}</tbody></table></div></section>
  <section class="panel"><h2>Repository Health</h2><table><thead><tr><th>Area</th><th>Status</th><th>Evidence</th></tr></thead><tbody>{health_rows}</tbody></table></section>
</main>
</body>
</html>
"""


def main() -> int:
    if not TRACKING.exists():
        print(f"Missing tracking registry: {TRACKING}")
        return 1

    with TRACKING.open("r", encoding="utf-8") as handle:
        registry = json.load(handle)

    findings = validate_tracking(registry)
    if findings:
        print("Execution tracking validation found issues:")
        for finding in findings:
            print(f"- {finding}")
        return 1

    summary = build_summary(registry)
    SUMMARY.parent.mkdir(parents=True, exist_ok=True)
    SUMMARY.write_text(json.dumps(summary, indent=2), encoding="utf-8")
    DASHBOARD.parent.mkdir(parents=True, exist_ok=True)
    DASHBOARD.write_text(build_dashboard(summary), encoding="utf-8")

    print(f"Generated {SUMMARY.relative_to(ROOT)}")
    print(f"Generated {DASHBOARD.relative_to(ROOT)}")
    print("Execution tracking validation passed")
    return 0


if __name__ == "__main__":
    sys.exit(main())
