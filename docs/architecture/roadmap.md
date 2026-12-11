# Roadmap and architecture summary

The full design is in [`design-plan.json`](design-plan.json). It covers the plan, ADR drafts,
backlog and critique changes, and was produced by a judge panel: 3 proposals, 2 judges, a synthesis, a critic and a final revision.
Where it conflicts with the **Decisions** below, the decisions win.

The P0 ADRs (0001–0005, 0007 and 0009) are accepted and live in [`adr/`](adr/README.md).
ADR-0006 (P1b) and ADR-0008 (P2b) are still drafts in `design-plan.json` under `adrs`. An
ADR in `adr/` supersedes its draft.

## Shape

The product ships as one Claude Code plugin, `mullwise` (codename RTO). It is enabled only in a dedicated workspace
folder.

| Part | Role |
|---|---|
| **Skill** | The organizing method: parse `subject: detail`, file, link, expand, recall. Claude makes every judgement on your subscription. |
| **stdio MCP server** | Deterministic storage, retrieval, validation, provenance and rendering. It makes no network calls and holds no API key. |
| **`mwise` CLI** | Admin work only a human should do: init, backup, verify, recover. |
| **Encrypted vault** | A sealed event log in `node:sqlite`. Each record is AES-256-GCM with AAD and padding. |

Tool results are framed as data (`<mw:data>`) to resist prompt injection stored in notes.

## Phases

| Phase | Outcome | Estimate |
|---|---|---|
| P0 | CI and required checks, spikes S1–S3, ADRs, and the **method trial** | 2–3 days + trial ≤10 days |
| P1a | Daily use: capture, search, recall (brief/checklist/overview), mark items | 5–7 focused days, plus the review additions |
| P1b | Cross-refs, subject suggestions with approval, undo, views, weekly digest, evals and red team | 6–9 focused days |
| P1.5 | Desktop Chat, rekey and forget, Remote Control runbook, deep scheduled tests | About 4 days |
| P2a | Calendar, Trello/Dayhand and Pocket through existing connectors | 3–4 days |
| P2b | Hosted write-only sealed inbox for phone capture (security gate) | 1–2 weeks |
| P3 | Release pipeline, multi-user and more, when there is measured need | open |

Estimates are durations of focused work, taken from the design plan. They are not calendar dates. The P1a figure
predates the 2026-12-11 review, which added work to that phase (issues #64 to #70); it has not been re-estimated.
Each phase has a GitHub milestone of the same name.

Issues carry the matching phase label: `phase:0` for P0, `phase:1` for P1a, P1b and
P1.5, `phase:2` for P2a and P2b, and `phase:3` for P3.

## Decisions (Andrew, 2026-09-26)

| Question | Decision | Change vs. design |
|---|---|---|
| Key custody | **OS keychain via `@napi-rs/keyring` + offline recovery code** | Replaces DPAPI-only. Works on Windows, macOS and Linux. [ADR-0002](adr/0002-key-custody-os-keychain-and-recovery-code.md) records this and supersedes the DPAPI draft in `design-plan.json`. |
| Disk encryption | Not available on this PC (Windows Home, no Device Encryption) | Vault encryption doesn't depend on it. Traces outside the vault are **mitigated in-app**: short transcript retention in the workspace, auto-memory off, and a warning in `status`. |
| Auto-file | **Yes, when confident.** Labelled AI-filed, one-step undo. Low confidence goes to the Inbox. | — |
| Expansion | **Light by default; rich for `talk` and `decision` subjects** | — |
| Method trial | **Run it.** Plain skill, non-sensitive thoughts only, ≤10 days. | The optional P0 lab becomes required. |

Answered earlier: general organizer, subject optional, auto cross-refs, approval-gated
renames, merges and splits, recall views plus digest, subject kinds, desktop-first,
public repo, TypeScript, MIT license.

## Decisions (Andrew, 2026-12-01)

The questions deferred on 2026-09-26, all answered:

| Question | Decision | Lands in |
|---|---|---|
| Backups | **Encrypted backup to a local folder you choose** (e.g. an external drive). The digest reminds you **weekly**. | P1a (`mwise backup`), P1b (reminder) |
| Digest | **Mondays 08:00.** A subject is **stale** after **7 days** with open items and no activity. | P1b |
| Languages | **English only.** Search and subject matching are tuned for English. | P1b |
| npm updates | **Renovate**, with grouped weekly PRs that respect the 3-day release age. Verify its pnpm 11 support first. Dependabot stays for Actions and security alerts. | Chore issue |
| Evals | **Run locally only**, on your subscription, before merging skill changes. No API key on GitHub. | P1b, P1.5 (`evals.yml` dropped) |
| P2b hosting | **Cloudflare Workers** (Durable Object + workers-oauth-provider), holding sealed ciphertext only | P2b, behind the security gate |
| Trello bridge | **No.** Phone capture waits for the P2b sealed inbox, so no thoughts go to a third party. | — |
| Extras | **Both, before P3:** a **printable cue card** (talk mode on one page) and a **disclosure ledger** (what was sent to Claude, and when) | P1.5 |
| Desktop session retention | **30 days** (`desktopSessionCleanupPeriodDays: 30`) | User setting |
| Method trial (#9) | **Ready but not started.** You run `phase0\setup-lab.ps1` when you want the 10 days to begin. | — |

Training opt-out is a claude.ai account setting (Settings → Privacy). Check it yourself; it can't be set from here.
