# OpenReturn - Open Source Product Plan

## Mission

Build a free and open source tax preparation platform that helps people prepare their own returns without giving their private financial data to a tax prep company.

The product does not act as a paid preparer. It provides:

- a local workspace for tax documents and tax data
- deterministic tax calculation and PDF form filling
- optional AI-assisted extraction, explanation, and guidance
- clear provenance for every important value
- exportable outputs the user can review, print, or file themselves

The user remains responsible for reviewing and filing their return.

## Core Product Direction

The project should be built as a local-first desktop application.

### Primary Runtime

Electron desktop app.

Reasons:

- sensitive tax data stays on the user's machine
- we avoid building a hosted system for storing SSNs, income records, and tax documents
- local file system and SQLite are straightforward for offline-first workflows
- PDF generation and document management are easier in a desktop runtime
- bring-your-own-AI-key is a natural fit for a power-user and open-source audience

### Website Role

The website is for:

- project explanation
- documentation
- downloads
- donation links
- contributor onboarding

The website should not be the primary place where users prepare returns.

## Product Principles

### 1. Local First

User tax data, uploaded documents, extracted facts, and generated forms should live locally by default.

### 2. Bring Your Own AI Key

Users can connect their own model provider and API key for extraction, chat guidance, and document review.

The project should work without any hosted AI dependency controlled by us.

### 3. Deterministic Tax Logic

AI must not invent tax math.

Use code for:

- tax calculations
- support boundary decisions
- form mapping
- PDF filling
- validation checks

Use AI for:

- document extraction
- natural-language explanation
- issue spotting
- guided Q&A
- form completion assistance under deterministic constraints

### 4. Extensible By Contributors

The architecture must make it easy to add:

- new IRS forms
- new state returns
- new document extractors
- new validation rules
- new UI flows
- new MCP tools

Contributors should also be able to keep packs private on their own machines, share them independently, or upstream them as pull requests.

### 5. No Central Storage Of Private Returns

Do not make the project depend on a backend that stores return data.

If optional cloud features ever exist later, they must be additive and not required for core filing workflows.

### 6. User Control And Transparency

Every important number should show:

- where it came from
- whether it was extracted, entered, inferred, or computed
- which forms and lines it affects
- what the user should verify

## Recommended System Architecture

## Starting Point

Do not treat this as a greenfield rewrite of tax logic.

The implementation should start by extracting and adapting the proven work from `/home/jt/projects/2025Taxes`.

That project already contains valuable reference implementations for:

- deterministic tax calculations
- PDF form filling
- real return workflows
- verification logic
- fixtures and regression ideas

The goal is to migrate that knowledge and code into a cleaner open source architecture, not to discard working logic and re-specify everything from zero.

## Monorepo Shape

Use a workspace structure that separates core logic from UI shells.

Suggested packages:

- `apps/desktop`: Electron app
- `apps/web`: marketing/docs/download site
- `packages/core-engine`: tax return model, deterministic engine, support checks
- `packages/forms`: form definitions and PDF mappings
- `packages/extractors`: document extraction adapters and normalization
- `packages/storage`: local SQLite, file storage, encryption helpers
- `packages/chat`: AI orchestration and prompt contracts
- `packages/mcp-server`: MCP server exposing the local project workspace
- `packages/shared`: common schemas, types, and utilities

## Core Data Model

The product should use a local household workspace, not just a single return file.

The canonical structured store should include:

- reusable people and household records
- businesses and payer/payee records
- return context
- taxpayer and dependent entities
- documents and file references
- extracted and user-confirmed tax facts
- deterministic derived values
- issues, warnings, and support-boundary signals
- output artifacts such as filled PDFs

This lets the app reuse information across years instead of making the user re-enter identity and household details every season.

This model should be shared across:

- desktop UI
- tax engine
- PDF filler
- AI guidance layer
- MCP tools

Do not block implementation on finalizing every table and field up front. Start from the working structures in `/home/jt/projects/2025Taxes`, then harden and normalize them as they move into shared packages and migration-controlled storage.

## Plugin / Pack Model

The system should support extension packs with clear boundaries.

Recommended pack types:

- `form-pack`: form metadata, supported lines, fill mappings, validation logic
- `jurisdiction-pack`: state or federal rule registration
- `extractor-pack`: source document parsing and field extraction
- `explanation-pack`: user-facing explanation content for forms and lines
- `workflow-pack`: interview steps and guided prep flows

Each pack should declare:

- id
- version
- supported tax years
- dependencies
- forms and documents covered
- tests and sample fixtures

Each form definition inside a pack should be able to describe:

- the source PDF file location
- the fillable PDF field names
- line-to-field mappings
- instructions for what each field represents
- links or references to official filing instructions
- validations and eligibility rules

A pack can contain multiple forms, schedules, and supporting documents for one filing workflow.

Pack trust levels should be explicit:

- `private`: local only
- `community`: shared but not officially maintained
- `official`: reviewed and maintained in the main project

## Storage Model

Store all sensitive data locally.

Recommended local assets:

- encrypted household profile data
- encrypted SQLite database for normalized return data
- document files stored in a local app workspace
- generated PDFs in the same workspace
- local configuration for AI provider settings

Recommended logical stores inside the workspace:

- people store
- relationships and household store
- business store
- document store
- return store by tax year
- generated artifact store

## App Versioning And Database Migrations

The desktop app must support upgrades from older local versions without silently losing user data.

Required rules:

- every app release has an explicit schema/app version
- database migrations are ordered and repeatable
- upgrades run inside a controlled migration flow
- the app creates a backup before migrating
- if migration fails, the app restores the backup and does not continue startup on a half-migrated database
- if rollback cannot be guaranteed automatically, the app should stop and preserve both the original backup and failure logs
- app updates should keep the previous working app version available until the new version is proven healthy

Recommended migration model:

- SQLite schema version table
- forward migration files checked into source control
- migration code tested against snapshots from older app versions
- startup compatibility check before opening the workspace
- backup file created before applying migrations
- transaction-wrapped migrations where SQLite supports it
- post-migration validation before the app marks the workspace healthy

Operational rule:

- prefer refusing to open an incompatible workspace over risking corruption
- prefer backing up too often over trying to be clever
- do not auto-delete migration backups immediately
- if a migration fails, the app should remain on the previous working version or stop and require the previous version to be reinstalled rather than continuing with uncertain state

## Upgrade Safety

App upgrade and data migration should be treated as separate steps.

Required upgrade behavior:

- download or stage the new app version beside the current version
- keep the previous app build available during upgrade
- create workspace backups before any migration begins
- run migrations and startup validation using the new version
- only mark the new version active after migration and validation succeed
- if upgrade fails, restore the workspace backup and relaunch the previous working app version when possible

Design rule:

- no upgrade is complete until both the new app binary and the migrated workspace are healthy

This is more important than aggressive auto-update behavior. Users must not lose access to their local tax records because an app update went bad.

Recommended encryption model:

- user sets a workspace password
- derive an encryption key locally
- encrypt sensitive database fields and any locally cached secrets

Avoid promising security properties that are not implemented and audited. Start with "encrypted local workspace" only if the implementation is real and documented.

## MCP Direction

The desktop app should expose local tax-prep capabilities through MCP so users can drive the same project from:

- a CLI
- an AI desktop assistant
- an editor with MCP support
- automation scripts

The MCP server should expose tools such as:

- create or update a person profile
- create or update a business profile
- create return
- import documents
- list supported forms and jurisdictions
- create a form pack scaffold
- validate a form pack
- install a local pack
- list installed packs and trust levels
- extract tax facts from a document
- read and update return facts
- inspect PDF field definitions
- preview resolved values for mapped fields
- map canonical facts to form fields
- run validation
- generate filled PDFs
- explain a line item
- list unresolved issues

The MCP layer should operate on the same local workspace as the desktop app rather than duplicating business logic.

This should make it possible for a user to have their own AI generate a private form pack locally, test it through MCP, and optionally contribute it upstream later.

The important boundary is:

- AI can help interpret fields and propose mappings
- MCP resolves actual values from the local workspace
- the deterministic engine and fill pipeline write the PDF fields

This keeps sensitive values local and makes mapping logic reusable and testable.

## User Experience

## MVP User Flow

1. User downloads the desktop app.
2. User creates a local workspace and password.
3. User enters or imports household identity information that can be reused across years.
4. User selects tax year and jurisdiction pack(s).
5. User adds their own AI provider key if they want AI assistance.
6. User imports tax documents.
7. System extracts draft facts and marks confidence/provenance.
8. User confirms or edits facts.
9. Deterministic engine computes the return and support boundary.
10. Chat/help layer explains forms, missing items, and next steps.
11. System fills PDFs and exports a local filing packet.

## Initial Scope

The initial release should optimize for one strong end-to-end path, but the architecture must already assume broader contribution.

Recommended first supported path:

- one tax year
- federal Form 1040 path
- one state pack only
- straightforward W-2 focused returns
- deterministic PDF output
- local document extraction with BYOK AI

The exact first state matters less than designing the engine so additional states can be added cleanly.

## Governance And Sustainability

## Project Position

This should be framed publicly as:

- free and open source tax prep tooling
- user-controlled and privacy-preserving
- community-extensible
- not legal or tax advice
- not a substitute for a CPA in complex cases

## Funding

The product should remain free to use for preparation.

Possible support mechanisms:

- donations
- GitHub Sponsors
- grants
- fiscal sponsorship
- future nonprofit formation

Do not make core prep depend on paid hosted credits.

If token resale or managed AI usage ever exists later, treat it as an optional convenience layer, not the business model that defines the project.

## Entity Strategy

Do not block the product on entity formation.

Reasonable sequence:

1. build the open source project
2. attract contributors and validate real usage
3. add donations/sponsorship
4. evaluate nonprofit or fiscal sponsorship once there is real administrative need

## Near-Term Build Order

1. Inventory and extract reusable logic from `/home/jt/projects/2025Taxes`.
2. Rewrite this repo around the local-first open source direction.
3. Define the first migration-controlled workspace model around the proven existing logic.
4. Split the architecture into core engine, desktop shell, forms, storage, and MCP surfaces.
5. Define the pack/plugin contract for forms and jurisdictions.
6. Build app versioning and migration infrastructure before storing meaningful user data.
7. Ship one end-to-end desktop workflow for a narrow supported return.
8. Add contributor docs, fixtures, and tests so other engineers can add form support safely.
9. Expand federal forms and state packs incrementally.

## Immediate Repo Priorities

The next implementation work should produce:

- a root README with the new mission and constraints
- a migration plan from `/home/jt/projects/2025Taxes` into this repo
- a desktop app scaffold
- a shared core package for return/workspace models derived from existing working data
- a first local storage layer
- schema versioning and SQLite migration infrastructure
- a first form-pack interface
- a `PACKS.md` contract for private/community/official packs
- a first MCP server interface
- sample fixtures and regression tests for one supported return path
