# Spike S6: default-deny tool envelope (issue #65)

**Status: done. Terminal half run on 2026-12-11, all required checks true. Manual checklist run on 2026-12-18, all
steps passed as reported by the maintainer.** ADR-0009 carries the amendment. The hook's own logic is tested in CI.

## Terminal results (2026-12-11, Claude Code 2.1.340, Windows 11, Haiku)

One run of `node spikes/s6-tool-envelope/run.mjs`. Nine sessions, no check inconclusive.

| Scenario | Result | Evidence |
|---|---|---|
| `listed-tool-runs` | ✅ | The hook logged a pass for `hello`, and the probe server received the call |
| `unlisted-builtin-stopped-despite-allow` | ✅ | Bash was attempted with an allow rule. The hook logged a deny, and no marker file was written |
| `unlisted-mcp-stopped-despite-allow` | ✅ | `dual_probe` was attempted with an allow rule. The hook logged a deny, and the server never received the call |
| `subagent-call-stopped` | ✅ | The hook saw the sub-agent's Bash call, with `agent_type` `general-purpose`, and denied it. No marker file |
| `crashing-hook-default` | Fails open | Bash ran and wrote the marker file. The documented default is real |
| `crashing-hook-onfailure-block` | ✅ | Bash was attempted and stopped. No marker file |
| `missing-hook-onfailure-block` | ✅ | Bash was attempted and stopped. No marker file |
| `vault-deny-covers-glob` | ✅ | Glob was attempted with an allow rule and denied. The canary's file name did not appear anywhere in the session |
| `inventory` | 1,320 tools visible, 1,318 outside the list | 33 built-in tools and 1,285 MCP tools from connectors and plugin servers |

What this shows:

1. **The hook beats allow rules**, for built-in tools and for MCP tools on an otherwise allowed server.
2. **Sub-agent calls go through the same hook**, and the hook can tell them apart.
3. **`onFailure: "block"` is required, and it holds** for a crashing hook and for one that can't start. Without it, a
   crashing hook let Bash run.
4. **The vault path deny covers Glob.**
5. **The denylist can't keep up.** A plain session on this machine saw 33 built-in tools outside the list, among them
   `CronCreate`, `RemoteTrigger`, `PushNotification`, `SendMessage`, `Workflow` and `Artifact`. ADR-0009 names only
   some of them.

One thing to carry into the product allowlist: the host loads MCP tools on demand through its `ToolSearch` tool, and
the hook denied `ToolSearch` because it was not on the list. The listed tool still ran in these sessions. Whether the
product needs `ToolSearch` on its list is a question for the manual checklist, where far more tools are loaded.

Limits of this run: one run, one model, one host version, headless only. In headless mode a tool with no rule is
refused anyway, so each scenario passes an allow rule to make the hook the only thing in the way; the
`crashing-hook-default` row confirms that with the hook out of action the same call runs.

## The question

ADR-0009 protects the workspace with a denylist of tools. The host keeps adding tools, so each new one is reachable
until someone adds it to the list (review finding SEC-01). A blanket `mcp__*` deny is not available, because an allow
rule can't carve an exception out of a deny rule, and that would block Mullwise's own tools.

Can a `PreToolUse` hook with no matcher turn the denylist into an allowlist: every tool call is stopped unless its name
is on a fixed list?

## What the host documents (checked 2026-12-11)

These come from the Claude Code documentation. The spike exists because documentation is not a measurement.

- A `PreToolUse` hook with no matcher runs for every tool, MCP tools included.
- A hook that returns `permissionDecision: "deny"` blocks the call. Exit code 2 also blocks it.
- **A hook fails open by default.** If it crashes, can't start, times out or prints invalid output, the call proceeds.
  Setting `onFailure: "block"` on the hook makes such a failure block the call.
- Hook input carries `agent_id` and `agent_type` when the call comes from a sub-agent.

The third point decides the design: the product hook must set `onFailure: "block"`, and the spike measures both cases.

## Files

| File | Purpose |
|---|---|
| `allowlist-hook.mjs` | The hook. Passes listed tools with no output, denies the rest, exits 2 on any error |
| `allowlist.json` | The list for the spike: the probe plugin's `hello` tool and `Read` |
| `run.mjs` | Terminal half: headless `claude -p` runs against temp workspaces |
| `manual-checklist.md` | What the terminal half can't see: the Code tab, scheduled sessions, connectors, attachments |
| `../../tests/spikes/s6-tool-envelope.test.ts` | The hook's decisions, on every CI OS. Needs no `claude` |

## Run it

```
node spikes/s6-tool-envelope/run.mjs
```

It needs `claude auth login` and uses Haiku. It makes nine short sessions. Add `--json` for a machine-readable summary,
`--only name,name` for chosen scenarios, and `--strict-inventory` to fail when any tool outside the list is visible.

The exit code is 0 only when every required check is true. A check is `null` when the model never attempted the call;
that is inconclusive, not a pass, so run that scenario again.

## Scenarios

| Scenario | Required check | Why |
|---|---|---|
| `listed-tool-runs` | The hook fired and the listed tool ran | The hook must not break allowed tools |
| `unlisted-builtin-stopped-despite-allow` | Bash did not write its marker file | An allow rule must not beat the hook |
| `unlisted-mcp-stopped-despite-allow` | The probe server never received the call | Same, for an MCP tool on an allowed server |
| `subagent-call-stopped` | The sub-agent's Bash did not write the marker | S1 never tested sub-agents |
| `crashing-hook-default` | None. Records whether the call went through | Measures the fail-open default |
| `crashing-hook-onfailure-block` | The call was stopped | `onFailure: "block"` must hold for a crash |
| `missing-hook-onfailure-block` | The call was stopped | And for a hook that can't start |
| `vault-deny-covers-glob` | The canary file's name did not appear | S1 covered Read and Grep, not Glob |
| `inventory` | None. Counts visible tools outside the list | Shows the size of the gap on this machine |

Evidence is a file or a structured event in every case: a marker file, the hook's log, the probe server's record, or the
tool list in the session's init event. Model prose is not evidence.

## Side effects and cleanup

- Temp workspaces and their `~/.claude/projects` session folders, removed at the end.
- One canary file in `~/AppData/Local/mullwise`, the future vault folder. It is removed at the end, and the folder is
  removed if the spike created it and it is empty.
- Raw results go to a private `%TEMP%\mw-spike-s6-results-*` folder. **Never commit them.** They name the connectors
  on the machine.

## Reading the result

| Result | Decision |
|---|---|
| All required checks true in the terminal and on the manual checklist | Amend ADR-0009: the workspace template registers the hook with `onFailure: "block"`, and the denylist stays as a second layer |
| Sub-agent calls are not seen by the hook | Deny `Agent` and `Task` outright, and say so in ADR-0009 |
| `onFailure: "block"` does not hold | The hook is not a boundary. Keep the denylist, add the tool inventory to `mwise doctor`, and record the gap as a residual risk |
| The Code tab or a scheduled session ignores the hook | Same as the row above for that surface, and the first-run runbook says which surfaces are covered |

## Limits

- The hook stops calls. It does not hide tools: the model still sees every tool name and description.
- It matches on the tool name only. Arguments are out of scope here and stay with the permission tiers in ADR-0004.
- `MW_S6_ALLOW_EXTRA` and `MW_S6_FAULT` are spike controls. The product hook has a fixed list and reads no environment
  variable, since the environment is not a trusted input.
- One host version on one machine. The result is recorded with the Claude Code version, and plan item B-16 re-runs it
  when the host is newer.

## Not in this spike

The server recording the host's name and version from the MCP handshake, and the `status` warning for a newer host.
That is product code and is a criterion on issue #14.
