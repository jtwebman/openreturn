# OpenReturn - Supported Return Strategy

## Purpose

Define how support should be expressed in the new local-first open source product.

This document is intentionally less about one narrow Oregon MVP and more about how the project should model support boundaries as contributors add more packs.

## Support Model

Support should be determined by installed packs plus deterministic engine capability.

A return is only `Supported` when all required pieces exist for that filing scenario:

- return intake rules
- normalized fact coverage
- deterministic calculations
- form mappings
- validation checks
- regression fixtures

If any of those are missing, the return is not supported.

## Decision Outcomes

- `Supported`: end-to-end prep path is implemented and tested
- `Partial`: some forms or helpers exist, but not enough for safe full-return preparation
- `Conditional`: supported only if specific narrow conditions are true
- `Rejected`: not supported by installed packs or engine logic

## What Must Be Explicit In Code

Support must be machine-readable.

Each pack should declare:

- supported tax years
- supported jurisdictions
- supported filing statuses
- supported document types
- supported forms
- supported credits and deductions
- known exclusions
- test coverage references

## Initial Project Policy

For the first desktop MVP:

- choose one tax year only
- choose one federal return path
- choose one initial state pack only
- reject complex returns early
- prefer a small trustworthy support surface over broad but fragile claims

## Example Capability Matrix Shape

The implementation should eventually express support in a structure like this:

| Capability                                    | Example                                         | Outcome     |
| --------------------------------------------- | ----------------------------------------------- | ----------- |
| Tax year pack installed                       | 2025 federal core                               | Supported   |
| Filing status not implemented                 | Head of Household without rules                 | Rejected    |
| Form mapping missing                          | state return calc exists but PDF map missing    | Partial     |
| Extraction missing but manual entry available | 1099-INT facts supported, extractor not shipped | Conditional |
| Rules exist with tests                        | W-2 wages on supported 1040 slice               | Supported   |
| Scenario exceeds support boundary             | multi-state mover return                        | Rejected    |

## Rejection Rules

The product should reject a scenario when:

- the required jurisdiction pack is not installed
- the tax year is not supported
- the filing status is unsupported
- required forms or schedules are missing
- engine logic is incomplete
- PDF mappings are incomplete for promised outputs
- regression coverage is missing for that scenario

## Contributor Rule

No new support claim should be merged unless the pack includes:

- fixtures
- deterministic tests
- declared exclusions
- user-facing rejection reasons where needed

## UX Rule

The app should never imply "supported" based only on AI extraction or a partially filled form.

Support is a deterministic claim backed by code and tests.
