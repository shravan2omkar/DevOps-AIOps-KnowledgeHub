---
description: "Use when creating or modifying PowerShell scripts, bootstrap builders, automation, validation, or repository tooling."
applyTo:
  - "**/*.ps1"
---

# PowerShell Safety Rules

- Never overwrite reviewed content unless `-AllowOverwrite` is explicit.
- Prefer idempotent operations and no silent mutations.
- Validate paths, prerequisites, targets, and inputs before action.
- Use `ShouldProcess` for operations that change state when appropriate.
- Return meaningful exit codes.
- Never write or hardcode credentials or secrets.
- Include `WhatIf`, dry-run, or preview behavior for production-facing automation.
- Preserve evidence and print a concise outcome summary.
