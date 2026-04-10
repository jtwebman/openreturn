# OpenReturn

Open source, local-first tax prep software with deterministic calculations and migration-controlled workspace storage.

The product direction is:

- desktop-first with Electron
- shared core logic for future desktop, CLI, MCP, and possible mobile clients
- bring your own AI key
- deterministic tax math and PDF filling
- local encrypted workspace storage
- pack-based form and jurisdiction support

## Contributing

Contributions are welcome, but correctness matters more than speed.

- start with [CONTRIBUTING.md](/home/jt/projects/OpenReturn/CONTRIBUTING.md)
- prefer narrow, test-backed changes over large redesigns
- keep storage safety and deterministic tax math ahead of convenience features
- run `npm run format:test`, `npm run lint`, `npm run typecheck`, and `npm test` before opening a PR

## CPA Review Wanted

We want help from CPAs, enrolled agents, and experienced tax preparers.

Useful review areas:

- support boundaries and unsupported scenarios
- deterministic math and line-level form expectations
- PDF field mappings and generated return outputs
- plain-language explanations for users who want to audit their own return instead of blindly trusting software or an AI answer

If you help audit the code, math, or supported filing flows, we would like to credit you in the app and repo with your permission.

## Starting Point

This repo is not starting from zero.

The implementation baseline is [`/home/jt/projects/2025Taxes`](/home/jt/projects/2025Taxes), which already contains:

- working federal and Oregon calculation logic
- PDF field-mapping and filling code
- verification scripts
- real-world fixtures and documents

The job of this repo is to extract that working logic into a cleaner open source architecture with versioned storage and safer app lifecycle rules.

## Workspace Layout

- `apps/desktop`: Electron shell
- `packages/shared`: shared workspace model and validation schemas
- `packages/storage`: storage and migration/versioning layer
- `PLAN.md`: product and architecture direction
- `MVP_SPEC.md`: initial implementation target
- `PACKS.md`: pack/plugin contract

## Current Toolchain

This repo is aligned to the current local environment:

- Node.js `24.12.0`
- npm `11.6.2`

Current package targets verified during setup:

- TypeScript `6.0.2`
- Zod `4.3.6`
- Electron `41.2.0`
- Electron Forge CLI `7.11.1`

## Safety Rules

- user data stays local by default
- workspace databases must be versioned
- migration files are timestamped as `YYMMDDHHMMSS_description.sql`
- upgrades must back up the database before migration
- app updates should keep the previous working app version until the new version is validated
- failed upgrades should restore the workspace backup and reopen the previous app version when possible

See [docs/MIGRATIONS.md](/home/jt/projects/OpenReturn/docs/MIGRATIONS.md) for the migration and upgrade model.

## Next Implementation Steps

1. Inventory reusable logic from `/home/jt/projects/2025Taxes`.
2. Build the first migration-controlled local workspace database.
3. Port one narrow end-to-end return flow into shared packages.
4. Add desktop workflow and MCP entry points on top of the same core.
