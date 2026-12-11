# ADR-0010: Identifier map

- **Status:** Proposed. The server name and frame tags were decided on 2026-12-11. The CLI command is still open.
- **Date:** 2026-12-11
- **Evidence:** The naming decision in [`../../product/naming.md`](../../product/naming.md); finding ARCH-01 in the
  [2026-12-11 review](../../review/2026-12-11/review.md); issue #63.

## Context

- The naming decision of 2026-09-25 says: the repo, plugin, packages and MCP server are named `mullwise`, and RTO is
  the internal codename, never public.
- Everything written since uses `rto`: the plugin, the CLI, the package scope, the frame tags, the vault file and
  folder, and the authenticated-data prefix. Only the keychain service is `mullwise`.
- No product code exists yet, so every name is still free to change. That ends with the first sealed record. The
  authenticated-data prefix is bound into every ciphertext, and the keychain service name locates the key.
- The plugin name sets the tool prefix (`mcp__plugin_<plugin>_<server>__<tool>`, S1 finding 2). That prefix is written
  into permission rules, the skill and the evals.
- "RTO" collides with common terms, which is why it was ruled out as a public name.

## Decision

**One rule:** anything that is stored, shipped or shown to a user is named `mullwise`. "RTO" appears only in prose,
as the codename, and in the Phase 0 lab and spike folders, which are never shipped.

| Identifier | In the documents today | Chosen value | Kind | Cost to change after P1a |
|---|---|---|---|---|
| Authenticated-data prefix | `rto/v1` | `mullwise/v1` | Storage | Permanent. A change means re-sealing every record |
| Keychain service | `mullwise` | `mullwise` (unchanged) | Storage | Permanent. A change orphans the key |
| Vault folder | `~/AppData/Local/rto` | `~/AppData/Local/mullwise`, and the platform equivalent elsewhere | Storage | High. It is in deny rules, backups and the runbook |
| Vault file | `rto.db` | `vault.db` | Storage | High |
| Plugin name | `rto` | `mullwise` | Public, wire | High. It sets the tool prefix |
| MCP server name | `rto` | `mwvault` | Wire | High. Part of the tool prefix |
| Tool prefix | `mcp__plugin_rto_rto__` | `mcp__plugin_mullwise_mwvault__` | Wire | High. Follows from the two rows above |
| Marketplace reference | `rto@<market>` | `mullwise@<market>` | Public | Medium |
| Skill handle | not written down | `/mullwise` | Public | Medium |
| Data frame tags | `<rto:data>` | `<mw:data>` | Wire | High. In the skill, contract tests and evals |
| Refs object | `rto-refs` | `mw-refs` | Wire | High |
| CLI command | `rto` | Open. See below | Public | Medium. It is in every runbook |
| Package scope | `@rto/*` | `@mullwise/*` | Public if published | Low while private |
| Workspace signal variable | `RTO_WORKSPACE` | `MULLWISE_WORKSPACE` | Internal | Low |
| Other environment variables | not yet named | `MULLWISE_` prefix | Internal | Low |
| Default workspace folder | `C:\Users\<you>\RTO` | `C:\Users\<you>\Mullwise` | Public default | Low. It is user configuration |
| Plugin setting for the workspace path | `userConfig.workspaceDir` | unchanged | Internal | Low |
| Phase 0 lab skill and folder | `rto-lab` | unchanged | Not shipped | None |
| S1 spike plugin | `rto-spike` | unchanged | Not shipped | None |

The file names of backups and exports are set in ADR-0012 and follow the same rule.

### Decided on 2026-12-11

- **MCP server name: `mwvault`.** The tool prefix is `mcp__plugin_mullwise_mwvault__`.
- **Frame tags: `mw`.** Results are wrapped in `<mw:data>…</mw:data>`, followed by one `mw-refs` object. The short
  form costs less context on every tool call. These are not commands, so the clash below does not affect them.

The rule above therefore has one stated exception: `mw` is the short form of `mullwise` for wire names.

### Open point: the CLI command

The maintainer chose `mw`, on the condition that it is not already a command for something else. It is:

- Wikimedia's MediaWiki developer CLI installs a command named `mw` ([mediawiki.org/wiki/CLI](https://www.mediawiki.org/wiki/CLI)).
- An unrelated npm package named `mw` exists. It is a middleware library and installs no command.

No `mw` command exists on the maintainer's machine today. The clash matters only for a user who also has the
MediaWiki tool, but a silent clash on `PATH` is a poor failure for a tool that guards a vault.

| Candidate | For | Against |
|---|---|---|
| `mullwise` | The brand. No known clash. A user can alias it | Eight letters |
| `mwise` | Short. No command or npm package of that name was found | Checked on one machine and on npm only |
| `mw` | Shortest. Matches the frame tags | Clashes with the MediaWiki CLI |
## Consequences

- The codename never reaches a user, a stored record or a published package.
- The documents need one renaming pass after this ADR is accepted: ADRs 0001 to 0005 and 0009, the roadmap, the
  security and testing documents, and the open issues. That pass is part of #58. `design-plan.json` stays as written,
  as a historical draft.
- New code takes its names from this table. A constant module in the core package holds the wire and storage names,
  so each is written once.
- A test asserts that no shipped file, tool name or stored prefix contains `rto`.

## Alternatives considered

- **Keep `rto` everywhere.** No renaming work now. It contradicts the naming decision, puts a codename with known
  collisions in front of users, and becomes permanent in the ciphertext prefix.
- **`rto` inside, `mullwise` outside.** Only public names change. It leaves two vocabularies, and the boundary between
  them is exactly where the current confusion sits: the tool prefix and the frame tags are both internal and visible.

## Fallback

- If `mullwise` is unavailable where a name must be registered (npm scope, marketplace), only that registered name
  takes a suffix. Stored and wire names do not change.
