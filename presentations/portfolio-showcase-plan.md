# DevOps-AIOps KnowledgeHub — Portfolio & Architecture Showcase Plan

## Purpose

This document is a privacy-safe local showcase plan for presenting the **DevOps-AIOps KnowledgeHub** Engineering Intelligence Platform in engineering interviews and portfolio reviews. All claims below reflect verified local capabilities and explicitly separate implemented behavior from planned future work.

## Project Headline

**DevOps-AIOps KnowledgeHub: An Evidence-Grounded Visual Engineering Intelligence Platform for Multi-Level Learning, Troubleshooting, and Operational Memory**

## Problem Statement

Operational engineering knowledge is frequently fragmented across raw Markdown files, incident tickets, runbooks, and individual tribal memory. Learners struggle to connect concepts (like `JAVA_HOME`, `PATH`, symlinks, and HTTP status semantics) to real failure modes, while engineers risk jumping from a surface symptom (such as HTTP 502 or a shell `java -version` output) to an unproven root-cause conclusion.

## Implemented Capabilities (Locally Verified)

- **Unified HTML Engineering Portal:** Consistent 7-section interface (`HOME`, `LEARN`, `TROUBLESHOOT`, `VISUAL LABS`, `KNOWLEDGE EXPLORER`, `ARCHITECTURE`, `PREVENTION`) with light/dark theme toggle and responsive narrow-viewport layout (`index.html`, `search/index.html`).
- **HTML Topic Reader:** Generic client-side Markdown-to-HTML rendering using `marked`, `DOMPurify` strict sanitization, and Mermaid diagram rendering, routing internal knowledge links through HTML views (`?topic=<id>&level=<level>`) while retaining a separately labeled `View source Markdown` option (`search/knowledge-reader.mjs`).
- **Three Interactive Learning Levels:** Persistent `Beginner / Fresher`, `Engineer`, and `Advanced / SRE` selector that adapts educational depth, terminology, animations, simulations, architecture inspector details, and troubleshooting stages without losing topic or step context.
- **Complete JDK Visual Journey:** Covers Beginner fundamentals (`Java`, `JVM`, `JRE`, `JDK`, `JAVA_HOME`, `PATH`, `Symbolic Link`, `JDK Version Drift`), Engineer runtime resolution and hypothesis evaluation, and Advanced/SRE Ansible lifecycle standardization, canary gates, rollback, and compliance controls.
- **Controllable SVG Engineering Animations:** Four multi-mode SVG/HTML labs (`HTTP Request & Failure Propagation`, `Java Runtime & Symlink Resolution`, `Ansible JDK Standardization`, `Kubernetes Troubleshooting Decision Flow`) with Play, Pause, Replay, Step Forward/Back, Speed selection, and `prefers-reduced-motion` support (`search/animations.mjs`).
- **Interactive Scenario Simulator (Educational Only):** 11-stage simulated practice loop for `JDK Version Drift`, `HTTP 500`, `HTTP 502`, and `HTTP 503` with read-only simulated evidence collection, competing hypotheses, diagnostic path feedback, approval-gated remediation review, simulated recovery validation, and prevention controls (`search/simulator.mjs`).
- **Clickable System Architecture Explorer:** Interactive 8-component topology (`APPLICATION`, `SERVER`, `LOAD BALANCER`, `DATABASE`, `JAVA RUNTIME`, `NETWORK COMPONENT`, `CONTAINER`, `MONITORING COMPONENT`) with dependency chips, failure symptoms, and linked HTML records (`search/architecture-explorer.mjs`).
- **Lexical Knowledge Search & Quality Gates:** Deterministic Python index builder (`scripts/build_search_index.py`), repository QA validator (`scripts/validate_repository.py`), Python unit tests, and Node ES-module tests.

## Technical Architecture

```mermaid
flowchart LR
    MD[Authoritative Markdown Corpus] --> IDX[Deterministic Python Index Builder]
    IDX --> JSON[search/knowledge-index.json]
    JSON --> PORTAL[Static HTML/CSS/ESM Portal]
    PORTAL --> READER[Sanitized HTML Topic Reader + Mermaid]
    PORTAL --> ANIM[SVG Animation Engine]
    PORTAL --> SIM[11-Stage Educational Simulator]
    PORTAL --> ARCH[Clickable Component Explorer]
    PORTAL --> GOAT[GOAT Guided Troubleshooting]
```

- **Zero backend runtime required for learning UI:** Served locally via `python -m http.server 8000 --bind 127.0.0.1` using vanilla ES modules, `marked`, `DOMPurify`, and `mermaid`.
- **Evidence integrity by design:** Separates `KNOWN_FACT`, `RECONSTRUCTED`, `SYNTHETIC`, `REAL`, and `UNVERIFIED` classifications; simulations never connect to live infrastructure.

## Verified Demonstrations

1. **Beginner-to-SRE JDK Learning Walk:** Switch between `Beginner / Fresher`, `Engineer`, and `Advanced / SRE` on the JDK Visual Journey and observe the depth transition from core terms to Ansible compliance gates.
2. **Animated HTTP 502 Propagation:** Launch `VISUAL LABS` -> `HTTP Request & Failure Propagation` -> `HTTP 502`, play/pause/step through the upstream refusal and gateway 502 response.
3. **Simulated JDK Drift Diagnosis:** Launch `TROUBLESHOOT` -> `Scenario Simulator` -> `JDK Version Drift`, activate simulated failure, collect simulated shell vs service evidence, reject unsafe package deletion, and validate simulated recovery.
4. **Clickable Architecture Inspection:** Launch `ARCHITECTURE`, click `JAVA RUNTIME` or `LOAD BALANCER`, inspect dependencies and symptoms, and jump directly into the formatted HTML knowledge topic.

## Screenshot Opportunities

- Hero & Home Dashboard (`HOME` in light and dark theme)
- 3-Card Learning Level Selector + JDK Concept Cards (`LEARN`)
- Animated SVG HTTP 502 Flow with narration & timeline (`VISUAL LABS`)
- 11-Stage Educational Simulator mid-investigation (`TROUBLESHOOT`)
- Clickable 8-Component Architecture Inspector (`ARCHITECTURE`)
- Sanitized HTML Topic Reader with rendered Mermaid diagram (`LEARN` topic view)

## Known Limitations

- **Local lexical search only:** Search uses keyword scoring over repository Markdown, not semantic embeddings or LLM retrieval.
- **No live infrastructure connectors:** External MCP/API connectors and real production incident evidence remain blocked/pending governance approval.
- **Incomplete domain coverage:** Interactive simulations and curated visual models currently focus on JDK drift and HTTP 500/502/503; other domains are browsable via the HTML Topic Reader.
- **Linux execution unverified:** Linux JDK commands and runbook steps remain illustrative pending testing in an approved non-production Linux host.

## Future AI Direction (Gated)

Future Release 2 aims to layer citation-grounded semantic retrieval and human-approved diagnostic workflows on top of a reviewed knowledge corpus and read-only evidence connectors, governed by [MASTER_EXECUTION_SYSTEM.md](../MASTER_EXECUTION_SYSTEM.md).
