import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";

import type { WorkspaceMetadata } from "@open-return/shared";

import { CURRENT_DATABASE_VERSION, type MigrationDefinition, MIGRATIONS } from "./migrations.ts";

const MIGRATIONS_DIRECTORY_URL = new URL("../migrations/", import.meta.url);

export interface AppliedMigrationRecord {
  version: number;
  name: string;
  appliedAt: string;
}

export interface EnsureWorkspaceDatabaseOptions {
  databasePath: string;
  migrations?: readonly MigrationDefinition[];
  now?: () => Date;
  migrationSqlLoader?: (migration: MigrationDefinition) => string;
  validateDatabase?: (database: DatabaseSync) => void;
}

export interface EnsureWorkspaceDatabaseResult {
  databasePath: string;
  backupPath?: string;
  created: boolean;
  migrated: boolean;
  schemaVersionBefore: number;
  schemaVersionAfter: number;
}

export class WorkspaceMigrationError extends Error {
  readonly backupPath?: string;
  readonly databasePath: string;
  readonly schemaVersionBefore: number;
  readonly targetVersion: number;

  constructor(options: {
    message: string;
    databasePath: string;
    schemaVersionBefore: number;
    targetVersion: number;
    backupPath?: string;
    cause?: unknown;
  }) {
    super(options.message, { cause: options.cause });
    this.name = "WorkspaceMigrationError";

    if (options.backupPath !== undefined) {
      this.backupPath = options.backupPath;
    }

    this.databasePath = options.databasePath;
    this.schemaVersionBefore = options.schemaVersionBefore;
    this.targetVersion = options.targetVersion;
  }
}

export function ensureWorkspaceDatabase(
  options: EnsureWorkspaceDatabaseOptions,
): EnsureWorkspaceDatabaseResult {
  const migrations = [...(options.migrations ?? MIGRATIONS)].sort(
    (left, right) => left.version - right.version,
  );
  const targetVersion = migrations[migrations.length - 1]?.version ?? 0;
  const now = options.now ?? (() => new Date());
  const sqlLoader = options.migrationSqlLoader ?? loadMigrationSql;
  const validateDatabase = options.validateDatabase ?? runPostMigrationValidation;
  const databasePath = resolve(options.databasePath);
  const created = !existsSync(databasePath);

  mkdirSync(dirname(databasePath), { recursive: true });

  const schemaVersionBefore = readWorkspaceDatabaseVersion(databasePath);

  if (schemaVersionBefore > targetVersion) {
    throw new WorkspaceMigrationError({
      message: `Workspace schema version ${schemaVersionBefore} is newer than supported version ${targetVersion}`,
      databasePath,
      schemaVersionBefore,
      targetVersion,
    });
  }

  const pendingMigrations = migrations.filter(
    (migration) => migration.version > schemaVersionBefore,
  );

  if (pendingMigrations.length === 0) {
    return {
      databasePath,
      created,
      migrated: false,
      schemaVersionBefore,
      schemaVersionAfter: schemaVersionBefore,
    };
  }

  const backupPath =
    existsSync(databasePath) && schemaVersionBefore > 0
      ? createWorkspaceBackup(databasePath, schemaVersionBefore, now())
      : undefined;

  const database = new DatabaseSync(databasePath);

  try {
    for (const migration of pendingMigrations) {
      applyMigration(database, migration, sqlLoader, now);
    }

    validateDatabase(database);
    synchronizeWorkspaceMetadataVersion(database, targetVersion);
  } catch (error) {
    database.close();

    if (backupPath !== undefined) {
      restoreWorkspaceBackup(backupPath, databasePath);
    }

    throw new WorkspaceMigrationError({
      message: `Failed to migrate workspace database to version ${targetVersion}`,
      databasePath,
      schemaVersionBefore,
      targetVersion,
      ...(backupPath !== undefined ? { backupPath } : {}),
      cause: error,
    });
  }

  database.close();

  return {
    databasePath,
    created,
    migrated: true,
    schemaVersionBefore,
    schemaVersionAfter: targetVersion,
    ...(backupPath !== undefined ? { backupPath } : {}),
  };
}

export function readWorkspaceDatabaseVersion(databasePath: string): number {
  const resolvedPath = resolve(databasePath);

  if (!existsSync(resolvedPath)) {
    return 0;
  }

  const database = new DatabaseSync(resolvedPath, { readOnly: true });

  try {
    const pragmaVersion = database.prepare("PRAGMA user_version").get() as
      | { user_version?: number }
      | undefined;

    if (typeof pragmaVersion?.user_version === "number" && pragmaVersion.user_version > 0) {
      return pragmaVersion.user_version;
    }

    if (!hasTable(database, "schema_migrations")) {
      return 0;
    }

    const row = database.prepare("SELECT MAX(version) AS version FROM schema_migrations").get() as
      | { version?: number | null }
      | undefined;

    return row?.version ?? 0;
  } finally {
    database.close();
  }
}

export function listAppliedMigrations(databasePath: string): AppliedMigrationRecord[] {
  const resolvedPath = resolve(databasePath);

  if (!existsSync(resolvedPath)) {
    return [];
  }

  const database = new DatabaseSync(resolvedPath, { readOnly: true });

  try {
    if (!hasTable(database, "schema_migrations")) {
      return [];
    }

    return database
      .prepare(
        `
          SELECT version, name, applied_at AS appliedAt
          FROM schema_migrations
          ORDER BY version ASC
        `,
      )
      .all() as unknown as AppliedMigrationRecord[];
  } finally {
    database.close();
  }
}

export function createWorkspaceBackup(
  databasePath: string,
  schemaVersion: number,
  timestamp: Date,
): string {
  const backupsDirectory = join(dirname(databasePath), "backups");
  const timestampLabel = timestamp.toISOString().replaceAll(":", "-");
  const backupFilename = `${basename(databasePath)}.v${schemaVersion}.${timestampLabel}.bak`;
  const backupPath = join(backupsDirectory, backupFilename);

  mkdirSync(backupsDirectory, { recursive: true });
  copyFileSync(databasePath, backupPath);

  return backupPath;
}

export function restoreWorkspaceBackup(backupPath: string, databasePath: string): void {
  copyFileSync(backupPath, databasePath);
}

export function readWorkspaceMetadata(databasePath: string): WorkspaceMetadata | null {
  const resolvedPath = resolve(databasePath);

  if (!existsSync(resolvedPath)) {
    return null;
  }

  const database = new DatabaseSync(resolvedPath, { readOnly: true });

  try {
    if (!hasTable(database, "workspace_metadata")) {
      return null;
    }

    const row = database
      .prepare(
        `
          SELECT
            workspace_id AS workspaceId,
            schema_version AS schemaVersion,
            app_version AS appVersion,
            created_at AS createdAt,
            updated_at AS updatedAt,
            encryption_version AS encryptionVersion,
            default_tax_year AS defaultTaxYear
          FROM workspace_metadata
          LIMIT 1
        `,
      )
      .get() as
      | (Omit<WorkspaceMetadata, "installedPackIds"> & {
          installedPackIds?: WorkspaceMetadata["installedPackIds"];
        })
      | undefined;

    if (row === undefined) {
      return null;
    }

    return {
      ...row,
      installedPackIds: readInstalledPackIds(database),
    };
  } finally {
    database.close();
  }
}

function applyMigration(
  database: DatabaseSync,
  migration: MigrationDefinition,
  sqlLoader: (migration: MigrationDefinition) => string,
  now: () => Date,
): void {
  const migrationSql = sqlLoader(migration);

  database.exec("BEGIN");

  try {
    database.exec(migrationSql);
    database
      .prepare(
        `
          INSERT INTO schema_migrations (version, name, applied_at)
          VALUES (?, ?, ?)
        `,
      )
      .run(migration.version, migration.name, now().toISOString());
    database.exec(`PRAGMA user_version = ${migration.version}`);
    database.exec("COMMIT");
  } catch (error) {
    try {
      database.exec("ROLLBACK");
    } catch {
      // Ignore rollback failures and rethrow the original cause.
    }

    throw error;
  }
}

function runPostMigrationValidation(database: DatabaseSync): void {
  const integrityResult = database.prepare("PRAGMA integrity_check").all() as Array<{
    integrity_check: string;
  }>;

  const failedCheck = integrityResult.find((row) => row.integrity_check !== "ok");

  if (failedCheck !== undefined) {
    throw new Error(`SQLite integrity_check failed: ${failedCheck.integrity_check}`);
  }

  const appliedVersions = database
    .prepare("SELECT version FROM schema_migrations ORDER BY version ASC")
    .all() as Array<{ version: number }>;

  for (let index = 1; index < appliedVersions.length; index += 1) {
    const previousVersion = appliedVersions[index - 1]?.version ?? 0;
    const currentVersion = appliedVersions[index]?.version ?? 0;

    if (currentVersion <= previousVersion) {
      throw new Error("schema_migrations contains non-increasing version history");
    }
  }
}

function synchronizeWorkspaceMetadataVersion(database: DatabaseSync, schemaVersion: number): void {
  if (!hasTable(database, "workspace_metadata")) {
    return;
  }

  database.prepare("UPDATE workspace_metadata SET schema_version = ?").run(schemaVersion);
}

function loadMigrationSql(migration: MigrationDefinition): string {
  const migrationPath = resolveMigrationSqlPath(migration.sqlFile);

  return readFileSync(migrationPath, "utf8");
}

function resolveMigrationSqlPath(sqlFile: string): string {
  const migrationBasename = basename(sqlFile);
  const candidatePaths = [
    resolve(process.cwd(), sqlFile),
    join(fileURLToPath(MIGRATIONS_DIRECTORY_URL), migrationBasename),
  ];

  for (const candidatePath of candidatePaths) {
    if (existsSync(candidatePath)) {
      return candidatePath;
    }
  }

  throw new Error(`Migration SQL file not found: ${sqlFile}`);
}

function hasTable(database: DatabaseSync, tableName: string): boolean {
  const row = database
    .prepare(
      `
        SELECT name
        FROM sqlite_master
        WHERE type = 'table' AND name = ?
      `,
    )
    .get(tableName) as { name?: string } | undefined;

  return row?.name === tableName;
}

function readInstalledPackIds(database: DatabaseSync): WorkspaceMetadata["installedPackIds"] {
  if (!hasTable(database, "installed_packs")) {
    return [];
  }

  return (
    database.prepare("SELECT pack_id FROM installed_packs ORDER BY pack_id ASC").all() as Array<{
      pack_id: string;
    }>
  ).map((row) => row.pack_id);
}

export { CURRENT_DATABASE_VERSION };
