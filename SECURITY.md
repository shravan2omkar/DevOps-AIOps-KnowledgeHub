# Security Policy

## Reporting a vulnerability

Do not include secrets or sensitive operational details in public issues.

For a repository vulnerability or unsafe automation concern:

1. Use GitHub private security advisories if enabled.
2. Otherwise contact the repository owner through a private channel.
3. Describe impact, affected files, reproduction steps, and recommended mitigation.

## Sensitive-content rules

Do not commit:

- Passwords or API keys
- Tokens or private keys
- Customer or employee information
- Real private hostnames or internal URLs without authorization
- Certificates or credential-bearing configuration
- Unredacted screenshots or monitoring exports

## Automation boundary

Release 1 must not contain autonomous production mutation. Examples that mutate production require:

- Preconditions
- Explicit approval
- Human confirmation
- Validation
- Rollback or stop conditions
- Audit logging
