# Desktop App

This package will host the Electron desktop shell for the local-first tax workspace.

The desktop app must:

- open and manage local workspaces
- run versioned SQLite migrations safely
- preserve the previous working app version until upgrade validation succeeds
- expose or coordinate with the local MCP server
