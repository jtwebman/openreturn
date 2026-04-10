import { exampleWorkspaceModel } from "./workspace.fixture.ts";
import { workspaceModelSchema } from "./workspace.schema.ts";

workspaceModelSchema.parse(exampleWorkspaceModel);
