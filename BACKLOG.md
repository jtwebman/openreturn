# OpenReturn Backlog

This backlog converts the current project docs, scaffolding, and baseline `2025Taxes` implementation into a build sequence we can execute one task at a time.

## Current State

Already started in this repo:

- product direction and MVP docs exist in `PLAN.md`, `MVP_SPEC.md`, `PACKS.md`, `CANONICAL_TAX_FACT_SCHEMA.md`, and `SUPPORTED_RETURN_MATRIX.md`
- workspace monorepo scaffold exists with `apps/desktop`, `packages/shared`, and `packages/storage`
- shared workspace types, schemas, and fixture validation exist in `packages/shared`
- migration-controlled SQLite bootstrap and rollback safety exist in `packages/storage`
- migration filenames now follow sortable timestamps instead of sequence numbers
- Electron app package exists but is still a placeholder

Reusable baseline in `/home/jt/projects/2025Taxes`:

- federal deterministic calculations for 1040, Schedule 1, Schedule C, Schedule 8812, and Form 8995
- Oregon deterministic calculations for OR-40 and OR-A
- PDF field mappings and form-filling behavior
- verification script with line-by-line cross-form checks
- real source documents and fixtures for one complete filed return
- bank statement ingestion script and categorized spending database

What is not built yet:

- core engine package
- forms package and pack loader
- extraction pipeline
- desktop UI
- MCP server
- automated regression test suite in the new repo

## Working Rules

- keep the first supported slice narrow: one tax year, one federal path, one Oregon path
- port working logic before redesigning it
- every support claim needs fixtures and deterministic tests
- storage and migration safety come before convenience features
- finish tasks in order unless a later task is clearly unblocked and lower risk

## Status Legend

- `done`: materially present in this repo
- `started`: partially scaffolded, not usable
- `todo`: not started here yet

## Ordered Backlog

### Foundation

1. `done` Project docs and scope alignment
   Acceptance criteria:

- mission, MVP, support model, pack model, and workspace model are documented
- repo README explains the baseline and target architecture

2. `started` Repo scaffolding and package boundaries
   Acceptance criteria:

- workspace packages are wired under the root workspace config
- root `typecheck` succeeds cleanly
- package responsibilities are explicit enough to add new packages without rework
  Notes:
- current packages exist, but more packages are still missing

3. `todo` Add missing core packages
   Acceptance criteria:

- create `packages/core-engine`
- create `packages/forms`
- create `packages/extractors`
- create `packages/mcp-server`
- decide whether `packages/chat` is needed for MVP or deferred
  Dependencies:
- 2

4. `done` Harden shared workspace model
   Acceptance criteria:

- `packages/shared` exports complete typed records for workspace, people, businesses, returns, documents, facts, observations, issues, artifacts, and installed packs
- Zod schemas cover the same surface as the types
- schema gaps and naming mismatches are removed
- one fixture can be parsed end to end by the schema
  Dependencies:
- 2

5. `done` Implement migration-controlled workspace storage
   Acceptance criteria:

- SQLite database can be created from migrations
- schema version is stored and read on startup
- backup-before-migrate flow exists
- migration failure leaves the original workspace intact
- a smoke test proves create, migrate, and restore behavior
  Dependencies:
- 4

6. `todo` Define local workspace filesystem layout
   Acceptance criteria:

- specify where DB, documents, artifacts, logs, and backups live
- create helpers for workspace bootstrap and path resolution
- document password/encryption placeholders even if encryption is not fully shipped yet
  Dependencies:
- 5

7. `todo` Build storage repositories for core records
   Acceptance criteria:

- CRUD adapters exist for people, businesses, returns, documents, facts, observations, issues, and artifacts
- repository layer returns shared package types
- basic round-trip tests exist
  Dependencies:
- 5

### Baseline Extraction

8. `todo` Inventory and map `2025Taxes` assets into the new architecture
   Acceptance criteria:

- list each reusable script, form, fixture, and source doc from `/home/jt/projects/2025Taxes`
- map each asset to its destination package in this repo
- identify what stays fixture-only versus production code
- identify known hardcoded assumptions that must be removed during porting
  Dependencies:
- 3

9. `todo` Extract canonical MVP fixture set from `2025Taxes`
   Acceptance criteria:

- create sanitized or local-only fixture structure for the first supported return
- capture expected normalized facts
- capture expected deterministic outputs
- capture expected filled artifacts or artifact checksums where practical
  Dependencies:
- 8

10. `todo` Port independent verification logic into automated tests
    Acceptance criteria:

- the new repo has test cases derived from `verify_math.py`
- cross-form assertions survive the port
- tests run without depending on ad hoc manual scripts
  Dependencies:
- 9

### Packs And Form Infrastructure

11. `todo` Implement pack manifest types and validation
    Acceptance criteria:

- manifest schema exists in code
- pack trust level, compatibility, tax years, jurisdictions, capabilities, and exclusions are machine-readable
- validation catches missing files and malformed manifest fields
  Dependencies:
- 4

12. `todo` Create first official federal core pack scaffold
    Acceptance criteria:

- pack folder exists with manifest, README, fixtures, and tests
- declares 2025 federal support surface explicitly
- exclusions are documented in machine-readable form
  Dependencies:
- 11

13. `todo` Create first official Oregon pack scaffold
    Acceptance criteria:

- pack folder exists with manifest, README, fixtures, and tests
- declares 2025 Oregon support surface explicitly
- dependencies on federal facts and forms are explicit
  Dependencies:
- 11

14. `todo` Build PDF form metadata and field mapping model
    Acceptance criteria:

- represent source PDF path, field names, line mappings, field metadata, and instructions refs
- support odd field structures like unnamed child widgets
- provide a validator that checks declared field names against the real PDF
  Dependencies:
- 11

15. `todo` Port federal PDF mappings into pack format
    Acceptance criteria:

- 1040, Schedule 1, Schedule C, Schedule 8812, and 8995 mappings are represented in the new pack format
- instructions references exist for each supported form
- mapping tests validate field coverage for the promised slice
  Dependencies:
- 12
- 14

16. `todo` Port Oregon PDF mappings into pack format
    Acceptance criteria:

- OR-40 and OR-A mappings are represented in the new pack format
- special Oregon field handling is encoded in a maintainable way
- mapping tests validate field coverage for the promised slice
  Dependencies:
- 13
- 14

### Deterministic Engine

17. `todo` Scaffold `packages/core-engine`
    Acceptance criteria:

- define engine input and output contracts
- define support decision API
- define calculation report shape
- expose deterministic calculation entry points independent of UI
  Dependencies:
- 4
- 11

18. `todo` Port support-boundary decision logic for the first slice
    Acceptance criteria:

- engine can mark a return as supported, partial, conditional, or rejected
- rejection reasons are machine-readable and user-facing
- unsupported scenarios in the baseline fixture are explicit, not silent
  Dependencies:
- 17

19. `todo` Port federal normalized fact model for W-2 and simple interest
    Acceptance criteria:

- engine accepts normalized facts for wages, withholding, interest, filing status, dependents, and business basics
- source-specific hardcoding from `tax_data.json` is removed from runtime logic
- one federal fixture loads through the model
  Dependencies:
- 17
- 9

20. `todo` Port federal 1040 deterministic calculations
    Acceptance criteria:

- reproduce the first supported 1040 outputs from the baseline fixture
- calculations are driven by facts, not hardcoded taxpayer identity
- tests cover line-level expectations
  Dependencies:
- 19
- 10

21. `todo` Port Schedule 1 and Schedule C calculations
    Acceptance criteria:

- schedule outputs match the baseline fixture
- business expense assumptions are expressed as facts or rules
- cross-form tests prove Schedule C to Schedule 1 to 1040 flow
  Dependencies:
- 20

22. `todo` Port Schedule 8812 and Form 8995 calculations
    Acceptance criteria:

- child tax credit and QBI results match the baseline fixture
- cross-form tests prove outputs feed the 1040 correctly
- carryforward handling is explicit where relevant
  Dependencies:
- 20

23. `todo` Port Oregon OR-40 and OR-A calculations
    Acceptance criteria:

- Oregon outputs match the baseline fixture
- dependence on federal values is explicit
- Oregon-specific rules from the audit notes are covered by tests
  Dependencies:
- 20
- 21
- 22

24. `todo` Build calculation report and issue emission
    Acceptance criteria:

- engine emits resolved values plus issues/warnings/review recommendations
- downstream UI can display provenance and affected lines
- support-boundary failures surface as first-class issues
  Dependencies:
- 18
- 23

### Import, Extraction, And Facts

25. `todo` Scaffold `packages/extractors`
    Acceptance criteria:

- define extractor interfaces for source documents
- define extraction output format as observations plus proposed facts
- support non-AI and AI-backed extractors behind the same contract
  Dependencies:
- 4

26. `todo` Implement document import pipeline
    Acceptance criteria:

- imported documents are copied into the workspace
- SHA-256, page count, and metadata are recorded
- document rows are created in storage
  Dependencies:
- 6
- 7

27. `todo` Add first deterministic or rule-based document parsers
    Acceptance criteria:

- at minimum, W-2 and 1099-INT have an extraction path for the first slice
- extraction results land as observations plus proposed facts
- failures are recorded without corrupting facts
  Dependencies:
- 25
- 26

28. `todo` Add fact resolution workflow
    Acceptance criteria:

- facts can be created from extraction, edited by the user, and confirmed
- provenance survives edits
- confidence and source strategy are preserved
  Dependencies:
- 7
- 27

29. `todo` Defer AI provider integration behind a stable contract
    Acceptance criteria:

- provider config format exists
- extraction/explanation entry points support BYO key later
- core MVP still works in non-AI mode
  Dependencies:
- 25

### PDF Generation And Outputs

30. `todo` Build PDF fill runtime in the new repo
    Acceptance criteria:

- form filler can resolve values from engine outputs plus pack mappings
- supports checkbox/radio/text handling needed by the first slice
- supports Oregon-style edge cases without one-off script sprawl
  Dependencies:
- 15
- 16
- 23

31. `todo` Generate filled PDF artifacts from a workspace return
    Acceptance criteria:

- engine output and pack mappings produce filled federal and Oregon PDFs
- artifacts are written into the workspace and indexed in storage
- regression tests compare key field values against expectations
  Dependencies:
- 30

32. `todo` Build export bundle generation
    Acceptance criteria:

- export can collect filled PDFs plus a review summary
- output artifact records are stored
- export works with no backend service
  Dependencies:
- 31

### Desktop App

33. `todo` Bootstrap usable Electron app shell
    Acceptance criteria:

- app launches a window
- supports create workspace and open workspace flows
- startup runs compatibility and migration checks before opening data
  Dependencies:
- 5
- 6

34. `todo` Add recent workspaces and workspace bootstrap UI
    Acceptance criteria:

- recent workspaces list exists
- user can create a new workspace with local folder setup
- failure states for invalid or incompatible workspaces are handled
  Dependencies:
- 33

35. `todo` Add people and household manager
    Acceptance criteria:

- create and edit people, spouse, dependents, and relationships
- data persists through the storage layer
- supports the first return slice without hardcoded household data
  Dependencies:
- 7
- 34

36. `todo` Add return dashboard and support-status view
    Acceptance criteria:

- create a return for a supported tax year
- display installed packs, support decision, and outstanding issues
- return context persists locally
  Dependencies:
- 18
- 35

37. `todo` Add document import UI
    Acceptance criteria:

- import source docs from the desktop app
- show parse status and basic metadata
- imported documents attach to a return
  Dependencies:
- 26
- 36

38. `todo` Add extracted facts review and edit UI
    Acceptance criteria:

- show facts, observations, provenance, confidence, and status
- allow manual edits and confirmations
- unresolved conflicts are visible
  Dependencies:
- 28
- 37

39. `todo` Add draft calculation and issues UI
    Acceptance criteria:

- user can run draft calculation from reviewed facts
- issues and review recommendations are shown clearly
- unsupported returns are rejected with reasons
  Dependencies:
- 24
- 38

40. `todo` Add draft forms and export UI
    Acceptance criteria:

- user can preview generated artifacts
- user can export the review packet locally
- output state is persisted in the workspace
  Dependencies:
- 32
- 39

41. `todo` Add AI settings screen
    Acceptance criteria:

- user can store provider settings locally
- no hosted project account is required
- the app remains functional without an AI key
  Dependencies:
- 29
- 34

### MCP And Automation

42. `todo` Scaffold local MCP server package
    Acceptance criteria:

- MCP package can open the same workspace format as desktop
- startup respects the same migration and compatibility rules
- command surface is separated from UI code
  Dependencies:
- 3
- 7

43. `todo` Add MVP MCP tools
    Acceptance criteria:

- tools exist for workspace open, document import, fact inspection, calculation, validation, and PDF generation
- tools operate on real local structured data
- unsupported actions fail with clear messages
  Dependencies:
- 42
- 24
- 31

44. `todo` Add pack authoring MCP helpers
    Acceptance criteria:

- scaffold pack
- inspect PDF fields
- validate mappings
- run fixture tests
  Dependencies:
- 11
- 14
- 42

### Release And Contributor Readiness

45. `todo` Add test runners and CI-level quality gates
    Acceptance criteria:

- typecheck, unit tests, fixture tests, and pack validation can run consistently
- failing deterministic regressions block changes
- contributor setup is documented
  Dependencies:
- 10
- 31

46. `todo` Add desktop packaging and safe-update strategy
    Acceptance criteria:

- local packaging works for contributors
- release notes document how old app versions and migrated workspaces are handled
- upgrade failure path is tested at least once
  Dependencies:
- 33

47. `todo` Write contributor docs for adding a form or pack
    Acceptance criteria:

- docs explain pack structure, validation, fixtures, and exclusions
- docs explain how to port a form from the baseline project
- one new contributor should be able to add a pack without reverse-engineering the repo
  Dependencies:
- 11
- 44

## Recommended First Execution Queue

If we want to build this one task at a time with the least churn, start here:

1. Task 4: Harden shared workspace model
2. Task 5: Implement migration-controlled workspace storage
3. Task 8: Inventory and map `2025Taxes` assets
4. Task 9: Extract canonical MVP fixture set
5. Task 10: Port independent verification logic into automated tests
6. Task 11: Implement pack manifest types and validation
7. Task 17: Scaffold `packages/core-engine`
8. Task 19: Port federal normalized fact model for W-2 and simple interest
9. Task 20: Port federal 1040 deterministic calculations
10. Task 33: Bootstrap usable Electron app shell

## First Task To Start Now

Task 4 is the right next move.

Reason:

- `packages/shared` already exists and is partially implemented
- `packages/storage`, engine work, extraction, and UI all depend on stable shared contracts
- there are visible gaps already, so finishing this now will reduce churn everywhere else

Definition of done for the immediate next task:

- finish the shared type surface
- finish the matching Zod schema surface
- add one fixture parse test or validation script against the schema
