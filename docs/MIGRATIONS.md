# Migration And Upgrade Model

## Goal

Users must not lose access to their local tax data because an app upgrade fails.

## Core Rule

Treat app upgrade and workspace migration as separate steps.

An update is only successful when:

- the new app version installs correctly
- required database migrations complete
- post-migration validation passes
- the new app can open the migrated workspace successfully

## Required Upgrade Flow

1. Download or stage the new app beside the currently working version.
2. Verify the new app artifact before activation.
3. Create a backup of the workspace database and any required local metadata.
4. Run forward-only migrations.
5. Validate the migrated workspace.
6. Mark the new app version active only after validation succeeds.
7. If anything fails, restore the backup and reopen the previous working app version when possible.

## Required Data Safety Behavior

- every workspace has an explicit schema version
- migrations are ordered and checked into source control
- migration filenames use `YYMMDDHHMMSS_description.sql` so alphabetical order matches execution order
- migration history is recorded in SQLite
- startup refuses to open an incompatible or partially migrated workspace
- backups are not deleted immediately after migration

## Failure Policy

If migration cannot complete safely:

- do not continue startup in the new app
- preserve the original backup
- preserve migration logs
- keep or restore the previous app version so the user still has access to their data

If automatic rollback is uncertain, stop rather than risk corruption.
