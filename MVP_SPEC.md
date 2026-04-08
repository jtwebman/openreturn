# FixingTaxPrep - MVP Spec

## Product

Guided tax prep with built-in checks for straightforward federal + Oregon returns.

The MVP helps users do their own taxes by:

- extracting tax facts from W-2s, 1099s, 1098s, and optional bank statements
- walking them through a draft return step by step
- showing where each important number came from
- explaining what the number means
- flagging mistakes, missing items, and unsupported situations
- keeping the user in control of final confirmation

## Core Promise

Upload your W-2s, 1099s, and other core tax documents, then get walked through your return with explanations and built-in checks.

## Target User

The first target user is a straightforward Oregon filer who wants affordable help preparing their own return without relying on a black-box tax product.

Primary profile:

- Single or MFJ
- Oregon resident
- W-2 income
- 1099-INT
- 1098 mortgage interest
- Child Tax Credit if applicable
- standard deduction or straightforward itemized deduction
- optional one simple Schedule C in a later MVP slice, not day one

This user believes taxes are confusing, not impossible. They want help understanding what applies to them and confidence that they are not missing something obvious.

## Day-One Supported Scope

- tax year: one tax year only
- filing status: Single and MFJ
- jurisdiction: federal Form 1040 plus Oregon resident return
- income: W-2 and 1099-INT
- deductions and credits: standard deduction, straightforward itemized mortgage interest/property tax, Child Tax Credit
- documents: W-2, 1099-INT, 1098, optional bank statements, optional prior-year return
- outputs: guided prep flow, on-screen draft return summary, explanation views, issue list, ready-to-print draft PDFs if generation is available in time

## Explicitly Out Of Scope

- multi-state returns
- capital gains
- K-1s
- foreign income
- rentals
- amended returns
- e-file
- payroll compliance
- business depreciation
- entity returns
- unsupported edge cases hidden behind a "continue anyway" flow

Unsupported returns should be rejected early and clearly.

## User Workflow

1. User starts a return and selects filing status and state.
2. System checks basic support eligibility before document upload continues.
3. User uploads W-2s, 1099-INTs, 1098s, and optional bank statements or prior-year return.
4. System extracts tax facts and stores each fact with provenance and confidence.
5. System generates a draft federal + Oregon return from deterministic rules.
6. System walks the user through the return section by section and asks for confirmation or corrections on important values.
7. System reruns calculations and shows updated outputs immediately.
8. System presents guidance and checks during preparation:
   missing documents
   suspicious inconsistencies
   deduction and credit prompts
   unsupported or uncertain items that require user attention
9. User views line-level explanations for important numbers.
10. User exports draft PDFs or printable output.

## Essential MVP Screens

- onboarding and support check
- document upload
- guided prep flow
- extracted facts confirmation
- draft return summary
- explanation and provenance view
- issues and suggestions view
- export screen

## Core System Requirements

### Deterministic Tax Engine

Tax math must come from code, not model output.

### Canonical Tax Fact Schema

Each fact must include:

- tax year
- source document type
- source file reference
- page reference where possible
- extracted value
- normalized value
- confidence
- whether the user confirmed or edited it
- whether it was computed or extracted
- downstream form lines affected

### Provenance And Explanation

Each important value must answer:

- where did this come from
- how was it calculated
- what form line does it affect
- what should the user verify

### Early Rejection

The product must stop unsupported returns early instead of producing low-confidence output.

## MVP Success Criteria

The MVP is successful if a supported user can:

- upload source docs and get a usable guided draft return
- understand the source of every major number
- correct extraction mistakes without support
- see clear warnings for uncertain or unsupported situations
- finish with more confidence than they would have using a generic questionnaire flow

## First Build Slice

Build one complete path for:

- Single filer
- Oregon resident
- W-2 + 1099-INT + 1098
- standard deduction or simple itemized mortgage/property tax case
- no Schedule C in the first end-to-end slice

That slice is enough to validate the core product claim: people can do their own taxes when the software walks them through the inputs, the math, the explanations, and the checks.

## Immediate Build Order

1. Define the supported-return matrix for the first build slice.
2. Define the canonical tax fact schema.
3. Port the core deterministic calculation path needed for the first slice.
4. Build upload plus extraction for W-2, 1099-INT, 1098, and optional bank statements.
5. Build the guided prep and extracted-facts confirmation flow.
6. Generate a draft return summary from deterministic outputs.
7. Add explanation and inline issue surfaces.
8. Add exportable draft output.
