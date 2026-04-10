import { z } from "zod";

import {
  ARTIFACT_TYPES,
  BUSINESS_TYPES,
  CONTACT_METHOD_KINDS,
  CURRENT_WORKSPACE_SCHEMA_VERSION,
  DOCUMENT_PARSE_STATUSES,
  DOCUMENT_TYPES,
  FACT_CATEGORIES,
  FACT_STATUSES,
  FILING_STATUSES,
  ISSUE_KINDS,
  ISSUE_SEVERITIES,
  OBSERVATION_KINDS,
  PACK_KINDS,
  PACK_TRUST_LEVELS,
  RELATIONSHIP_TYPES,
  RESIDENCY_STATUSES,
  SOURCE_STRATEGIES,
  SUPPORT_STATUSES,
  TAX_FACT_VALUE_TYPES,
  type TaxFactNormalizedValue,
} from "./workspace.ts";

const isoDatePattern = /^\d{4}-\d{2}-\d{2}$/u;

export const isoDateTimeSchema = z.string().datetime({ offset: true });
export const isoDateSchema = z.string().regex(isoDatePattern, {
  message: "Expected YYYY-MM-DD date format",
});

export const addressSchema = z.object({
  lines: z.array(z.string().min(1)).min(1),
  city: z.string().min(1).optional(),
  state: z.string().min(1).optional(),
  postalCode: z.string().min(1).optional(),
  country: z.string().min(1).optional(),
});

export const contactMethodSchema = z.object({
  kind: z.enum(CONTACT_METHOD_KINDS),
  value: z.string().min(1),
  label: z.string().min(1).optional(),
});

export const workspaceMetadataSchema = z.object({
  workspaceId: z.string().min(1),
  schemaVersion: z.number().int().min(1).default(CURRENT_WORKSPACE_SCHEMA_VERSION),
  appVersion: z.string().min(1).optional(),
  createdAt: isoDateTimeSchema,
  updatedAt: isoDateTimeSchema,
  encryptionVersion: z.string().min(1).optional(),
  defaultTaxYear: z.number().int().min(2000).max(2100).optional(),
  installedPackIds: z.array(z.string().min(1)),
});

export const personRecordSchema = z.object({
  personId: z.string().min(1),
  legalName: z.string().min(1),
  preferredName: z.string().min(1).optional(),
  dateOfBirth: isoDateSchema.optional(),
  ssnOrTinLast4: z
    .string()
    .regex(/^\d{4}$/u)
    .optional(),
  email: z.string().email().optional(),
  phone: z.string().min(1).optional(),
  addresses: z.array(addressSchema),
  notes: z.string().min(1).optional(),
});

export const relationshipRecordSchema = z.object({
  relationshipId: z.string().min(1),
  personAId: z.string().min(1),
  personBId: z.string().min(1),
  relationshipType: z.enum(RELATIONSHIP_TYPES),
  startDate: isoDateSchema.optional(),
  endDate: isoDateSchema.optional(),
  notes: z.string().min(1).optional(),
});

export const businessRecordSchema = z.object({
  businessId: z.string().min(1),
  legalName: z.string().min(1),
  doingBusinessAs: z.string().min(1).optional(),
  einLast4: z
    .string()
    .regex(/^\d{4}$/u)
    .optional(),
  businessType: z.enum(BUSINESS_TYPES),
  addresses: z.array(addressSchema),
  contactMethods: z.array(contactMethodSchema),
  notes: z.string().min(1).optional(),
});

export const returnContextSchema = z.object({
  returnId: z.string().min(1),
  taxYear: z.number().int().min(2000).max(2100),
  jurisdictions: z.array(z.string().min(1)).min(1),
  filingStatus: z.enum(FILING_STATUSES),
  residencyStatus: z.enum(RESIDENCY_STATUSES),
  supportStatus: z.enum(SUPPORT_STATUSES),
  primaryPersonId: z.string().min(1).optional(),
  spousePersonId: z.string().min(1).optional(),
  dependentPersonIds: z.array(z.string().min(1)),
  relatedBusinessIds: z.array(z.string().min(1)),
  activePackIds: z.array(z.string().min(1)),
});

export const workspaceDocumentSchema = z.object({
  documentId: z.string().min(1),
  returnId: z.string().min(1).optional(),
  documentType: z.enum(DOCUMENT_TYPES),
  sourceEntityId: z.string().min(1).optional(),
  localFilePath: z.string().min(1),
  sha256: z.string().min(1).optional(),
  pageCount: z.number().int().positive().optional(),
  importedAt: isoDateTimeSchema,
  parseStatus: z.enum(DOCUMENT_PARSE_STATUSES),
});

export const taxFactNormalizedValueSchema: z.ZodType<TaxFactNormalizedValue> = z.lazy(() =>
  z.union([
    z.string(),
    z.number(),
    z.boolean(),
    z.null(),
    z.array(taxFactNormalizedValueSchema),
    z.record(z.string(), taxFactNormalizedValueSchema),
  ]),
);

export const factAffectsLineSchema = z.object({
  jurisdiction: z.string().min(1),
  form: z.string().min(1),
  line: z.string().min(1),
});

export const workspaceTaxFactSchema = z.object({
  factId: z.string().min(1),
  returnId: z.string().min(1),
  category: z.enum(FACT_CATEGORIES),
  topic: z.string().min(1),
  label: z.string().min(1),
  valueType: z.enum(TAX_FACT_VALUE_TYPES),
  value: z.string(),
  normalizedValue: taxFactNormalizedValueSchema,
  status: z.enum(FACT_STATUSES),
  sourceStrategy: z.enum(SOURCE_STRATEGIES),
  confidence: z.number().min(0).max(1),
  relatedPersonId: z.string().min(1).optional(),
  relatedBusinessId: z.string().min(1).optional(),
  observations: z.array(z.string().min(1)),
  derivedFromFactIds: z.array(z.string().min(1)),
  affects: z.array(factAffectsLineSchema),
  explanationKey: z.string().min(1).optional(),
  createdAt: isoDateTimeSchema,
  updatedAt: isoDateTimeSchema,
});

export const workspaceObservationSchema = z.object({
  observationId: z.string().min(1),
  factId: z.string().min(1),
  documentId: z.string().min(1).optional(),
  kind: z.enum(OBSERVATION_KINDS),
  fieldPath: z.string().min(1).optional(),
  rawValue: z.string(),
  normalizedValue: taxFactNormalizedValueSchema,
  confidence: z.number().min(0).max(1),
  capturedAt: isoDateTimeSchema,
});

export const workspaceIssueSchema = z.object({
  issueId: z.string().min(1),
  returnId: z.string().min(1),
  severity: z.enum(ISSUE_SEVERITIES),
  kind: z.enum(ISSUE_KINDS),
  title: z.string().min(1),
  description: z.string().min(1),
  blocking: z.boolean(),
  relatedFactIds: z.array(z.string().min(1)),
  relatedDocumentIds: z.array(z.string().min(1)),
  suggestedAction: z.string().min(1).optional(),
});

export const outputArtifactSchema = z.object({
  artifactId: z.string().min(1),
  returnId: z.string().min(1),
  artifactType: z.enum(ARTIFACT_TYPES),
  localFilePath: z.string().min(1),
  generatedAt: isoDateTimeSchema,
  sourceFactIds: z.array(z.string().min(1)),
});

export const installedPackSchema = z.object({
  packId: z.string().min(1),
  version: z.string().min(1),
  kind: z.enum(PACK_KINDS),
  trustLevel: z.enum(PACK_TRUST_LEVELS),
  supportedTaxYears: z.array(z.number().int().min(2000).max(2100)),
  supportedForms: z.array(z.string().min(1)),
});

function addDuplicateIdIssues(
  ctx: z.RefinementCtx,
  values: string[],
  collectionPath: string,
  idFieldPath: string,
): void {
  const seen = new Map<string, number>();

  values.forEach((value, index) => {
    const previousIndex = seen.get(value);

    if (previousIndex !== undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: [collectionPath, index, idFieldPath],
        message: `Duplicate ${idFieldPath} "${value}" also appears at index ${previousIndex}`,
      });
      return;
    }

    seen.set(value, index);
  });
}

function addMissingReferenceIssue(
  ctx: z.RefinementCtx,
  path: (string | number)[],
  message: string,
): void {
  ctx.addIssue({
    code: z.ZodIssueCode.custom,
    path,
    message,
  });
}

export const workspaceModelSchema = z
  .object({
    metadata: workspaceMetadataSchema,
    people: z.array(personRecordSchema),
    relationships: z.array(relationshipRecordSchema),
    businesses: z.array(businessRecordSchema),
    returns: z.array(returnContextSchema),
    documents: z.array(workspaceDocumentSchema),
    facts: z.array(workspaceTaxFactSchema),
    observations: z.array(workspaceObservationSchema),
    issues: z.array(workspaceIssueSchema),
    artifacts: z.array(outputArtifactSchema),
    installedPacks: z.array(installedPackSchema),
  })
  .superRefine((workspace, ctx) => {
    addDuplicateIdIssues(
      ctx,
      workspace.people.map((person) => person.personId),
      "people",
      "personId",
    );
    addDuplicateIdIssues(
      ctx,
      workspace.relationships.map((relationship) => relationship.relationshipId),
      "relationships",
      "relationshipId",
    );
    addDuplicateIdIssues(
      ctx,
      workspace.businesses.map((business) => business.businessId),
      "businesses",
      "businessId",
    );
    addDuplicateIdIssues(
      ctx,
      workspace.returns.map((taxReturn) => taxReturn.returnId),
      "returns",
      "returnId",
    );
    addDuplicateIdIssues(
      ctx,
      workspace.documents.map((document) => document.documentId),
      "documents",
      "documentId",
    );
    addDuplicateIdIssues(
      ctx,
      workspace.facts.map((fact) => fact.factId),
      "facts",
      "factId",
    );
    addDuplicateIdIssues(
      ctx,
      workspace.observations.map((observation) => observation.observationId),
      "observations",
      "observationId",
    );
    addDuplicateIdIssues(
      ctx,
      workspace.issues.map((issue) => issue.issueId),
      "issues",
      "issueId",
    );
    addDuplicateIdIssues(
      ctx,
      workspace.artifacts.map((artifact) => artifact.artifactId),
      "artifacts",
      "artifactId",
    );
    addDuplicateIdIssues(
      ctx,
      workspace.installedPacks.map((pack) => pack.packId),
      "installedPacks",
      "packId",
    );

    const personIds = new Set(workspace.people.map((person) => person.personId));
    const businessIds = new Set(workspace.businesses.map((business) => business.businessId));
    const returnIds = new Set(workspace.returns.map((taxReturn) => taxReturn.returnId));
    const documentIds = new Set(workspace.documents.map((document) => document.documentId));
    const factIds = new Set(workspace.facts.map((fact) => fact.factId));
    const issueFactIds = factIds;
    const installedPackIds = new Set(workspace.installedPacks.map((pack) => pack.packId));
    const observationById = new Map(
      workspace.observations.map((observation) => [observation.observationId, observation]),
    );
    const factById = new Map(workspace.facts.map((fact) => [fact.factId, fact]));

    workspace.metadata.installedPackIds.forEach((packId, index) => {
      if (!installedPackIds.has(packId)) {
        addMissingReferenceIssue(
          ctx,
          ["metadata", "installedPackIds", index],
          `Installed pack "${packId}" is missing from installedPacks`,
        );
      }
    });

    workspace.relationships.forEach((relationship, index) => {
      if (!personIds.has(relationship.personAId)) {
        addMissingReferenceIssue(
          ctx,
          ["relationships", index, "personAId"],
          `Unknown personId "${relationship.personAId}"`,
        );
      }

      if (!personIds.has(relationship.personBId)) {
        addMissingReferenceIssue(
          ctx,
          ["relationships", index, "personBId"],
          `Unknown personId "${relationship.personBId}"`,
        );
      }
    });

    workspace.returns.forEach((taxReturn, index) => {
      if (taxReturn.primaryPersonId !== undefined && !personIds.has(taxReturn.primaryPersonId)) {
        addMissingReferenceIssue(
          ctx,
          ["returns", index, "primaryPersonId"],
          `Unknown personId "${taxReturn.primaryPersonId}"`,
        );
      }

      if (taxReturn.spousePersonId !== undefined && !personIds.has(taxReturn.spousePersonId)) {
        addMissingReferenceIssue(
          ctx,
          ["returns", index, "spousePersonId"],
          `Unknown personId "${taxReturn.spousePersonId}"`,
        );
      }

      taxReturn.dependentPersonIds.forEach((personId, dependentIndex) => {
        if (!personIds.has(personId)) {
          addMissingReferenceIssue(
            ctx,
            ["returns", index, "dependentPersonIds", dependentIndex],
            `Unknown personId "${personId}"`,
          );
        }
      });

      taxReturn.relatedBusinessIds.forEach((businessId, businessIndex) => {
        if (!businessIds.has(businessId)) {
          addMissingReferenceIssue(
            ctx,
            ["returns", index, "relatedBusinessIds", businessIndex],
            `Unknown businessId "${businessId}"`,
          );
        }
      });

      taxReturn.activePackIds.forEach((packId, packIndex) => {
        if (!installedPackIds.has(packId)) {
          addMissingReferenceIssue(
            ctx,
            ["returns", index, "activePackIds", packIndex],
            `Unknown packId "${packId}"`,
          );
        }
      });
    });

    workspace.documents.forEach((document, index) => {
      if (document.returnId !== undefined && !returnIds.has(document.returnId)) {
        addMissingReferenceIssue(
          ctx,
          ["documents", index, "returnId"],
          `Unknown returnId "${document.returnId}"`,
        );
      }

      if (
        document.sourceEntityId !== undefined &&
        !personIds.has(document.sourceEntityId) &&
        !businessIds.has(document.sourceEntityId)
      ) {
        addMissingReferenceIssue(
          ctx,
          ["documents", index, "sourceEntityId"],
          `Unknown sourceEntityId "${document.sourceEntityId}"`,
        );
      }
    });

    workspace.facts.forEach((fact, index) => {
      if (!returnIds.has(fact.returnId)) {
        addMissingReferenceIssue(
          ctx,
          ["facts", index, "returnId"],
          `Unknown returnId "${fact.returnId}"`,
        );
      }

      if (fact.relatedPersonId !== undefined && !personIds.has(fact.relatedPersonId)) {
        addMissingReferenceIssue(
          ctx,
          ["facts", index, "relatedPersonId"],
          `Unknown personId "${fact.relatedPersonId}"`,
        );
      }

      if (fact.relatedBusinessId !== undefined && !businessIds.has(fact.relatedBusinessId)) {
        addMissingReferenceIssue(
          ctx,
          ["facts", index, "relatedBusinessId"],
          `Unknown businessId "${fact.relatedBusinessId}"`,
        );
      }

      fact.observations.forEach((observationId, observationIndex) => {
        const observation = observationById.get(observationId);

        if (observation === undefined) {
          addMissingReferenceIssue(
            ctx,
            ["facts", index, "observations", observationIndex],
            `Unknown observationId "${observationId}"`,
          );
          return;
        }

        if (observation.factId !== fact.factId) {
          addMissingReferenceIssue(
            ctx,
            ["facts", index, "observations", observationIndex],
            `Observation "${observationId}" belongs to fact "${observation.factId}", not "${fact.factId}"`,
          );
        }
      });

      fact.derivedFromFactIds.forEach((derivedFactId, derivedIndex) => {
        if (!factIds.has(derivedFactId)) {
          addMissingReferenceIssue(
            ctx,
            ["facts", index, "derivedFromFactIds", derivedIndex],
            `Unknown factId "${derivedFactId}"`,
          );
        }
      });
    });

    workspace.observations.forEach((observation, index) => {
      const fact = factById.get(observation.factId);

      if (fact === undefined) {
        addMissingReferenceIssue(
          ctx,
          ["observations", index, "factId"],
          `Unknown factId "${observation.factId}"`,
        );
      } else if (!fact.observations.includes(observation.observationId)) {
        addMissingReferenceIssue(
          ctx,
          ["observations", index, "observationId"],
          `Fact "${observation.factId}" does not list observation "${observation.observationId}"`,
        );
      }

      if (observation.documentId !== undefined && !documentIds.has(observation.documentId)) {
        addMissingReferenceIssue(
          ctx,
          ["observations", index, "documentId"],
          `Unknown documentId "${observation.documentId}"`,
        );
      }
    });

    workspace.issues.forEach((issue, index) => {
      if (!returnIds.has(issue.returnId)) {
        addMissingReferenceIssue(
          ctx,
          ["issues", index, "returnId"],
          `Unknown returnId "${issue.returnId}"`,
        );
      }

      issue.relatedFactIds.forEach((factId, factIndex) => {
        if (!issueFactIds.has(factId)) {
          addMissingReferenceIssue(
            ctx,
            ["issues", index, "relatedFactIds", factIndex],
            `Unknown factId "${factId}"`,
          );
        }
      });

      issue.relatedDocumentIds.forEach((documentId, documentIndex) => {
        if (!documentIds.has(documentId)) {
          addMissingReferenceIssue(
            ctx,
            ["issues", index, "relatedDocumentIds", documentIndex],
            `Unknown documentId "${documentId}"`,
          );
        }
      });
    });

    workspace.artifacts.forEach((artifact, index) => {
      if (!returnIds.has(artifact.returnId)) {
        addMissingReferenceIssue(
          ctx,
          ["artifacts", index, "returnId"],
          `Unknown returnId "${artifact.returnId}"`,
        );
      }

      artifact.sourceFactIds.forEach((factId, factIndex) => {
        if (!factIds.has(factId)) {
          addMissingReferenceIssue(
            ctx,
            ["artifacts", index, "sourceFactIds", factIndex],
            `Unknown factId "${factId}"`,
          );
        }
      });
    });
  });

export type WorkspaceModelInput = z.infer<typeof workspaceModelSchema>;
