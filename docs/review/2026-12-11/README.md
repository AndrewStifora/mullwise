# Project review, 2026-12-11

A complete review of Mullwise at the end of Phase 0, with the focus on architecture and security.

| Document | What it holds |
|---|---|
| [Review](review.md) | 27 findings with evidence and recommendations: 3 high, 13 medium, 11 low |
| [Work inventory](work-inventory.md) | Everything completed so far, by category |
| [Forward plan](plan.md) | All future work in three categories (9 fixes, 17 builds, 12 ideas), in order, with the existing backlog sorted beside it |

## The short version

- The design is sound and well evidenced. There is no product code yet, so nothing is exposed today.
- Three things should be settled before P1a code is written:
  1. The agent's tool boundary is a denylist. Make it an allowlist and test it (review SEC-01, plan B-03).
  2. Other agent sessions on the same account can reach the vault and its key. Put that in the threat model and choose
     a position (review SEC-02, plan B-04).
  3. Names are split between `mullwise` and `rto`. Fix the map before any name is stored (review ARCH-01, plan B-01).
- The method trial that Phase 0 required has not run (review PROC-01, plan B-07).
- Seven documents contradict later decisions. One small pull request fixes them (review DOC-01, plan F-01).

## How the review was done

Every ADR, the roadmap, the design plan, the security and testing documents, the CI workflows, the spikes, the lab and
the tests were read in full. GitHub settings, rulesets, alerts, issues and pull requests were read through the API.
`pnpm run verify` passed locally on Windows (typecheck, lint, 34 tests). Section 2 and section 9 of the
[review](review.md) say what was and was not covered.

Nothing outside this folder was changed, and no issues were filed.
