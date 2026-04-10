# OpenReturn - Open Source MVP Spec

## MVP Goal

Ship the first usable version of a local-first open source tax prep desktop app.

The MVP should prove that a user can prepare a narrow supported return entirely on their own machine using:

- local document storage
- deterministic tax calculations
- PDF form filling
- optional AI assistance through the user's own API key
- clear provenance and editable extracted data

## Product Definition

The MVP is not a hosted website that stores tax returns.

The MVP is:

- an Electron desktop app
- a local encrypted workspace for returns and source documents
- reusable local identity and household records
- a deterministic tax engine
- a PDF form filling pipeline
- an extensible form/jurisdiction architecture
- an MCP server that can operate on the same local workspace

The MVP should reuse proven calculation and form-filling logic from `/home/jt/projects/2025Taxes` wherever practical rather than rewriting working tax behavior from scratch.

## Non-Goals For MVP

- cloud account system
- hosted return storage
- mandatory backend services
- first-party managed AI inference
- e-file
- support for every form or every state
- broad mobile support

## Core Promise

Prepare your own supported return locally, with software that explains the work, fills the forms, and keeps your data under your control.

## Primary Users

### End Users

People with straightforward tax situations who want free, transparent software instead of a hosted tax prep platform.

### Contributor Users

Engineers, tax nerds, and maintainers who want to:

- add forms
- add states
- improve extraction
- fix bugs
- build alternative interfaces

The MVP must serve both groups.

## Required MVP Capabilities

## Desktop App

- create/open a local tax workspace
- set a workspace password
- manage reusable person, spouse, dependent, and business records
- import PDF and image tax documents
- view extracted facts and provenance
- edit facts manually
- compute a draft return
- export filled PDFs

## Local Storage

- persist return data locally
- persist reusable household and business data locally
- persist source documents locally
- support workspace-level encryption for sensitive data
- avoid any requirement for vendor-hosted storage
- support schema-versioned SQLite migrations with backup and rollback behavior

## AI Integration

- allow users to configure their own API key and provider
- use AI only for extraction, explanation, and guided help
- let the product still function in a limited non-AI mode where possible

## Deterministic Engine

- compute supported return outputs from normalized facts
- reject unsupported cases clearly
- expose line-by-line dependencies where practical
- drive PDF filling from deterministic mappings

## Extensibility

- form support must be defined through stable contracts, not hardcoded UI branches everywhere
- jurisdiction logic must be registerable as packs/modules
- form definitions must support fillable PDF field names plus human-readable field instructions
- contributors must be able to add fixtures and regression tests without reverse-engineering the whole app

## MCP

- run against the same local workspace as the desktop app
- expose tools for document import, household data management, fact inspection, pack creation, calculation, validation, and PDF generation
- make it possible to drive the app from CLI or external AI tooling

The MCP layer should resolve real field values from local structured data so AI helpers do not need direct access to every filled value just to define mappings.

## Recommended First Supported Slice

The MVP should still start with one narrow supported slice, but the selection should be made for implementation speed, not because the whole project is meant to stay narrow forever.

Recommended slice:

- single tax year
- one federal 1040 path
- one state pack
- W-2 first
- simple interest income if it does not complicate the first cut too much
- no e-file

## User Workflow

1. Install the desktop app.
2. Create a workspace and password.
3. Create or confirm reusable household records for people and businesses.
4. Select the filing year and supported return pack.
5. Add an optional AI provider key.
6. Import source documents.
7. Run extraction.
8. Review extracted facts with provenance and confidence.
9. Edit or confirm facts.
10. Generate the draft return and issues list.
11. Export filled PDFs and a local review packet.

## Essential MVP Screens

- landing / recent workspaces
- create workspace
- people and household manager
- return dashboard
- document import
- extracted facts review
- issues / support boundary view
- draft forms / output view
- AI settings
- export

## Technical Requirements

## Shared Workspace Model

Use one shared workspace model for:

- household profiles
- business profiles
- documents
- facts
- observations
- outputs
- unresolved issues
- support-boundary decisions

This model should be extracted from the working patterns in `/home/jt/projects/2025Taxes` instead of being treated as a greenfield schema exercise.

## Migration Safety

The MVP must include safe local upgrade behavior.

Minimum requirements:

- schema version stored in the workspace database
- migration runner executed at app startup when needed
- automatic backup before migration
- rollback or restore-on-failure behavior
- startup refusal when the workspace cannot be migrated safely
- ability to keep using or reinstall the previous app version if a migration cannot complete safely

## Upgrade Safety

The MVP should preserve access to the user's data even when an app update fails.

Minimum requirements:

- keep the previous working app version available until the new version is validated
- do not permanently replace the old app before migration success
- relaunch or allow reinstall of the previous version if the new version cannot open the workspace safely

## Explainability

Each important value should answer:

- what is this value
- where did it come from
- who set it
- what does it affect
- what should the user verify

## Testability

The MVP needs regression fixtures for:

- document extraction samples
- household/return fixture snapshots
- normalized fact snapshots
- deterministic return outputs
- PDF line mappings

## Packaging Requirement

The app must be runnable locally by contributors without any production backend.

## MVP Success Criteria

The MVP is successful if:

- a user can prepare a supported return locally from start to draft PDF export
- no central service is required to store tax data
- AI usage is optional and user-supplied
- contributors can add at least one new form or rule without changing unrelated core code
- a private local pack can be created and validated without opening a pull request
- the same local workspace can be operated from both the desktop UI and MCP
- an older local workspace can be upgraded safely to the latest app version without silent data loss
