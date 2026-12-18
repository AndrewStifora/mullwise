# ADR-0009: Admin boundary, workspace isolation and host residuals

- **Status:** Accepted, amended 2026-12-18 (default-deny tool allowlist, spike S6)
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

## Amendment (2026-12-18): default-deny tool allowlist

The denylist above names the tools known on 2026-12-01. It can't name tools that a host update, a plugin or a connector
adds later. Spike S6 counted 1,320 tools visible to one session, 1,318 of them outside the Mullwise list, so a list of
denied names is not a boundary on its own (review finding SEC-01, issue #65).

The workspace template therefore also registers a **`PreToolUse` allowlist hook**:

- The hook has no matcher, so it sees every tool call. A tool on its fixed list passes to the normal permission flow.
  Any other tool is refused, even when an allow rule names it.
- It is registered with **`onFailure: "block"`**. The host's default is to let the call through when a hook crashes,
  can't start or times out, and S6 confirmed that default. With `onFailure: "block"` a crashing hook and a missing hook
  file both stopped the call.
- The list is fixed in the shipped hook. The hook reads no environment variable and logs tool names only, never tool
  input.
- The denylist, the vault `Read` deny and `deniedMcpServers` stay as a second layer.
- `mwise doctor` checks that the hook is registered with `onFailure: "block"` and that the hook file exists.

Measured in [spike S6](../../../spikes/s6-tool-envelope/README.md):

- **Terminal, 2026-12-11** (Claude Code 2.1.340, Windows 11, nine sessions): the listed tool ran; an unlisted built-in
  tool, an unlisted MCP tool and a shell call made inside a sub-agent were all stopped; a `Glob` of the vault folder was
  denied. The hook also refused `ToolSearch`, and the listed tool still ran.
- **Desktop app, 2026-12-18** ([manual checklist](../../../spikes/s6-tool-envelope/manual-checklist.md)): the Code tab,
  a connector call, an attached file and the vault path, a scheduled session and a missing hook file. The maintainer
  reported that every step passed. Per-step observations were not recorded.

Limits of the amendment:

- The hook stops calls. It does not hide tools, so the model still sees every tool name and description.
- It matches on the tool name. Arguments stay with the permission tiers in
  [ADR-0004](0004-ai-split-permission-tiers-agency-guards.md).
- The result holds for one host version on one machine. The spike is re-run when the host is newer.

## Consequences

- A real boundary between the agent and the vault, made of a default-deny tool allowlist, whole-tool denies and a
  verified path deny.
- A tool that Mullwise needs later must be added to the hook's list, or the hook refuses it.
- Part of the configuration is per machine (`settings.local.json`), so the first-run runbook must create it.

## Fallback

- If a host stops honouring the path deny, the vault moves under a folder that the workspace can't address, and the
  server becomes the only reader.
