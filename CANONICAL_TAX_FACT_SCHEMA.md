# FixingTaxPrep - Canonical Tax Fact Schema

## Purpose

Define the canonical intermediate representation for tax facts extracted from source documents, entered by the user, inferred by the system, or computed by deterministic tax logic.

This schema is the backbone for:

- document extraction
- guided prep and confirmation
- provenance and explanations
- deterministic calculations
- issue detection
- support and debugging

## Design Goals

- every important value has traceability
- extracted and computed values use the same fact model where possible
- user edits do not destroy original extracted values
- downstream calculations can explain exactly which facts they depend on
- unsupported or uncertain cases are visible in the data, not hidden in UI state

## Core Concepts

### Tax Return Context

A fact belongs to a return context. The return context defines:

- tax year
- filing unit
- jurisdiction
- return id

### Fact

A fact is one normalized tax-relevant statement, such as:

- taxpayer first name
- W-2 box 1 wages
- total 1099-INT interest
- mortgage interest paid
- filing status
- federal adjusted gross income
- Oregon taxable income

### Observation

An observation is a source-specific piece of evidence for a fact. A fact may have one or many observations.

Examples:

- OCR found W-2 box 1 = `72500.14`
- user confirmed wages = `72500.14`
- deterministic engine computed Form 1040 line 11 = `73124`

### Resolution

Resolution is the current chosen value for a fact after combining extraction, user confirmation, and deterministic rules.

## Required Entities

## Return Context

```json
{
  "return_id": "ret_2025_0001",
  "tax_year": 2025,
  "jurisdictions": ["federal", "or"],
  "filing_status": "single",
  "residency_status": "or_full_year_resident"
}
```

Fields:

- `return_id`: stable internal id for the return
- `tax_year`: one supported filing year
- `jurisdictions`: initially `federal` and optional `or`
- `filing_status`: normalized filing status
- `residency_status`: normalized residency state classification

## Tax Fact

```json
{
  "fact_id": "fact_w2_1_box1_wages",
  "return_id": "ret_2025_0001",
  "category": "income",
  "topic": "w2_box1_wages",
  "label": "W-2 box 1 wages",
  "value_type": "amount",
  "unit": "usd",
  "value": "72500.14",
  "normalized_value": 72500.14,
  "currency": "USD",
  "status": "confirmed",
  "source_strategy": "extracted_then_user_confirmed",
  "confidence": 0.99,
  "materiality": "high",
  "jurisdiction": "federal",
  "applies_to": {
    "taxpayer_role": "primary",
    "document_instance_id": "doc_w2_1"
  },
  "observations": [
    "obs_w2_1_box1_ocr",
    "obs_w2_1_box1_user_confirm"
  ],
  "derived_from_fact_ids": [],
  "affects": [
    {
      "form": "1040",
      "line": "1a"
    }
  ],
  "explanation_key": "income.w2.box1",
  "created_at": "2026-04-08T00:00:00Z",
  "updated_at": "2026-04-08T00:00:00Z"
}
```

Fields:

- `fact_id`: stable unique id
- `return_id`: owning return
- `category`: broad grouping such as identity, filing, income, deduction, credit, state, computed, issue_signal
- `topic`: normalized semantic name
- `label`: user-facing short label
- `value_type`: one of `string`, `boolean`, `integer`, `amount`, `date`, `enum`, `percent`, `json`
- `unit`: optional unit such as `usd`
- `value`: original canonical serialized value
- `normalized_value`: typed value used by the engine
- `currency`: required for monetary amounts
- `status`: lifecycle state of the resolved fact
- `source_strategy`: how this value was arrived at
- `confidence`: current confidence in the resolved value from `0.0` to `1.0`
- `materiality`: `high`, `medium`, or `low`
- `jurisdiction`: `federal`, `or`, or `shared`
- `applies_to`: identifies who or what this fact belongs to
- `observations`: list of supporting observation ids
- `derived_from_fact_ids`: upstream fact ids if computed or inferred
- `affects`: downstream forms and lines
- `explanation_key`: stable key for UI explanation copy
- `created_at` and `updated_at`: audit timestamps

## Observation

```json
{
  "observation_id": "obs_w2_1_box1_ocr",
  "fact_id": "fact_w2_1_box1_wages",
  "kind": "document_extraction",
  "source_type": "w2",
  "source_file_id": "file_001",
  "document_instance_id": "doc_w2_1",
  "page": 1,
  "field_path": "boxes.1",
  "raw_value": "$72,500.14",
  "normalized_value": 72500.14,
  "confidence": 0.96,
  "captured_at": "2026-04-08T00:00:00Z"
}
```

Fields:

- `observation_id`: stable unique id
- `fact_id`: owning fact
- `kind`: `document_extraction`, `user_input`, `user_edit`, `computed`, `inference`, `imported`
- `source_type`: `w2`, `1099_int`, `1098`, `bank_statement`, `prior_year_return`, `system`, `user`
- `source_file_id`: uploaded file id when applicable
- `document_instance_id`: specific parsed document instance
- `page`: source page when available
- `field_path`: source-specific field reference
- `raw_value`: literal observed value
- `normalized_value`: typed normalized value
- `confidence`: observation-specific confidence
- `captured_at`: audit timestamp

## Fact Status Enum

Use these statuses for the resolved fact:

- `extracted`: machine extracted, not yet user-confirmed
- `confirmed`: user confirmed or system-confirmed with high confidence
- `edited`: user changed the resolved value
- `computed`: value comes from deterministic tax logic
- `inferred`: model or heuristic suggestion, not yet confirmed
- `conflicted`: competing observations or validations disagree
- `rejected`: explicitly excluded from use
- `unsupported`: fact reveals the return is out of scope
- `missing`: expected fact not yet present

## Source Strategy Enum

Use these values to explain how a fact became its current value:

- `user_entered`
- `document_extracted`
- `extracted_then_user_confirmed`
- `extracted_then_user_edited`
- `deterministically_computed`
- `heuristically_inferred`
- `merged_from_multiple_documents`

## Applies-To Shape

```json
{
  "taxpayer_role": "primary",
  "dependent_id": null,
  "document_instance_id": "doc_w2_1"
}
```

Rules:

- `taxpayer_role`: `primary`, `spouse`, `joint`, `household`, `dependent`
- `dependent_id`: set only for dependent-specific facts
- `document_instance_id`: set for document-bound facts

## Affects Shape

```json
[
  {
    "jurisdiction": "federal",
    "form": "1040",
    "line": "1a"
  },
  {
    "jurisdiction": "federal",
    "form": "1040",
    "line": "11"
  }
]
```

Use `affects` for explanation, debugging, and recalculation dependency tracing.

## Fact Categories

- `identity`
- `filing`
- `residency`
- `income`
- `deduction`
- `credit`
- `document`
- `computed`
- `issue_signal`
- `support_boundary`

## MVP Required Topics

The first build slice should support at least these topics:

- `filing_status`
- `residency_status`
- `taxpayer_first_name`
- `taxpayer_last_name`
- `taxpayer_ssn_last4`
- `w2_employer_name`
- `w2_box1_wages`
- `w2_box2_federal_withholding`
- `w2_box16_state_wages`
- `w2_box17_state_withholding`
- `1099_int_interest_income`
- `1098_mortgage_interest`
- `1098_property_tax`
- `has_child_tax_credit_dependent`
- `federal_total_income`
- `federal_adjusted_gross_income`
- `federal_standard_deduction`
- `federal_itemized_deduction_total`
- `federal_taxable_income`
- `federal_total_tax`
- `federal_total_payments`
- `federal_refund_or_amount_owed`
- `oregon_adjustments`
- `oregon_taxable_income`
- `oregon_total_tax`
- `oregon_total_payments`
- `oregon_refund_or_amount_owed`

## Rules For Fact Creation

- Do not overwrite extracted observations when the user edits a value.
- Create a new `user_edit` observation and update the resolved fact status to `edited`.
- Computed facts must always point back to upstream fact ids through `derived_from_fact_ids`.
- If extraction finds conflicting values for the same topic, mark the fact `conflicted`.
- If a fact implies an unsupported return type, create a `support_boundary` fact with status `unsupported`.

## Example Facts

## Example 1: W-2 Wage Fact

```json
{
  "fact_id": "fact_income_w2_1_box1",
  "return_id": "ret_2025_0001",
  "category": "income",
  "topic": "w2_box1_wages",
  "label": "W-2 wages",
  "value_type": "amount",
  "unit": "usd",
  "value": "72500.14",
  "normalized_value": 72500.14,
  "currency": "USD",
  "status": "confirmed",
  "source_strategy": "extracted_then_user_confirmed",
  "confidence": 0.99,
  "materiality": "high",
  "jurisdiction": "federal",
  "applies_to": {
    "taxpayer_role": "primary",
    "document_instance_id": "doc_w2_1"
  },
  "observations": [
    "obs_w2_1_box1_ocr",
    "obs_w2_1_box1_user_confirm"
  ],
  "derived_from_fact_ids": [],
  "affects": [
    {
      "jurisdiction": "federal",
      "form": "1040",
      "line": "1a"
    }
  ],
  "explanation_key": "income.w2.box1"
}
```

## Example 2: 1099-INT Fact

```json
{
  "fact_id": "fact_income_1099int_1_interest",
  "return_id": "ret_2025_0001",
  "category": "income",
  "topic": "1099_int_interest_income",
  "label": "Interest income",
  "value_type": "amount",
  "unit": "usd",
  "value": "624.11",
  "normalized_value": 624.11,
  "currency": "USD",
  "status": "extracted",
  "source_strategy": "document_extracted",
  "confidence": 0.94,
  "materiality": "medium",
  "jurisdiction": "federal",
  "applies_to": {
    "taxpayer_role": "primary",
    "document_instance_id": "doc_1099int_1"
  },
  "observations": [
    "obs_1099int_1_interest_ocr"
  ],
  "derived_from_fact_ids": [],
  "affects": [
    {
      "jurisdiction": "federal",
      "form": "1040",
      "line": "2b"
    }
  ],
  "explanation_key": "income.1099_int.box1"
}
```

## Example 3: Computed AGI Fact

```json
{
  "fact_id": "fact_federal_agi",
  "return_id": "ret_2025_0001",
  "category": "computed",
  "topic": "federal_adjusted_gross_income",
  "label": "Federal adjusted gross income",
  "value_type": "amount",
  "unit": "usd",
  "value": "73124.25",
  "normalized_value": 73124.25,
  "currency": "USD",
  "status": "computed",
  "source_strategy": "deterministically_computed",
  "confidence": 1.0,
  "materiality": "high",
  "jurisdiction": "federal",
  "applies_to": {
    "taxpayer_role": "joint"
  },
  "observations": [
    "obs_compute_federal_agi_v1"
  ],
  "derived_from_fact_ids": [
    "fact_income_w2_1_box1",
    "fact_income_1099int_1_interest"
  ],
  "affects": [
    {
      "jurisdiction": "federal",
      "form": "1040",
      "line": "11"
    }
  ],
  "explanation_key": "computed.federal.agi"
}
```

## Example 4: Unsupported Boundary Fact

```json
{
  "fact_id": "fact_boundary_has_1099b",
  "return_id": "ret_2025_0001",
  "category": "support_boundary",
  "topic": "has_unsupported_1099b_income",
  "label": "Unsupported investment sale income",
  "value_type": "boolean",
  "value": "true",
  "normalized_value": true,
  "status": "unsupported",
  "source_strategy": "document_extracted",
  "confidence": 0.98,
  "materiality": "high",
  "jurisdiction": "shared",
  "applies_to": {
    "taxpayer_role": "primary",
    "document_instance_id": "doc_1099b_1"
  },
  "observations": [
    "obs_1099b_presence"
  ],
  "derived_from_fact_ids": [],
  "affects": [],
  "explanation_key": "support.unsupported.1099b"
}
```

## Storage Guidance

- Store facts and observations separately.
- Treat observations as append-only audit records.
- Treat the resolved fact as the current working value for the product.
- Recompute computed facts when upstream facts change.
- Keep explanation keys stable even if user-facing copy changes.

## Implementation Guidance

- Start with a TypeScript interface mirroring this document.
- Keep enums narrow and explicit.
- Resist adding document-specific special cases into the fact model itself.
- Put document parsing detail in observations, not in the resolved fact.
- Add new topics only when they map to deterministic logic or a real product need.
