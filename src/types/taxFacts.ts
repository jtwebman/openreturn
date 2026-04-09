export type TaxYear = number;

export type Jurisdiction = "federal" | "or" | "shared";

export type FilingStatus =
  | "single"
  | "married_filing_jointly"
  | "married_filing_separately"
  | "head_of_household"
  | "qualifying_surviving_spouse";

export type ResidencyStatus =
  | "or_full_year_resident"
  | "or_part_year_resident"
  | "or_nonresident"
  | "multi_state";

export interface ReturnContext {
  returnId: string;
  taxYear: TaxYear;
  jurisdictions: Jurisdiction[];
  filingStatus: FilingStatus;
  residencyStatus: ResidencyStatus;
}

export type FactCategory =
  | "identity"
  | "filing"
  | "residency"
  | "income"
  | "deduction"
  | "credit"
  | "document"
  | "computed"
  | "issue_signal"
  | "support_boundary";

export type TaxFactValueType =
  | "string"
  | "boolean"
  | "integer"
  | "amount"
  | "date"
  | "enum"
  | "percent"
  | "json";

export type TaxFactUnit = "usd";

export type FactStatus =
  | "extracted"
  | "confirmed"
  | "edited"
  | "computed"
  | "inferred"
  | "conflicted"
  | "rejected"
  | "unsupported"
  | "missing";

export type SourceStrategy =
  | "user_entered"
  | "document_extracted"
  | "extracted_then_user_confirmed"
  | "extracted_then_user_edited"
  | "deterministically_computed"
  | "heuristically_inferred"
  | "merged_from_multiple_documents";

export type Materiality = "high" | "medium" | "low";

export type TaxpayerRole =
  | "primary"
  | "spouse"
  | "joint"
  | "household"
  | "dependent";

export interface FactAppliesTo {
  taxpayerRole: TaxpayerRole;
  dependentId?: string | null;
  documentInstanceId?: string | null;
}

export interface FactAffectsLine {
  jurisdiction: Jurisdiction;
  form: string;
  line: string;
}

export type TaxFactPrimitive = string | number | boolean | null;

export type TaxFactNormalizedValue =
  | TaxFactPrimitive
  | Record<string, unknown>
  | unknown[];

export interface TaxFact {
  factId: string;
  returnId: string;
  category: FactCategory;
  topic: TaxFactTopic;
  label: string;
  valueType: TaxFactValueType;
  unit?: TaxFactUnit;
  value: string;
  normalizedValue: TaxFactNormalizedValue;
  currency?: "USD";
  status: FactStatus;
  sourceStrategy: SourceStrategy;
  confidence: number;
  materiality: Materiality;
  jurisdiction: Jurisdiction;
  appliesTo: FactAppliesTo;
  observations: string[];
  derivedFromFactIds: string[];
  affects: FactAffectsLine[];
  explanationKey: string;
  createdAt: string;
  updatedAt: string;
}

export type ObservationKind =
  | "document_extraction"
  | "user_input"
  | "user_edit"
  | "computed"
  | "inference"
  | "imported";

export type ObservationSourceType =
  | "w2"
  | "1099_int"
  | "1098"
  | "bank_statement"
  | "prior_year_return"
  | "system"
  | "user";

export interface TaxFactObservation {
  observationId: string;
  factId: string;
  kind: ObservationKind;
  sourceType: ObservationSourceType;
  sourceFileId?: string;
  documentInstanceId?: string;
  page?: number;
  fieldPath?: string;
  rawValue: string;
  normalizedValue: TaxFactNormalizedValue;
  confidence: number;
  capturedAt: string;
}

export type TaxFactTopic =
  | "filing_status"
  | "residency_status"
  | "taxpayer_first_name"
  | "taxpayer_last_name"
  | "taxpayer_ssn_last4"
  | "w2_employer_name"
  | "w2_box1_wages"
  | "w2_box2_federal_withholding"
  | "w2_box16_state_wages"
  | "w2_box17_state_withholding"
  | "1099_int_interest_income"
  | "1098_mortgage_interest"
  | "1098_property_tax"
  | "has_child_tax_credit_dependent"
  | "federal_total_income"
  | "federal_adjusted_gross_income"
  | "federal_standard_deduction"
  | "federal_itemized_deduction_total"
  | "federal_taxable_income"
  | "federal_total_tax"
  | "federal_total_payments"
  | "federal_refund_or_amount_owed"
  | "oregon_adjustments"
  | "oregon_taxable_income"
  | "oregon_total_tax"
  | "oregon_total_payments"
  | "oregon_refund_or_amount_owed"
  | "has_unsupported_1099b_income";

export interface TaxFactStore {
  returnContext: ReturnContext;
  facts: TaxFact[];
  observations: TaxFactObservation[];
}
