import assert from "node:assert/strict";
import test from "node:test";

import { exampleWorkspaceModel } from "./workspace.fixture.ts";
import { workspaceModelSchema } from "./workspace.schema.ts";

void test("workspace fixture parses successfully", () => {
  const parsed = workspaceModelSchema.parse(exampleWorkspaceModel);

  assert.equal(parsed.metadata.workspaceId, "workspace_demo_2025");
  assert.equal(parsed.returns[0]?.taxYear, 2025);
  assert.equal(parsed.facts[0]?.topic, "w2.box1_wages");
});

void test("workspace schema rejects invalid metadata", () => {
  const invalidWorkspace = {
    ...exampleWorkspaceModel,
    metadata: {
      ...exampleWorkspaceModel.metadata,
      installedPackIds: [""],
    },
  };

  assert.throws(() => {
    workspaceModelSchema.parse(invalidWorkspace);
  });
});

void test("workspace schema rejects broken cross-record references", () => {
  const invalidWorkspace = {
    ...exampleWorkspaceModel,
    returns: [
      {
        ...exampleWorkspaceModel.returns[0],
        dependentPersonIds: ["missing_person"],
      },
    ],
  };

  assert.throws(() => {
    workspaceModelSchema.parse(invalidWorkspace);
  });
});

void test("workspace schema rejects duplicate record identifiers", () => {
  const duplicateWorkspace = {
    ...exampleWorkspaceModel,
    people: [
      ...exampleWorkspaceModel.people,
      {
        ...exampleWorkspaceModel.people[0],
      },
    ],
  };

  assert.throws(() => {
    workspaceModelSchema.parse(duplicateWorkspace);
  });
});
