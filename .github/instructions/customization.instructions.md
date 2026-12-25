---
description: "Use when creating or reviewing VS Code custom agents, prompts, instructions, skills, MCP configuration, memory, or lifecycle hooks."
applyTo:
  - ".github/agents/**"
  - ".github/prompts/**"
  - ".github/instructions/**"
  - ".github/skills/**"
  - ".github/hooks/**"
  - ".vscode/**"
---

# Agent Customization Rules

- One role per custom agent.
- Tool permissions must match the role.
- Agent descriptions must contain discovery keywords.
- Every prompt must have a single clear outcome.
- Agent prose must not grant capabilities absent from tools or hooks.
- Read-only agents must not receive edit or execute tools.
- Mutation-capable agents require approval, allowlist, rollback, validation, and audit boundaries.
- Never add external MCP or connector configuration without a documented read-only-first contract.
- Validate frontmatter fields and JSON syntax before completion.
- Do not duplicate repository governance inside every agent; reference source policy instead.
