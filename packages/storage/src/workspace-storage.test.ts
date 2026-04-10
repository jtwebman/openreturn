import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";

import {
  CURRENT_DATABASE_VERSION,
  WorkspaceMigrationError,
  ensureWorkspaceDatabase,
  listAppliedMigrations,
  readWorkspaceDatabaseVersion,
  readWorkspaceMetadata,
} from "./workspace-storage.ts";
import { MIGRATIONS } from "./migrations.ts";

void test("all checked-in migration SQL files execute cleanly on a fresh database", () => {
  const tempDirectory = mkdtempSync(join(tmpdir(), "open-return-storage-"));
  const databasePath = join(tempDirectory, "workspace.sqlite");

  try {
    const database = new DatabaseSync(databasePath);

    for (const migration of MIGRATIONS) {
      const sql = readFileSync(resolve(migration.sqlFile), "utf8");

      assert.doesNotThrow(() => {
        database.exec(sql);
      });
    }

    const tableNames = (
      database
        .prepare(
          `
            SELECT name
            FROM sqlite_master
            WHERE type = 'table'
            ORDER BY name ASC
          `,
        )
        .all() as Array<{ name: string }>
    ).map((row) => row.name);

    assert.ok(tableNames.includes("schema_migrations"));
    assert.ok(tableNames.includes("workspace_metadata"));

    database.close();
  } finally {
    rmSync(tempDirectory, { recursive: true, force: true });
  }
});

void test("ensureWorkspaceDatabase creates a fresh database from migrations", () => {
  const tempDirectory = mkdtempSync(join(tmpdir(), "open-return-storage-"));
  const databasePath = join(tempDirectory, "workspace.sqlite");

  try {
    const result = ensureWorkspaceDatabase({ databasePath });

    assert.equal(result.created, true);
    assert.equal(result.migrated, true);
    assert.equal(result.schemaVersionBefore, 0);
    assert.equal(result.schemaVersionAfter, CURRENT_DATABASE_VERSION);
    assert.equal(readWorkspaceDatabaseVersion(databasePath), CURRENT_DATABASE_VERSION);
    assert.deepEqual(
      listAppliedMigrations(databasePath).map((row) => row.version),
      [CURRENT_DATABASE_VERSION],
    );
    assert.equal(readWorkspaceMetadata(databasePath), null);
  } finally {
    rmSync(tempDirectory, { recursive: true, force: true });
  }
});

void test("ensureWorkspaceDatabase restores the original database when migration fails", () => {
  const tempDirectory = mkdtempSync(join(tmpdir(), "open-return-storage-"));
  const databasePath = join(tempDirectory, "workspace.sqlite");
  const fixedTimestamp = new Date("2026-04-09T18:00:00.000Z");

  try {
    ensureWorkspaceDatabase({
      databasePath,
      now: () => fixedTimestamp,
    });

    const database = new DatabaseSync(databasePath);
    database
      .prepare(
        `
          INSERT INTO workspace_metadata (
            workspace_id,
            schema_version,
            app_version,
            created_at,
            updated_at,
            encryption_version,
            default_tax_year
          )
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `,
      )
      .run(
        "workspace_demo_2025",
        CURRENT_DATABASE_VERSION,
        "0.1.0",
        fixedTimestamp.toISOString(),
        fixedTimestamp.toISOString(),
        "none",
        2025,
      );
    database.close();

    assert.throws(
      () => {
        ensureWorkspaceDatabase({
          databasePath,
          now: () => fixedTimestamp,
          migrations: [
            ...MIGRATIONS,
            {
              version: CURRENT_DATABASE_VERSION + 1,
              name: "broken_follow_up",
              sqlFile: "ignored-for-test.sql",
            },
          ],
          migrationSqlLoader: (migration) => {
            if (migration.version === CURRENT_DATABASE_VERSION + 1) {
              return "ALTER TABLE does_not_exist ADD COLUMN nope TEXT;";
            }

            throw new Error(`Unexpected migration load for version ${migration.version}`);
          },
        });
      },
      (error: unknown) => {
        assert.ok(error instanceof WorkspaceMigrationError);
        assert.equal(error.schemaVersionBefore, CURRENT_DATABASE_VERSION);
        assert.equal(error.targetVersion, CURRENT_DATABASE_VERSION + 1);
        assert.ok(error.backupPath);
        return true;
      },
    );

    assert.equal(readWorkspaceDatabaseVersion(databasePath), CURRENT_DATABASE_VERSION);

    const metadata = readWorkspaceMetadata(databasePath);
    assert.equal(metadata?.workspaceId, "workspace_demo_2025");
    assert.equal(metadata?.schemaVersion, CURRENT_DATABASE_VERSION);
    assert.deepEqual(
      listAppliedMigrations(databasePath).map((row) => row.version),
      [CURRENT_DATABASE_VERSION],
    );
  } finally {
    rmSync(tempDirectory, { recursive: true, force: true });
  }
});
