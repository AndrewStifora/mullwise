# Architecture decision records

One file per decision: context, decision, evidence, consequences and fallback. Drafts for
all nine come from the design panel (`../design-plan.json`). An ADR here supersedes its draft.

| ADR | Decision | Status | Evidence |
|---|---|---|---|
| [0001](0001-sealed-event-log-in-node-sqlite.md) | Sealed event log in `node:sqlite` | **Accepted** | Spike S3 (#7) |
| [0002](0002-key-custody-os-keychain-and-recovery-code.md) | Key custody: OS keychain plus recovery code | **Accepted** (amended 2026-09-26) | Spike S2 (#7) |
| [0003](0003-mcp-stdio-text-only-framed-results.md) | MCP over stdio with text-only framed results | **Accepted** | Spike S1 (#7) |
| [0004](0004-ai-split-permission-tiers-agency-guards.md) | AI split, permission tiers, agency guards | **Accepted** | Spike S1 (#7) |
| [0005](0005-packaging-workspace-scoped-plugin.md) | Packaging: workspace-scoped plugin | **Accepted** | Spike S1 (#7) |
| 0006 | Talk UX | Written at P1b start | — |
| [0007](0007-branching-ci-gate-dependencies.md) | Branching, CI gate, dependencies | **Accepted** | Implemented in #33, #34, #49 |
| 0008 | P2b sealed inbox on Workers | Written at P2b start | — |
| [0009](0009-admin-boundary-workspace-isolation.md) | Admin boundary, workspace isolation, host residuals | **Accepted**, amended 2026-12-18 | Spike S1 (#7), spike S6 (#65) |
| [0010](0010-identifier-map.md) | Identifier map: `mullwise` for everything stored, shipped or shown | **Accepted** | Naming decision; review ARCH-01 (#63) |
