# ADR-0009: Admin boundary, workspace isolation and host residuals

- **Status:** Accepted
- **Date:** 2026-12-01
- **Evidence:** Spike S1 (#7), findings 7–11 and 14 in [ADR-0005](0005-packaging-workspace-scoped-plugin.md); the method-trial workspace `phase0/workspace/settings.json`. Drafted in `design-plan.json` (`adrs`, 0009).

## Context

- The vault, the key and admin operations (init, backup, recover, rekey) must be out of the agent's reach. Claude
  should reach Mullwise data only through the MCP tools ([ADR-0004](0004-ai-split-permission-tiers-agency-guards.md)).
- Deny rules that match on command arguments are fragile. Denying whole tools is reliable.
- S1 showed that a `Read` deny on the vault path holds **even with `--allowedTools Read`** and also blocks Grep.
- Other routes exist: a terminal-reading tool, PSReadLine history that persists typed text, and Claude Desktop
  in-process connectors that `deniedMcpServers` does not cover.
- The server inherits the host's full environment, session tokens included (S1 #11).

## Decision

The Mullwise workspace's `settings.json`:
- **Denies** Bash, PowerShell, Write, Edit, NotebookEdit, WebFetch, WebSearch, Artifact, `mcp__terminal` and
  `mcp__claude_ai_*`, plus `Read` of the vault folder.
- **Disables** auto mode and bypass-permissions mode, turns auto memory off, and sets `remoteControlAtStartup: false`.
- Uses `deniedMcpServers` for other servers. Connectors that are identified only by a UUID are denied in
  `settings.local.json`, because those ids differ per machine.
- **Admin work happens only in an external terminal**, never in a Claude session. The CLI keeps secrets off the command
  line and gates admin commands on a TTY.
- The server never logs, echoes or forwards its environment. Logging is allowlist-only.

What remains (host traces, PSReadLine, Desktop connectors) is recorded with its purge steps in
[host hygiene](../../security/host-hygiene.md), and is shown as a warning in `status`.

## Consequences

- A real boundary between the agent and the vault, made of whole-tool denies and a verified path deny.
- Part of the configuration is per machine (`settings.local.json`), so the first-run runbook must create it.

## Fallback

- If a host stops honouring the path deny, the vault moves under a folder that the workspace can't address, and the
  server becomes the only reader.
