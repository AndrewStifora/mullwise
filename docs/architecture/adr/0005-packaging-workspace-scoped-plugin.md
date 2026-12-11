# ADR-0005: Packaging (workspace-scoped Claude Code plugin)

- **Status:** Accepted (terminal and Code tab verified 2026-12-01)
- **Date:** 2026-09-26, amended 2026-12-01 with the S1 empirical runs
- **Evidence:** Spike S1 (#7): `spikes/s1-plugin/`. Headless runs on Claude Code 2.1.330 (Haiku), Windows 11, Node 24.21.0.

## Context

Mullwise tools must exist **only** in the dedicated Mullwise workspace:
- never in coding sessions
- never next to unrelated connectors

The server must also refuse to serve anywhere else, as a second line of defence.

## Decision

1. **Plugin `mullwise`, `defaultEnabled: false`.** It's installed **and enabled** at project scope from the workspace:
   - `claude plugin install mullwise@<market> --scope project` writes `enabledPlugins: { "mullwise@<market>": false }`
   - `claude plugin enable mullwise@<market> --scope project` flips it to `true`

   Both are verified.
2. **Server-side workspace lock.** The server starts **locked** unless `CLAUDE_PROJECT_DIR` equals the configured workspace
   path (`userConfig.workspaceDir`, default `C:\Users\<you>\Mullwise`). Every server process received
   `CLAUDE_PROJECT_DIR` in S1. The workspace's `settings.json` also sets `env.MULLWISE_WORKSPACE=1`, which S1 showed does reach
   the server. That's a second signal, not the lock.
3. **The workspace trust dialog must be accepted once.** Project `permissions.allow` rules aren't applied in a folder
   that was never trusted.
4. **Text-only results** (ADR-0003). This is confirmed: when a result carries both channels, the model sees only
   `structuredContent`.
5. **Desktop Chat (P1.5)** gets exactly one server per session, decided by its own spike.

## S1 findings (empirical, 2026-12-01)

S1 ran before [ADR-0010](0010-identifier-map.md) fixed the names. The rows below keep the names the spike used
(`rto-spike`, `RTO_WORKSPACE`, `~/AppData/Local/rto`). The decision above uses the ADR-0010 names.

| # | Question | Result |
|---|---|---|
| 1 | Protocol version | Claude Code 2.1.330 requests **2025-11-25**. 2026-07-28-only features can't be relied on (matches ADR-0003). |
| 2 | Tool prefix | `mcp__plugin_rto-spike_hello__hello` confirms the `mcp__plugin_<plugin>_<server>__<tool>` pattern. |
| 3 | Text-only result | ✅ The nonce reached the model verbatim. |
| 4 | Both channels | ⚠️ The model saw **only `structuredContent`**, and the text channel was dropped. That confirms the text-only decision. |
| 5 | `requiresUserInteraction` | ✅ It was denied in `-p` **despite an allow rule** ("MCPTool requires permission"), and also denied in `dontAsk`. |
| 6 | No allow rule, `-p` | A normal tool is denied ("you haven't granted it yet"). It needs an allow rule. |
| 7 | `defaultEnabled: false` | **Applies even to `--plugin-dir`:** the plugin's tools and server don't load at all until it's enabled. |
| 8 | Enablement isolation | ✅ After a project-scope install plus enable: 4 tools and a connected server **in the workspace**, and **none** in another folder. |
| 9 | Settings `env` | ✅ It reaches the server, both as inherited variables and through `.mcp.json` `${VAR}` expansion. The docs implied otherwise. |
| 10 | `${RTO_WORKSPACE:-0}` | Unset gives `"0"`. Set in the shell or in settings gives `"1"`. **Set to an empty string gives `""`** (`:-` didn't treat empty as unset). Don't rely on it as the lock. |
| 11 | Server environment | The server **inherits the host's full environment**: about 127 variables, including Claude Code session variables, among them a messaging token. **The server must never log, echo or forward its environment.** This is added to the threat model. |
| 12 | Runtime | `node` resolves to the nvm-managed Node 24.21.0. The server's cwd is the workspace folder. |
| 13 | Plugin copies | Marketplace installs are cached under `~/.claude/plugins/cache/<market>/<plugin>`, with state in `~/.claude/plugins/data/<plugin>-<market>`. The native keychain module ships inside the plugin folder (ADR-0002). |
| 14 | Deny rules | ✅ `Read(~/AppData/Local/rto/**)` denied Read **despite `--allowedTools Read`**, and also denied Grep on the folder. The canary never appeared in the output. |

### Code tab (2026-12-01, with Andrew)

| Check | Result |
|---|---|
| Allow rule suppresses the prompt for a normal tool, once the folder is trusted | ✅ `hello` ran with no prompt |
| `requiresUserInteraction` | ✅ Prompted despite the allow rule, with **no** "don't ask again" option |
| Isolation | ✅ No rto-spike tools in a Code session in another folder |
| Server environment | Same Node 24.21.0 and protocol 2025-11-25 as the terminal. `CLAUDE_PROJECT_DIR` is the workspace (113 variables vs 127 in the terminal). |
| Plugin root | A plugin from a **local-folder marketplace** runs from its source folder (`CLAUDE_PLUGIN_ROOT` = the repo path), not from a cache copy |

## Consequences

- No Mullwise tools in coding sessions, verified in the terminal. The lock also covers a mis-enabled plugin.
- The first-run runbook includes: **accept the trust dialog in the workspace**, and **`claude plugin enable --scope project`**.
- The server inherits host secrets through its environment. Logging uses an allowlist and never dumps the environment.
- The plugin layout must carry `@napi-rs/keyring` and its native binary (ADR-0002) next to the server bundle.

## Fallback

- **If the Code tab doesn't honour project `enabledPlugins`:** install at user scope disabled, and enable it only in
  the workspace's `.claude/settings.local.json`.
- **If `CLAUDE_PROJECT_DIR` isn't reliable in the Code tab:** fall back to the settings `env` `MULLWISE_WORKSPACE=1`, which S1
  showed reaches the server.
