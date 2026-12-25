# Decision Log

This log records project architecture and execution decisions, alternatives considered, rationale, and implementation status.

| ID | Decision | Date | Status | Rationale | Alternatives Considered |
|---|---|---|---|---|---|
| DEC-001 | Use Markdown, Mermaid, YAML, and plain text as the Release 1 documentation format | 2026-12-09 | Approved | GitHub renders these formats natively, free tools are available, and the format supports future automation and provider-independent AI ingestion | Static HTML, a commercial documentation platform, and a custom application |
| DEC-002 | Separate fundamentals, troubleshooting, incidents, patterns, runbooks, automation, prevention, leadership, and AI knowledge | 2026-12-09 | Approved | This models the repository as an Engineering Intelligence Platform rather than a collection of documents | Single domain-folder structure and technology-only folders |
| DEC-003 | Keep AI-powered features in Release 2 | 2026-12-09 | Approved | Release 1 requires reviewed and reliable human-readable knowledge before RAG, agents, and controlled remediation | AI-first repository and immediate RAG implementation |
| DEC-004 | Use GitHub Pages only after repository content and navigation stabilize | 2026-12-09 | Approved | Prevents publishing incomplete or poorly navigable documentation | Immediate static-site generation and third-party hosting |
| DEC-005 | Require FACT, ASSUMPTION, and UNKNOWN labels for evidence-sensitive content | 2026-12-09 | Approved | Prevents unsupported operational, incident, savings, and AI conclusions | Narrative-only content and confidence omitted |
| DEC-006 | Classify incidents as documented, reconstructed, or synthetic | 2026-12-09 | Approved | Prevents hypothetical or reconstructed scenarios from being presented as real experience | Unclassified incident storage |
| DEC-007 | Require evidence, validation, rollback, and review status for publication | 2026-12-09 | Approved | Enforces the MASTER_EXECUTION_SYSTEM governing principles | Publication based on formatting alone |
| DEC-008 | Use `KNOWLEDGE_MAP.md` as the repository entry point | 2026-12-09 | Approved | Provides learning journeys, repository navigation, and artifact relationships | README-only navigation |
| DEC-009 | Use GitHub Actions and Python-based repository checks for initial QA | 2026-12-09 | Implemented | Free public-repository options support Markdown, links, metadata, secret, and structured-content validation | Paid CI platforms and manual-only validation |
| DEC-010 | Migrate existing content rather than immediately deleting it | 2026-12-09 | Approved | Preserves existing value and allows quality improvement while maintaining history | Immediate deletion or wholesale rewrite |
| DEC-011 | Build dependency-free lexical search before semantic RAG | 2026-12-12 | Implemented | Gives users a working way to locate existing source material, with provenance links and no external service dependency; keeps AI claims gated on corpus maturity | Immediate vector database, hosted search service, or LLM-powered answers |
| DEC-012 | Use an adaptive topic-to-artifact framework for substantive requests | 2026-12-12 | Implemented | Provides expert and mentor-level coverage while selecting only relevant sections, grounding claims, and avoiding repetitive or unsupported bulk output | Apply every section and generate every artifact for every topic |
| DEC-013 | Use DevOps-AIOps as the unified agent identity without renaming the KnowledgeHub product | 2026-12-12 | Implemented | Gives the prompt a consistent identity while retaining the KnowledgeHub product name and avoiding any claim of a deployed or proprietary model | Rename the repository/product or imply a trained foundation model |
| DEC-014 | Assess source trust with documented qualitative criteria by default | 2026-12-12 | Implemented | Avoids false precision while recording authority, freshness, coverage, evidence quality, operational value, and limitations | Apply universal numeric trust scores without a defined rubric |

## Decision Constraints

- No decision may be represented as an implementation fact until the implementation exists.
- No known incident fact may be replaced with speculation.
- No paid dependency is required for Release 1 foundation work.
- No autonomous remediation belongs in Release 1.
- No public incident or outcome claim may omit provenance or confidence.
