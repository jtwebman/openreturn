# OpenReturn - Pack Specification

## Purpose

Define how contributors and users add support for forms, jurisdictions, workflows, and extraction without changing the core app for every new tax scenario.

Packs are the extension mechanism for the project.

They should support three distinct use cases:

- private local experimentation
- community sharing outside the main repo
- reviewed official support in the main repo

## Pack Trust Levels

- `private`: local only, created or installed by a user for their own use
- `community`: shared publicly but not officially maintained by the project
- `official`: reviewed, tested, and maintained in the main project

The app and MCP server should show this trust level clearly. A pack being installable does not mean the project endorses it.

## Pack Goals

A pack should make it possible to add or modify support without rewriting unrelated core code.

Packs may include:

- forms
- schedules
- jurisdiction rules
- extractors
- explanation content
- interview/workflow steps
- fixtures and tests

## Pack Structure

Suggested pack layout:

```text
pack/
  pack.json
  README.md
  forms/
  instructions/
  rules/
  fixtures/
  tests/
```

## Pack Manifest

Each pack should declare:

- `pack_id`
- `name`
- `version`
- `trust_level`
- `kind`
- `supported_tax_years`
- `supported_jurisdictions`
- `dependencies`
- `forms`
- `document_types`
- `capabilities`

## Form Definition

A pack can contain multiple forms.

Each form definition should include:

- form id
- tax year
- jurisdiction
- source PDF location
- fillable PDF field names
- line-to-field mappings
- calculation dependencies
- validation rules
- output artifact metadata

The important design rule is that the pack must know the real fillable field names in the source PDF, not only human-readable line names.

## Field Metadata

Each fillable PDF field should have contributor-facing metadata.

Recommended field metadata:

- `field_name`
- `field_type`
- `label`
- `required`
- `source_line`
- `value_type`
- `formatting_rules`
- `instructions_ref`

## Instructions Files

Every form should have human-readable instructions metadata.

This can live in Markdown and should explain:

- what each named PDF field is for
- how the value is determined
- which tax line or fact it maps to
- what validations or conditions apply
- links to official filing instructions when useful

The goal is to make packs maintainable by engineers who did not create them.

## Official Instruction Sources

Packs may reference:

- IRS instructions
- state department of revenue instructions
- project-authored Markdown summaries

Project-authored summaries should not replace the official source entirely when a link is appropriate.

## Pack Validation

The app and MCP server should support validating packs before use.

Validation should check:

- manifest completeness
- required files exist
- PDF paths resolve
- named PDF fields exist in the source PDF
- line mappings are well-formed
- instructions references resolve
- tests and fixtures run

Pack validation should use real app/runtime versions so a pack can declare compatibility with specific schema or engine versions.

## MCP Support

MCP should eventually support pack workflows such as:

- create pack scaffold
- inspect PDF field names
- add form metadata
- propose field-to-fact mappings
- preview resolved field values from a local return
- validate pack
- run fixtures
- install local pack
- export pack for sharing

This lets a user use their own AI to draft a pack locally while still forcing the result through deterministic validation.

## Mapping Boundary

The system should separate mapping logic from live taxpayer values.

Recommended model:

- packs define field metadata and mapping rules
- AI may help interpret a field and suggest the correct canonical fact
- MCP resolves the actual value from the local workspace
- the fill pipeline writes the resolved value into the PDF

This means the AI does not need to "know" all of the taxpayer's actual values in order to help build or repair a form pack.

## Review Policy

For `official` packs, a pull request should require:

- manifest metadata
- complete form definitions
- instructions coverage
- fixtures
- deterministic tests
- explicit exclusions and known limits
- declared compatibility with supported app/engine versions

## Design Constraint

AI may help author a pack, but AI does not make the pack trustworthy by itself.

Only validation, fixtures, deterministic tests, and human review can move a pack toward official support.
