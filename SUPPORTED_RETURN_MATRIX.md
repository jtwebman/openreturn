# FixingTaxPrep - Supported Return Matrix

## Purpose

Define exactly which returns the first MVP supports, which returns it rejects, and where the boundary is uncertain enough that the product should stop and ask for clarification.

This matrix is for the first end-to-end build slice, not the final product scope.

## Decision Outcomes

- `Supported`: allow the user into the guided prep flow
- `Conditional`: allow only if the user confirms additional details and no unsupported facts are found
- `Rejected`: stop early and explain why this return is out of scope

## First Build Slice

The first fully supported return is:

- tax year: single selected tax year
- filing status: Single
- residence: full-year Oregon resident
- federal return: Form 1040
- state return: Oregon resident return
- income: W-2 and 1099-INT only
- deductions: standard deduction or simple mortgage-interest/property-tax itemized case
- credits: Child Tax Credit only if it fits straightforward rules
- self-employment: not in the first build slice

MFJ and simple Schedule C remain planned MVP scope, but they should not be treated as fully supported until the first slice is working end to end.

## Support Matrix

| Category | Case | Outcome | Notes |
|---|---|---|---|
| Tax year | One selected supported year | Supported | Start with one year only to keep forms and rules stable |
| Tax year | Any other year | Rejected | Do not silently map forms across years |
| Filing status | Single | Supported | First end-to-end supported case |
| Filing status | Married Filing Jointly | Conditional | Planned next; allow only when MFJ logic is implemented and tested |
| Filing status | Married Filing Separately | Rejected | Adds complexity and edge cases early |
| Filing status | Head of Household | Rejected | Defer until dependency and support logic are stronger |
| Filing status | Qualifying Surviving Spouse | Rejected | Low-volume but support-heavy edge case |
| Residency | Full-year Oregon resident | Supported | Core state slice |
| Residency | Part-year Oregon resident | Rejected | Requires more state allocation logic |
| Residency | Nonresident Oregon return | Rejected | Out of first-state scope |
| Residency | Multi-state resident or mover | Rejected | Reject during onboarding |
| Dependency | No dependents | Supported | Simplest case |
| Dependency | Straightforward Child Tax Credit dependent | Conditional | Allow only if dependency answers fit narrow rules |
| Dependency | Shared custody or unclear dependency | Rejected | Too much ambiguity for first slice |
| Income | W-2 wages | Supported | Core input path |
| Income | 1099-INT | Supported | Core input path |
| Income | Bank statements used as deduction or income hints only | Conditional | Use for prompts and checks, not as sole source of tax reporting |
| Income | 1099-DIV | Rejected | Add later with broader investment support |
| Income | 1099-B / capital gains | Rejected | Explicitly out of scope |
| Income | K-1 | Rejected | Explicitly out of scope |
| Income | Foreign income | Rejected | Explicitly out of scope |
| Income | Unemployment, Social Security, retirement distributions | Rejected | Add only after dedicated rules and tests exist |
| Income | Self-employment Schedule C | Rejected | Planned later, not first build slice |
| Deductions | Standard deduction | Supported | Default happy path |
| Deductions | Mortgage interest from 1098 | Conditional | Allowed only in straightforward itemized cases |
| Deductions | Property tax in straightforward itemized case | Conditional | Allowed only if data is clear and SALT handling is simple |
| Deductions | Charitable deductions | Rejected | Add after stronger itemized support |
| Deductions | Medical deductions | Rejected | Threshold logic plus substantiation adds complexity |
| Deductions | Business deductions from bank statements | Rejected | Relevant only when Schedule C is in scope |
| Credits | Child Tax Credit | Conditional | Support only for narrow, well-tested cases |
| Credits | Earned Income Credit | Rejected | High-complexity support burden |
| Credits | Education credits | Rejected | Requires more forms and edge-case handling |
| Documents | W-2 | Supported | Required for W-2 income path |
| Documents | 1099-INT | Supported | Required when interest income exists |
| Documents | 1098 | Conditional | Required when mortgage-interest deduction is claimed |
| Documents | Prior-year return | Conditional | Helpful for context, not a required input |
| Documents | Bank statements | Conditional | Optional support signal, not required for first slice |
| Output | Guided prep flow | Supported | Core product behavior |
| Output | Draft federal return summary | Supported | Deterministic output required |
| Output | Draft Oregon return summary | Supported | Deterministic output required |
| Output | Ready-to-print PDFs | Conditional | Allow when PDF generation is stable enough |
| Output | E-file | Rejected | Later phase only |

## Onboarding Rejection Rules

Reject the return immediately if the user indicates any of the following:

- moved between states during the tax year
- has investment sales or brokerage statements
- has K-1 income
- has rental income
- has foreign income
- wants to file MFS, HOH, or another unsupported filing status
- has self-employment income in the first build slice
- needs an amended return

## Clarification Rules

Pause and ask follow-up questions instead of proceeding silently when:

- dependency status is unclear
- mortgage-interest deduction is present but itemized support is uncertain
- bank statement signals suggest income or deductions not reflected in uploaded forms
- extracted document values conflict with each other
- the product cannot tell whether the return is still inside the supported boundary

If clarification still leaves uncertainty, reject rather than guess.

## Implementation Notes

- The matrix should exist in code as explicit rules, not vague product copy.
- Each rejection should return a specific user-facing reason.
- Each conditional path should have a clear trigger and fallback behavior.
- Support should expand only when new cases have deterministic logic and regression coverage.
