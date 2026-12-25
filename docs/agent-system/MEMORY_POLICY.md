# Agent Memory Policy

## Memory tiers

### Session memory

Store temporary, task-specific context:

- current goal
- active incident time range
- evidence inventory
- hypotheses and unknowns
- plan progress
- user decisions

Do not store secrets or customer data.

### Repository memory

Store verified, reusable project facts:

- governance conventions
- build and QA commands
- evidence standards
- known tested behavior
- architecture decisions
- file locations

Update only from completed and validated work.

### User memory

Store stable personal preferences:

- preferred output detail
- recurring workflow preferences
- approved tool conventions

Do not store credentials or sensitive personal information.

## Memory write rules

- prefer updating an existing fact over creating duplicates
- label source and validation date
- remove stale or contradicted facts
- never promote a hypothesis to a confirmed fact
- never store an unredacted screenshot or secret

## Verification

Before treating memory as fact:

1. Confirm it against repository evidence or user-approved instructions.
2. Check whether it was changed since it was recorded.
3. State the residual uncertainty when evidence is incomplete.
