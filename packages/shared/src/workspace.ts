export const CURRENT_WORKSPACE_SCHEMA_VERSION = 1;

export type IsoDateTimeString = string;
export type IsoDateString = string;
export type WorkspaceId = string;
export type ReturnId = string;
export type PersonId = string;
export type BusinessId = string;
export type WorkspaceEntityId = string;
export type DocumentId = string;
export type FactId = string;
export type ObservationId = string;
export type IssueId = string;
export type ArtifactId = string;
export type PackId = string;
export type JurisdictionId = string;

export const SUPPORT_STATUSES = [
  "supported",
  "partial",
  "conditional",
  "rejected",
  "unknown",
] as const;
export type SupportStatus = (typeof SUPPORT_STATUSES)[number];

export const FILING_STATUSES = [
  "single",
  "married_filing_jointly",
  "married_filing_separately",
  "head_of_household",
  "qualifying_surviving_spouse",
  "unknown",
] as const;
export type FilingStatus = (typeof FILING_STATUSES)[number];

export const RESIDENCY_STATUSES = [
  "full_year_resident",
  "part_year_resident",
  "nonresident",
  "multi_state",
  "unknown",
] as const;
export type ResidencyStatus = (typeof RESIDENCY_STATUSES)[number];

export const RELATIONSHIP_TYPES = [
  "married",
  "divorced",
  "parent_of",
  "dependent_of",
  "household_member",
  "former_spouse",
] as const;
export type RelationshipType = (typeof RELATIONSHIP_TYPES)[number];

export const BUSINESS_TYPES = [
  "sole_proprietorship",
  "llc",
  "corporation",
  "partnership",
  "nonprofit",
  "employer",
  "payer",
  "financial_institution",
  "other",
] as const;
export type BusinessType = (typeof BUSINESS_TYPES)[number];

export const CONTACT_METHOD_KINDS = ["email", "phone", "website", "other"] as const;
export type ContactMethodKind = (typeof CONTACT_METHOD_KINDS)[number];

export const DOCUMENT_TYPES = [
  "w2",
  "1099_int",
  "1098",
  "prior_year_return",
  "bank_statement",
  "government_notice",
  "business_document",
  "other",
] as const;
export type DocumentType = (typeof DOCUMENT_TYPES)[number];

export const DOCUMENT_PARSE_STATUSES = ["pending", "parsed", "failed", "skipped"] as const;
export type DocumentParseStatus = (typeof DOCUMENT_PARSE_STATUSES)[number];

export const FACT_CATEGORIES = [
  "identity",
  "filing",
  "residency",
  "income",
  "deduction",
  "credit",
  "document",
  "computed",
  "issue_signal",
  "support_boundary",
  "business",
] as const;
export type FactCategory = (typeof FACT_CATEGORIES)[number];

export const TAX_FACT_VALUE_TYPES = [
  "string",
  "boolean",
  "integer",
  "amount",
  "date",
  "enum",
  "percent",
  "json",
] as const;
export type TaxFactValueType = (typeof TAX_FACT_VALUE_TYPES)[number];

export type TaxFactPrimitive = string | number | boolean | null;
export interface TaxFactNormalizedObject {
  [key: string]: TaxFactNormalizedValue;
}
export type TaxFactNormalizedValue =
  | TaxFactPrimitive
  | TaxFactNormalizedObject
  | TaxFactNormalizedValue[];

export const FACT_STATUSES = [
  "extracted",
  "confirmed",
  "edited",
  "computed",
  "inferred",
  "conflicted",
  "rejected",
  "unsupported",
  "missing",
] as const;
export type FactStatus = (typeof FACT_STATUSES)[number];

export const SOURCE_STRATEGIES = [
  "user_entered",
  "document_extracted",
  "extracted_then_user_confirmed",
  "extracted_then_user_edited",
  "deterministically_computed",
  "heuristically_inferred",
  "merged_from_multiple_documents",
] as const;
export type SourceStrategy = (typeof SOURCE_STRATEGIES)[number];

export const OBSERVATION_KINDS = [
  "document_extraction",
  "user_input",
  "user_edit",
  "computed",
  "inference",
  "imported",
] as const;
export type ObservationKind = (typeof OBSERVATION_KINDS)[number];

export const ISSUE_SEVERITIES = ["info", "warning", "error"] as const;
export type IssueSeverity = (typeof ISSUE_SEVERITIES)[number];

export const ISSUE_KINDS = [
  "missing_data",
  "unsupported_scenario",
  "extraction_conflict",
  "validation_failure",
  "review_recommendation",
] as const;
export type IssueKind = (typeof ISSUE_KINDS)[number];

export const ARTIFACT_TYPES = [
  "filled_pdf",
  "calculation_report",
  "export_bundle",
  "review_summary",
] as const;
export type ArtifactType = (typeof ARTIFACT_TYPES)[number];

export const PACK_KINDS = [
  "form-pack",
  "jurisdiction-pack",
  "extractor-pack",
  "explanation-pack",
  "workflow-pack",
] as const;
export type PackKind = (typeof PACK_KINDS)[number];

export const PACK_TRUST_LEVELS = ["private", "community", "official"] as const;
export type PackTrustLevel = (typeof PACK_TRUST_LEVELS)[number];

export interface Address {
  lines: string[];
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
}

export interface ContactMethod {
  kind: ContactMethodKind;
  value: string;
  label?: string;
}

export interface WorkspaceMetadata {
  workspaceId: WorkspaceId;
  schemaVersion: number;
  appVersion?: string;
  createdAt: IsoDateTimeString;
  updatedAt: IsoDateTimeString;
  encryptionVersion?: string;
  defaultTaxYear?: number;
  installedPackIds: PackId[];
}

export interface PersonRecord {
  personId: PersonId;
  legalName: string;
  preferredName?: string;
  dateOfBirth?: IsoDateString;
  ssnOrTinLast4?: string;
  email?: string;
  phone?: string;
  addresses: Address[];
  notes?: string;
}

export interface RelationshipRecord {
  relationshipId: string;
  personAId: PersonId;
  personBId: PersonId;
  relationshipType: RelationshipType;
  startDate?: IsoDateString;
  endDate?: IsoDateString;
  notes?: string;
}

export interface BusinessRecord {
  businessId: BusinessId;
  legalName: string;
  doingBusinessAs?: string;
  einLast4?: string;
  businessType: BusinessType;
  addresses: Address[];
  contactMethods: ContactMethod[];
  notes?: string;
}

export interface ReturnContext {
  returnId: ReturnId;
  taxYear: number;
  jurisdictions: JurisdictionId[];
  filingStatus: FilingStatus;
  residencyStatus: ResidencyStatus;
  supportStatus: SupportStatus;
  primaryPersonId?: PersonId;
  spousePersonId?: PersonId;
  dependentPersonIds: PersonId[];
  relatedBusinessIds: BusinessId[];
  activePackIds: PackId[];
}

export interface WorkspaceDocument {
  documentId: DocumentId;
  returnId?: ReturnId;
  documentType: DocumentType;
  sourceEntityId?: WorkspaceEntityId;
  localFilePath: string;
  sha256?: string;
  pageCount?: number;
  importedAt: IsoDateTimeString;
  parseStatus: DocumentParseStatus;
}

export interface FactAffectsLine {
  jurisdiction: JurisdictionId;
  form: string;
  line: string;
}

export interface WorkspaceTaxFact {
  factId: FactId;
  returnId: ReturnId;
  category: FactCategory;
  topic: string;
  label: string;
  valueType: TaxFactValueType;
  value: string;
  normalizedValue: TaxFactNormalizedValue;
  status: FactStatus;
  sourceStrategy: SourceStrategy;
  confidence: number;
  relatedPersonId?: PersonId;
  relatedBusinessId?: BusinessId;
  observations: ObservationId[];
  derivedFromFactIds: FactId[];
  affects: FactAffectsLine[];
  explanationKey?: string;
  createdAt: IsoDateTimeString;
  updatedAt: IsoDateTimeString;
}

export interface WorkspaceObservation {
  observationId: ObservationId;
  factId: FactId;
  documentId?: DocumentId;
  kind: ObservationKind;
  fieldPath?: string;
  rawValue: string;
  normalizedValue: TaxFactNormalizedValue;
  confidence: number;
  capturedAt: IsoDateTimeString;
}

export interface WorkspaceIssue {
  issueId: IssueId;
  returnId: ReturnId;
  severity: IssueSeverity;
  kind: IssueKind;
  title: string;
  description: string;
  blocking: boolean;
  relatedFactIds: FactId[];
  relatedDocumentIds: DocumentId[];
  suggestedAction?: string;
}

export interface OutputArtifact {
  artifactId: ArtifactId;
  returnId: ReturnId;
  artifactType: ArtifactType;
  localFilePath: string;
  generatedAt: IsoDateTimeString;
  sourceFactIds: FactId[];
}

export interface InstalledPack {
  packId: PackId;
  version: string;
  kind: PackKind;
  trustLevel: PackTrustLevel;
  supportedTaxYears: number[];
  supportedForms: string[];
}

export interface WorkspaceModel {
  metadata: WorkspaceMetadata;
  people: PersonRecord[];
  relationships: RelationshipRecord[];
  businesses: BusinessRecord[];
  returns: ReturnContext[];
  documents: WorkspaceDocument[];
  facts: WorkspaceTaxFact[];
  observations: WorkspaceObservation[];
  issues: WorkspaceIssue[];
  artifacts: OutputArtifact[];
  installedPacks: InstalledPack[];
}
