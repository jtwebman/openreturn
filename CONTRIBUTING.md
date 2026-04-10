# Contributing To OpenReturn

OpenReturn is tax software. That means contributions need to optimize for correctness, traceability, and safe upgrades, not just speed.

## Principles

- keep the MVP slice narrow
- preserve deterministic behavior
- add or update tests with behavior changes
- do not weaken migration or backup safety to make development easier
- prefer small, reviewable PRs over broad rewrites

## Local Setup

1. Use Node.js `24.12.0` or newer and npm `11.6.2` or newer.
2. Run `npm install`.
3. Read [README.md](/home/jt/projects/OpenReturn/README.md), [PLAN.md](/home/jt/projects/OpenReturn/PLAN.md), and [BACKLOG.md](/home/jt/projects/OpenReturn/BACKLOG.md).

## Before Opening A PR

Run the full local validation set:

- `npm run format:test`
- `npm run lint`
- `npm run typecheck`
- `npm test`
- `npm run test:coverage`

If you touch the shared fixture or workspace schema, also run:

- `npm run validate:shared-fixture`

## Change Guidelines

- keep storage changes migration-controlled and forward-only
- preserve local-first behavior and avoid adding cloud dependencies by default
- when changing tax logic, include fixture-backed or line-level assertions
- when changing schemas, update both the types and the validation surface
- do not commit real taxpayer data or sensitive source documents

## Creating A Migration

When changing the workspace database schema:

- add a new SQL file under `packages/storage/migrations`
- name it `YYMMDDHHMMSS_description.sql`
- use lowercase snake case for the description segment
- never rename or edit an already-shipped migration unless the repo has not been shared yet
- keep migrations forward-only and idempotence-safe within a single application run

Example:

- `260409180000_initial_workspace.sql`
- `260410093000_add_workspace_settings.sql`

Migration checklist:

- add the schema change in a new timestamped SQL file
- keep the storage runtime responsible for recording migration history
- add or update a test that proves create, migrate, and failure behavior if the change affects upgrade safety
- run `npm test`, `npm run lint`, and `npm run typecheck`

## Good First Areas

- schema hardening and repository-layer tests
- migration and upgrade safety checks
- fixture sanitization and deterministic regression coverage
- pack manifests, field mappings, and form metadata
- documentation that reduces ambiguity for contributors and reviewers

## CPA And Tax Reviewer Help

We especially want review help from CPAs, enrolled agents, and experienced tax preparers.

High-value contributions include:

- reviewing supported and unsupported filing scenarios
- auditing deterministic calculations against forms and instructions
- checking PDF field mappings and generated outputs
- improving reviewer-facing explanations so users can audit their own returns when software or AI output is unclear

If you contribute meaningful review or audit work, we would be glad to credit you in the app and repository with your permission.
