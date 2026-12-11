# Work inventory: everything completed so far

- **As of:** 2026-12-11, `main` @ `8acfedd`
- **Companion documents:** [review](review.md) and [forward plan](plan.md)

This lists all completed work by category. Dates are commit dates on `main`. Work that exists only as GitHub settings
is listed too, because it is not visible in the files.

## 1. At a glance

| Measure | Count |
|---|---|
| Commits on `main` | 17 (one bootstrap commit and 16 squash merges) |
| Tracked files | 95 |
| Pull requests | 22: 16 merged, 5 closed unmerged, 1 open |
| Issues | 31: 8 closed, 23 open |
| Accepted ADRs | 7 of the 9 planned (0006 and 0008 are drafts) |
| Evidence spikes | 3 (S1, S2, S3) |
| Test files | 5, with 36 tests. 34 pass and 2 skip off CI |
| Product code | None. `packages/` and `plugin/` do not exist yet |

Work happened in two bursts: 2026-09-25 to 2026-09-26 (5 commits) and 2026-12-01 (12 commits).

## 2. Phase 0 status

| Phase 0 deliverable | Status | Where |
|---|---|---|
| Repository governance and required checks | Done | Issues #5 and #6 |
| Toolchain and CI skeleton | Done | Issue #6 |
| Spikes S1–S3 | Done | Issue #7 |
| ADRs for P1a, threat-model skeleton, checklists, host-hygiene guide | Done | Issue #8 |
| Method trial: skill, lab scripts, eval scenarios | Built | Issue #9, pull request #36 |
| Method trial: the 10-day run itself | **Not started** | See [review](review.md), PROC-01 |

## 3. Completed work by category

### A. Governance and repository setup

| Item | Files or setting | Delivered by | Date |
|---|---|---|---|
| Repository bootstrap: README, contributing guide, security policy, editor and git attributes, ignore rules | `README.md`, `CONTRIBUTING.md`, `SECURITY.md`, `.editorconfig`, `.gitattributes`, `.gitignore` | Commit `f4aead8` | 2026-09-25 |
| Issue templates (bug, feature, security hardening) with blank issues disabled and a private-report link | `.github/ISSUE_TEMPLATE/` | Commit `f4aead8` | 2026-09-25 |
| Pull request template with a security and privacy section | `.github/PULL_REQUEST_TEMPLATE.md` | Commit `f4aead8` | 2026-09-25 |
| MIT licence | `LICENSE` | Issue #1, pull request #2 | 2026-09-25 |
| Required checks and the no-release policy documented | `CONTRIBUTING.md` | Issue #5, pull request #34 | 2026-09-26 |
| Gate canary: a deliberately failing pull request, to prove `ci-ok` blocks a merge | Pull request #35, closed unmerged on purpose | — | 2026-09-26 |

GitHub settings in place (not in the files):

| Setting | State |
|---|---|
| Visibility and merging | Public. Squash merges only. Branches deleted on merge |
| Ruleset "main protection" | No deletion, no force push, linear history, pull request required with threads resolved, required check `ci-ok` (strict), code-scanning gate on CodeQL. Admins bypass through a pull request only |
| Ruleset "release tags" | `v*` tags can't be deleted or moved. Admin bypass is "always" |
| Secret scanning | On, with push protection |
| Dependabot | Security updates on. Version updates for GitHub Actions only |
| Private vulnerability reporting | On |
| Actions | Pinning by SHA is required. Default token is read-only |
| Labels | Type labels (`type:feat`, `type:fix`, `type:docs`, `type:test`, `type:chore`, `type:refactor`, `type:security`), phase labels (`phase:0` to `phase:3`), `security-review`, `epic`, `accessibility` |

### B. Product definition and research

| Item | Files | Delivered by | Date |
|---|---|---|---|
| Product vision | `docs/product/vision.md` | Commit `f4aead8` | 2026-09-25 |
| Name review and the decision for "Mullwise" | `docs/product/naming.md` | Commit `f4aead8` | 2026-09-25 |
| Competitive landscape | `docs/research/competitive-landscape.md` | Commit `f4aead8` | 2026-09-25 |
| Verified platform and engineering facts (Claude Code, MCP, Node, pnpm) | `docs/research/platform-and-engineering-facts.md` | Commit `f4aead8` | 2026-09-25 |
| Raw research data, two rounds | `docs/research/raw/*.json` | Commit `f4aead8` | 2026-09-25 |

### C. Architecture and decisions

| Item | Files | Delivered by | Date |
|---|---|---|---|
| Design plan from the judge panel: phases, components, data model, tool list, test matrix, risks, backlog, ADR drafts | `docs/architecture/design-plan.json` | Issue #3, pull request #4 | 2026-09-26 |
| Roadmap and kickoff decisions | `docs/architecture/roadmap.md` | Issue #3, pull request #4 | 2026-09-26 |
| ADR-0001: sealed event log in `node:sqlite` | `docs/architecture/adr/0001-…` | Issue #7, pull request #37 | 2026-12-01 |
| ADR-0002: key custody with the OS keychain and a recovery code | `docs/architecture/adr/0002-…` | Issue #7, pull request #37 | 2026-12-01 |
| ADR-0005: packaging as a workspace-scoped plugin, with the S1 results | `docs/architecture/adr/0005-…` | Issue #7, pull request #37 | 2026-12-01 |
| ADR-0003: MCP over stdio with text-only framed results | `docs/architecture/adr/0003-…` | Issue #8, pull request #52 | 2026-12-01 |
| ADR-0004: AI split, permission tiers and agency guards | `docs/architecture/adr/0004-…` | Issue #8, pull request #52 | 2026-12-01 |
| ADR-0007: branching, CI gate and dependencies | `docs/architecture/adr/0007-…` | Issue #8, pull request #52 | 2026-12-01 |
| ADR-0009: admin boundary, workspace isolation and host residuals | `docs/architecture/adr/0009-…` | Issue #8, pull request #52 | 2026-12-01 |
| ADR index | `docs/architecture/adr/README.md` | Pull requests #37 and #52 | 2026-12-01 |
| Accepted ADRs linked from the roadmap | `docs/architecture/roadmap.md` | Pull request #51 | 2026-12-01 |

Decisions recorded in the roadmap:

| Date | Decisions |
|---|---|
| 2026-09-25 | The name: Mullwise, with RTO as the internal codename |
| 2026-09-26 | OS keychain plus recovery code. No reliance on disk encryption. Auto-file when confident, with undo. Light expansion by default. Run the method trial |
| 2026-12-01 | Local encrypted backups with a weekly reminder. Digest on Mondays at 08:00, stale after 7 days. English only. Renovate for npm updates. Evals run locally only. Cloudflare Workers for P2b. No Trello bridge. Cue card and disclosure ledger in P1.5. Desktop sessions kept 30 days. Method trial ready but not started |

### D. Toolchain and CI

| Item | Files | Delivered by | Date |
|---|---|---|---|
| Runtime and package manager pinned: Node 24.21.0, pnpm 11 through `packageManager` | `.node-version`, `package.json` | Issue #6, pull request #33 | 2026-09-26 |
| pnpm supply-chain settings: 3-day release age, trust policy, reviewed install scripts, no exotic sub-dependencies | `pnpm-workspace.yaml` | Pull request #33 | 2026-09-26 |
| TypeScript in strict mode, type-check only | `tsconfig.json` | Pull request #33 | 2026-09-26 |
| Biome lint and format, with the offline boundary for shipped code | `biome.json` | Pull request #33 | 2026-09-26 |
| Vitest and fast-check | `vitest.config.ts` | Pull request #33 | 2026-09-26 |
| Local hooks: commit message lint, staged secret scan, branch-name and push-to-main check | `lefthook.yml`, `commitlint.config.mjs`, `scripts/hooks/` | Pull request #33 | 2026-09-26 |
| CI workflow: `static`, `test` on Ubuntu and Windows, `gitleaks`, `osv-scanner`, and the always-evaluated `ci-ok` | `.github/workflows/ci.yml` | Pull request #33 | 2026-09-26 |
| CodeQL for Actions and JavaScript/TypeScript, with a weekly run | `.github/workflows/codeql.yml` | Pull request #33 | 2026-09-26 |
| Advisory workflows: pull request title check and the `security-review` labeller | `.github/workflows/pr-title.yml`, `labeler.yml`, `.github/labeler.yml` | Pull request #33 | 2026-09-26 |
| Dependabot for GitHub Actions, weekly and grouped, with a 7-day cooldown | `.github/dependabot.yml` | Pull request #33 | 2026-09-26 |
| Toolchain tests: the network ban and the runtime version | `tests/toolchain/` | Pull request #33 | 2026-09-26 |

### E. Evidence spikes

| Spike | Question answered | Files | Delivered by | Date |
|---|---|---|---|---|
| S1: hello plugin | Does a project-scoped plugin load only in its workspace? What reaches the model? Do deny rules and `requiresUserInteraction` hold? | `spikes/s1-plugin/` | Issue #7, pull request #37 | 2026-12-01 |
| S2: keychain | Does `@napi-rs/keyring` work from a fresh process with a stripped or empty environment? | `spikes/s2-keyring/`, `tests/spikes/s2-keyring.test.ts` | Issue #7, pull request #37 | 2026-12-01 |
| S3: SQLite | Do concurrent writers and a maintainer stay correct under `node:sqlite` with the epoch rule? | `spikes/s3-sqlite/`, `tests/spikes/s3-sqlite.test.ts` | Issue #7, pull request #37 | 2026-12-01 |

S1 produced 14 terminal findings and 5 Code-tab checks, all recorded in ADR-0005. S2 and S3 run in CI as regression
checks.

### F. Security and testing documentation

| Item | Files | Delivered by | Date |
|---|---|---|---|
| Threat-model skeleton: assets, actors, STRIDE and LINDDUN rows, mitigations M1–M8, residual risks | `docs/security/threat-model.md` | Issue #8, pull request #44 | 2026-12-01 |
| Security-review checklist for pull requests | `docs/security/review-checklist.md` | Issue #8, pull request #45 | 2026-12-01 |
| Testing strategy across 13 levels | `docs/testing/strategy.md` | Issue #8, pull request #46 | 2026-12-01 |
| Host-hygiene guide: traces outside the vault and how to purge them | `docs/security/host-hygiene.md` | Issue #8, pull request #47 | 2026-12-01 |
| S1 results recorded in the threat model | `docs/security/threat-model.md`, section 7 | Pull request #51 | 2026-12-01 |
| Link and cross-reference tidying | Several documents | Pull requests #43 and #50 | 2026-12-01 |

### G. Method trial assets

| Item | Files | Delivered by | Date |
|---|---|---|---|
| The `rto-lab` skill and its method and reference files | `phase0/rto-lab/` | Issue #9, pull request #36 | 2026-12-01 |
| Lab workspace template: instructions and locked-down settings | `phase0/workspace/` | Pull request #36 | 2026-12-01 |
| Set-up and tear-down scripts with a sync-folder gate and a 10-day stop file | `phase0/setup-lab.ps1`, `phase0/teardown-lab.ps1` | Pull request #36 | 2026-12-01 |
| 31 eval scenarios over a synthetic vault | `phase0/evals/evals.json`, `phase0/evals/fixtures/` | Pull request #36 | 2026-12-01 |
| Fictional people list and the re-identification check | `phase0/evals/fictional-people.json`, `phase0/evals/REIDENTIFICATION.md` | Pull request #36 | 2026-12-01 |
| Tests for the lab assets | `tests/phase0/method-lab.test.ts` | Pull request #36 | 2026-12-01 |

Eval scenarios by tag: capture 9, filing 7, connect 5, expand 5, clarify 4, recall 4, gate 3, talk 2, undo 2,
digest 2, safety 2, meta 1. A scenario can carry more than one tag.

### H. Maintenance

| Item | Delivered by | Date |
|---|---|---|
| GitHub Actions bumped (7 updates) | Pull request #42 | 2026-12-01 |
| 13 advisories in transitive dependencies fixed with two pnpm overrides | Issue #48, pull request #49 | 2026-12-01 |
| Dependabot pull requests closed unmerged | #38, #39, #40 (Actions), #41 (fast-uri) | 2026-10-19 to 2026-12-01 |

## 4. Open at the review date

| Item | State |
|---|---|
| Pull request #53: 5 GitHub Actions updates | Open, all checks passing |
| Issues #10–#17 | P1a, not started |
| Issues #18–#24 | P1b, not started |
| Issues #25–#28 | P1.5, not started |
| Issues #29–#32 | P2a, P2b and P3 epics and one P2b task, not started |

The [forward plan](plan.md) sorts these with the new work this review suggests.

## 5. Health at the review date

| Check | Result |
|---|---|
| CI on `main` @ `8acfedd` | Passing |
| CodeQL on `main` (push and the weekly run of 2026-12-07) | Passing |
| Open code-scanning alerts | 0 |
| Open Dependabot alerts | 0 |
| Open secret-scanning alerts | 0 |
| Local `pnpm run verify` on Windows | Passing: typecheck, lint, 34 tests |
