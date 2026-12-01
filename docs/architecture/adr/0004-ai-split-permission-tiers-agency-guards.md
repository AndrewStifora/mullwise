# ADR-0004: AI split, permission tiers and agency guards

- **Status:** Accepted
- **Date:** 2026-12-01
- **Evidence:** Spike S1 (#7), findings 5–6 and the Code-tab checks in [ADR-0005](0005-packaging-workspace-scoped-plugin.md). Drafted in `design-plan.json` (`adrs`, 0004).

## Context

- Structural changes the AI proposes (renames, merges, splits, new subjects) need the user's approval. That rule is
  binding from the kickoff decisions.
- Day-to-day work (capturing, filing, searching) must run without a prompt on every call, or the product is tiring
  to use.
- S1 showed that a tool with **no** allow rule is denied in `-p` and prompts interactively, an allow rule removes the
  prompt once the folder is trusted, and `requiresUserInteraction` **prompts even with an allow rule** and offers no
  "don't ask again", in the terminal and in the Code tab.
- Excessive agency (bulk edits, bulk marks) is threat `M2`.

## Decision

**Claude judges, and the server validates.** Claude decides what a thought is about and proposes structure. The server
enforces every limit and never trusts a count or an id that Claude supplies without checking it.

| Tier | Tools | Mechanism |
|---|---|---|
| Allow (no prompt) | `capture`, `organize`, `search`, `recall`, `digest`, `status`, `mark` | Allow rules in the workspace settings |
| Ask | `edit`, `undo` | No allow rule, so Claude Code prompts |
| Human only | `decide_suggestion` | `requiresUserInteraction`, which prompts whatever the allow rules say |

Guards enforced by the server:
- Tokens tie a follow-up call to the result it came from.
- Per-session budgets for writes.
- The **mark cap**: at most 5 changes to records of origin `mine` per call.
- The **edit anti-bulk rule**: one record per `edit` call.
- `undo` is limited to changes made by the same server instance.
- Provenance (AI-filed or user-filed) is derived from `sourceRef` by the server, never taken from the caller.

## Consequences

- Capture and filing never interrupt the user. Structure changes always stop for a human.
- A prompt-injected instruction can at worst file or mark a few records, which `undo` reverses. It can't approve a
  suggestion.

## Fallback

- If a host ignores `requiresUserInteraction`, `decide_suggestion` is left out of that host's tool list and approvals
  happen through the CLI.
