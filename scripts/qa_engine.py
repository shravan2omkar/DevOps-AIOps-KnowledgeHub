from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

from scripts.external_discovery import ExternalKnowledgeDiscoverer
from scripts.knowledge_store import KnowledgeStore
from scripts.privacy_security import scrub_sensitive_text

ROOT = Path(__file__).resolve().parents[1]
INDEX_PATH = ROOT / "search" / "knowledge-index.json"

STOP_WORDS = {
    "a", "an", "and", "are", "as", "at", "be", "by", "can", "do", "does",
    "for", "from", "how", "i", "in", "is", "it", "my", "of", "on", "or",
    "should", "the", "to", "what", "when", "where", "why", "with",
}

LEVEL_SECTION_PREFS = {
    "beginner": re.compile(r"purpose|overview|what is|fundamental|concept|beginner|normal|problem statement|symptoms|known facts|common misconception", re.I),
    "engineer": re.compile(r"problem|symptom|diagnostic|command|evidence|hypothesis|safe|resolution|recovery|validation|expected output|request path", re.I),
    "advanced": re.compile(r"architecture|dependency|timeline|root cause|incident|risk|prevention|automation|compliance|governance|rollback|reliability|closure", re.I),
}

CATEGORY_HINTS = [
    ("HTTP & Web Protocols", re.compile(r"\b(http|500|502|503|504|404|429|gateway|proxy|nginx|tls|ssl|cors)\b", re.I)),
    ("Java / JDK & Middleware", re.compile(r"\b(java|jdk|jvm|jre|java_home|symlink|alternatives|classpath)\b", re.I)),
    ("Kubernetes & Containers", re.compile(r"\b(kubernetes|k8s|kubectl|pod|crashloopbackoff|oomkilled|docker|container|ingress|helm)\b", re.I)),
    ("Automation & IaC", re.compile(r"\b(ansible|terraform|jenkins|github actions|ci/cd|playbook)\b", re.I)),
    ("Observability", re.compile(r"\b(prometheus|grafana|opentelemetry|otel|metrics|logs|traces)\b", re.I)),
    ("Cloud Platforms", re.compile(r"\b(aws|azure|gcp|google cloud|eks|aks|gke)\b", re.I)),
    ("Linux & Networking", re.compile(r"\b(linux|dns|resolv\.conf|systemd|journalctl|firewall|port)\b", re.I)),
    ("AI Engineering", re.compile(r"\b(hugging\s?face|langchain|llamaindex|rag|embedding|llm|aiops)\b", re.I)),
]


def infer_category(question: str) -> str:
    for category, pattern in CATEGORY_HINTS:
        if pattern.search(question):
            return category
    return "General Engineering"


def normalize_terms(text: str) -> list[str]:
    clean = re.sub(r"[^a-z0-9]+", " ", scrub_sensitive_text(text, 400).lower()).strip()
    return list(dict.fromkeys(tok for tok in clean.split() if tok and tok not in STOP_WORDS))


def load_search_index(path: Path = INDEX_PATH) -> dict[str, Any]:
    if not path.exists():
        return {"documents": []}
    return json.loads(path.read_text(encoding="utf-8"))


def score_internal_documents(question: str, documents: list[dict[str, Any]]) -> list[dict[str, Any]]:
    terms = normalize_terms(question)
    phrase = " ".join(terms)
    if not terms:
        return []
    matches: list[dict[str, Any]] = []
    for doc in documents:
        title = str(doc.get("title") or "").lower()
        path = str(doc.get("path") or "").lower()
        headings = " ".join(doc.get("headings") or []).lower()
        text = str(doc.get("text") or "").lower()
        matched_terms = [t for t in terms if t in text or t in title or t in headings]
        if not matched_terms:
            continue
        coverage = len(matched_terms) / len(terms)
        score = 0.0
        for term in matched_terms:
            if term in title:
                score += 12
            if term in path:
                score += 8
            if term in headings:
                score += 5
            if term in text:
                score += min(text.count(term), 4)
        if phrase and phrase in title:
            score += 14
        elif phrase and phrase in text:
            score += 6
        if path.startswith("templates/") or path.startswith("schemas/"):
            score *= 0.45
        if coverage >= 0.45 and score >= 8:
            matches.append({"document": doc, "score": round(score, 2), "coverage": round(coverage, 2), "matched_terms": matched_terms})
    matches.sort(key=lambda item: (item["coverage"], item["score"]), reverse=True)
    return matches[:5]


def _extract_level_guidance(doc: dict[str, Any], level: str) -> list[dict[str, str]]:
    pattern = LEVEL_SECTION_PREFS.get(level, LEVEL_SECTION_PREFS["engineer"])
    sections = [s for s in (doc.get("sections") or []) if s.get("content", "").strip() and s.get("heading") != doc.get("title")]
    selected = [s for s in sections if pattern.search(s.get("heading", ""))]
    if not selected:
        selected = sections[:2]
    return [
        {
            "heading": s["heading"],
            "excerpt": scrub_sensitive_text(s["content"], 380),
        }
        for s in selected[:3]
    ]


class KnowledgeQAEngine:
    def __init__(
        self,
        store: KnowledgeStore | None = None,
        discoverer: ExternalKnowledgeDiscoverer | None = None,
        index_path: Path = INDEX_PATH,
    ) -> None:
        self.store = store or KnowledgeStore()
        self.discoverer = discoverer or ExternalKnowledgeDiscoverer()
        self.index_path = index_path

    def answer_question(
        self,
        question: str,
        *,
        level: str = "engineer",
        allow_external: bool = True,
    ) -> dict[str, Any]:
        safe_question = scrub_sensitive_text(question, 400)
        safe_level = level if level in {"beginner", "engineer", "advanced"} else "engineer"
        category = infer_category(safe_question)

        if not safe_question:
            return {
                "question": "",
                "learning_level": safe_level,
                "category": category,
                "evidence_sufficiency": "insufficient",
                "answered_from": "none",
                "verified_facts": [],
                "possible_explanations": [],
                "assumptions": [],
                "unknown_information": ["Enter a technical question to search internal and permitted external sources."],
                "internal_matches": [],
                "external_results": [],
                "official_reference_links": [],
                "conflicts": [],
                "limitations": [],
                "security_notes": [],
                "gap_recorded": False,
                "candidate_entries_created": 0,
            }

        index = load_search_index(self.index_path)
        documents = index.get("documents", [])
        internal_ranked = score_internal_documents(safe_question, documents)
        approved_entries = self.store.find_approved_matches(safe_question, limit=3)

        top_internal = internal_ranked[0] if internal_ranked else None
        is_sufficient = bool(
            approved_entries
            or (top_internal and top_internal["coverage"] >= 0.75 and top_internal["score"] >= 16)
        )
        sufficiency = "sufficient" if is_sufficient else ("partial" if internal_ranked else "insufficient")

        verified_facts: list[str] = []
        possible_explanations: list[str] = []
        assumptions: list[str] = []
        unknowns: list[str] = []
        internal_matches_out: list[dict[str, Any]] = []

        for match in internal_ranked:
            doc = match["document"]
            sections = _extract_level_guidance(doc, safe_level)
            internal_matches_out.append(
                {
                    "topic_id": doc.get("topic_id"),
                    "title": doc.get("title"),
                    "path": doc.get("path"),
                    "category": doc.get("category"),
                    "scenario": doc.get("scenario"),
                    "score": match["score"],
                    "coverage": match["coverage"],
                    "sections": sections,
                }
            )

        if approved_entries:
            for approved in approved_entries:
                verified_facts.append(
                    f"[Approved Memory: {approved['topic']}] {approved['summary']} (Source: {approved['source_title']})"
                )

        if top_internal:
            doc = top_internal["document"]
            scenario = doc.get("scenario", "UNCLASSIFIED")
            prefix = f"[{scenario}] {doc.get('title')}"
            if scenario in {"KNOWN_FACT", "REAL"}:
                verified_facts.append(f"{prefix}: {doc.get('summary')}")
            else:
                possible_explanations.append(f"{prefix}: {doc.get('summary')}")
            for sec in _extract_level_guidance(doc, safe_level):
                heading_l = sec["heading"].lower()
                if any(k in heading_l for k in ("known fact", "problem", "symptom", "purpose", "what is")):
                    verified_facts.append(f"{sec['heading']}: {sec['excerpt']}")
                elif any(k in heading_l for k in ("unknown", "missing", "limitation")):
                    unknowns.append(f"{sec['heading']}: {sec['excerpt']}")
                elif "assumption" in heading_l:
                    assumptions.append(f"{sec['heading']}: {sec['excerpt']}")
                else:
                    possible_explanations.append(f"{sec['heading']}: {sec['excerpt']}")

        external_results: list[dict[str, Any]] = []
        official_refs: list[dict[str, Any]] = []
        conflicts: list[str] = []
        limitations: list[str] = []
        security_notes: list[str] = []
        gap_recorded = False
        candidates_created = 0

        if not is_sufficient:
            if allow_external:
                discovery = self.discoverer.discover(safe_question)
                external_results = discovery["retrieved_items"]
                official_refs = discovery["official_reference_links"]
                conflicts = discovery["conflicts"]
                limitations = discovery["limitations"]
                security_notes = discovery["security_notes"]

                for log in discovery["validation_logs"]:
                    self.store.log_source_validation(log["source_id"], safe_question, log["status"], log["detail"])

                first_candidate_id = ""
                for item in external_results:
                    if item["authority"] == "official_documentation":
                        verified_facts.append(f"[External Official Doc · {item['source_name']}] {item['title']}: {item['excerpt']}")
                    else:
                        possible_explanations.append(f"[External Community Lead · {item['source_name']}] {item['title']}: {item['excerpt']}")
                        assumptions.append(f"Community thread '{item['title']}' requires corroboration with official docs and environment evidence.")

                    candidate, created = self.store.upsert_candidate_entry(
                        topic=item["title"],
                        technical_category=category,
                        original_question=safe_question,
                        source_url=item["url"],
                        source_title=f"{item['source_name']}: {item['title']}",
                        source_authority=item["authority"],
                        supporting_evidence=item["excerpt"],
                        summary=f"Candidate knowledge discovered for '{safe_question}' from {item['source_name']}.",
                        verification_status="conflicting" if conflicts else "pending_verification",
                        conflict_notes=" ".join(conflicts),
                    )
                    if not first_candidate_id:
                        first_candidate_id = candidate["entry_id"]
                    if created:
                        candidates_created += 1

                self.store.record_gap(safe_question, category=category, linked_entry_id=first_candidate_id)
                gap_recorded = True
                if not external_results:
                    unknowns.append("No permitted external documentation API returned matching results for this query.")
            else:
                self.store.record_gap(safe_question, category=category)
                gap_recorded = True
                limitations.append("External retrieval was disabled or unavailable in this mode; only local KnowledgeHub records were searched.")
                unknowns.append("Internal KnowledgeHub coverage is insufficient and external retrieval did not run.")

        if not assumptions:
            assumptions.append("Environment specifics (OS distribution, product version, topology, and runtime flags) are not supplied and must be verified locally.")
        if not unknowns:
            unknowns.append("Live system telemetry, logs, and exact target versions are unknown because this portal does not inspect live production infrastructure.")

        level_guidance = {
            "beginner": "Beginner focus: review terminology, normal request/runtime path, and safe read-only observations before drawing conclusions.",
            "engineer": "Engineer focus: correlate logs, status codes, and process/configuration evidence against competing hypotheses and recovery checks.",
            "advanced": "Advanced / SRE focus: evaluate failure propagation, conflicting signals, rollout/rollback gates, and preventive controls.",
        }[safe_level]

        answered_from = (
            "internal_approved_memory"
            if approved_entries
            else "internal_knowledgehub"
            if is_sufficient
            else "hybrid_internal_and_external"
            if (internal_ranked and external_results)
            else "external_discovery"
            if external_results
            else "knowledge_gap"
        )

        return {
            "question": safe_question,
            "learning_level": safe_level,
            "level_guidance": level_guidance,
            "category": category,
            "evidence_sufficiency": sufficiency,
            "answered_from": answered_from,
            "verified_facts": list(dict.fromkeys(verified_facts)),
            "possible_explanations": list(dict.fromkeys(possible_explanations)),
            "assumptions": list(dict.fromkeys(assumptions)),
            "unknown_information": list(dict.fromkeys(unknowns)),
            "internal_matches": internal_matches_out,
            "approved_memory_matches": approved_entries,
            "external_results": external_results,
            "official_reference_links": official_refs,
            "conflicts": conflicts,
            "limitations": limitations,
            "security_notes": security_notes,
            "gap_recorded": gap_recorded,
            "candidate_entries_created": candidates_created,
        }
