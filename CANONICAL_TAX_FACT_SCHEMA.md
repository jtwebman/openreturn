# OpenReturn - Return Workspace Model

## Purpose

Define the target workspace-model direction for the local-first open source product.

This is not meant to force a greenfield schema rewrite before implementation starts.

The implementation should begin from the working code, files, and data structures in `/home/jt/projects/2025Taxes`, then evolve them into a cleaner shared workspace model over time.

The workspace model should eventually describe the full local workspace needed by:

- the desktop app
- the deterministic engine
- local storage
- PDF generation
- AI guidance
- MCP tools

## Design Goals

- one shared model across UI, engine, and MCP
- local-first and serializable
- provenance for every important value
- deterministic and AI-assisted steps coexist without confusion
- easy to extend with new forms, states, and document types
- practical migration from the existing `2025Taxes` implementation

## Starting Point

Use `/home/jt/projects/2025Taxes` as the implementation baseline for:

- tax data structures that already work
- PDF form-filling flows
- verification logic
- document artifacts and fixtures

The goal is to normalize and harden these over time, not to freeze a final schema before migration work begins.

## Top-Level Entities

The workspace should include:

- workspace metadata
- reusable people records
- reusable business records
- household relationship records
- one or more returns
- taxpayer/dependent entities
- documents and extracted artifacts
- facts and observations
- issues and support-boundary signals
- generated outputs
- installed packs and capabilities

## Workspace

A workspace is the local container stored on disk for one user or household.

Suggested fields:

- `workspace_id`
- `created_at`
- `updated_at`
- `encryption_version`
- `default_tax_year`
- `installed_pack_ids`

The workspace should be able to hold data across many years for the same household.

## People Store

The workspace should include reusable people records rather than copying identity data into each return.

Examples:

- primary taxpayer
- current spouse
- former spouse
- children
- other dependents

Suggested fields:

- `person_id`
- `legal_name`
- `preferred_name`
- `date_of_birth`
- `ssn_or_tin`
- `email`
- `phone`
- `addresses`
- `notes`

The model should support multiple spouse relationships over time instead of assuming one permanent spouse record.

## Relationship Store

Household relationships should be explicit and time-aware.

Examples:

- married
- divorced
- parent_of
- dependent_of

Suggested fields:

- `relationship_id`
- `person_a_id`
- `person_b_id`
- `relationship_type`
- `start_date`
- `end_date`
- `notes`

## Business Store

The workspace should support reusable business and organization records for current and future filing scenarios.

Examples:

- sole proprietorship
- LLC
- employer
- payer
- bank

Suggested fields:

- `business_id`
- `legal_name`
- `doing_business_as`
- `ein`
- `business_type`
- `addresses`
- `contact_methods`
- `notes`

## Return Context

A return context identifies one tax return being prepared inside the workspace.

Suggested fields:

- `return_id`
- `tax_year`
- `jurisdictions`
- `filing_status`
- `residency_status`
- `support_status`
- `active_pack_ids`

## Tax Fact Model

A fact is still the canonical normalized statement used by the engine.

Examples:

- taxpayer name
- W-2 box 1 wages
- filing status
- federal adjusted gross income
- state taxable income
- unsupported scenario signal

Each fact should include:

- stable id
- return id
- category
- topic
- label
- typed value
- normalized value
- confidence
- resolution status
- provenance references
- downstream effects

## Observation Model

Observations are source-specific evidence for facts.

Observation kinds should include:

- document extraction
- user input
- user edit
- computed result
- inference
- imported data

Observations must preserve the original source even after the fact is edited or confirmed.

## Document Model

The canonical model should explicitly represent documents, not only facts derived from them.

Suggested document fields:

- `document_id`
- `return_id`
- `document_type`
- `source_entity_id`
- `local_file_path`
- `sha256`
- `page_count`
- `imported_at`
- `parse_status`

This is necessary for:

- provenance
- re-extraction
- UI previews
- MCP document operations

## Issue Model

The workspace should track unresolved issues separately from facts.

Suggested issue types:

- missing data
- unsupported scenario
- extraction conflict
- validation failure
- review recommendation

Each issue should include:

- severity
- explanation
- blocking status
- linked facts or documents
- suggested user action

## Output Artifact Model

Generated outputs should be tracked as first-class artifacts.

Examples:

- filled PDF
- calculation report
- export bundle
- review summary

Suggested fields:

- `artifact_id`
- `return_id`
- `artifact_type`
- `local_file_path`
- `generated_at`
- `source_fact_ids`

## Pack Metadata

The canonical workspace should remember which packs influenced a return.

Suggested pack metadata:

- `pack_id`
- `version`
- `kind`
- `supported_tax_years`
- `supported_forms`
- `trust_level`

## Form Definition Metadata

The canonical model should support form-definition metadata used by packs.

Each form definition should be able to describe:

- `form_id`
- `tax_year`
- `jurisdiction`
- `pdf_path`
- `pdf_field_definitions`
- `field_instructions_path`
- `official_instruction_links`
- `line_mappings`
- `validation_rules`

This allows a form pack to be both machine-fillable and understandable to contributors.

This supports explainability and repeatability when rules evolve between releases.

## Versioning And Migration Rule

Because the desktop app stores long-lived local tax data, the workspace model must be versioned.

Minimum requirements:

- the workspace carries an explicit data/schema version
- app startup checks version compatibility before opening the workspace
- migrations are forward-only and checked into source control
- the app creates a backup before applying migrations
- failed migrations restore from backup or refuse startup without mutating the original data

When in doubt, preserve data and block startup rather than attempt a risky repair.

## Model Rule

The workspace model should stay stable enough that:

- desktop features can evolve independently from tax packs
- MCP tools can operate without UI-only state
- fixtures can be versioned and replayed in tests

## Implementation Note

The existing `TaxFact` and `Observation` model is still directionally right, but it should expand from the proven `2025Taxes` implementation into a broader workspace model instead of being treated as the entire system from day one.
