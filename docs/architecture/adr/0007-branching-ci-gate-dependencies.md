# ADR-0007: Branching, CI gate and dependencies

- **Status:** Accepted
- **Date:** 2026-12-01 (implemented in #33 and #34)
- **Evidence:** `.github/workflows/ci.yml`, `.github/dependabot.yml`, `pnpm-workspace.yaml`, [`CONTRIBUTING.md`](../../../CONTRIBUTING.md). Drafted in `design-plan.json` (`adrs`, 0007).

## Context

- The repository is public and was bootstrapped with a `main protection` ruleset and a `release tags` ruleset.
- A required check that is **skipped** reports success, so a job skipped by a path filter or a failed dependency can
  let a broken PR merge.
- Dependabot doesn't support pnpm 11 lockfiles.
- There is one user and no one else installs Mullwise yet.

## Decision

1. **Gate.** `main` requires PRs, squash merges only, and two required checks:
   - `ci-ok`, which runs with `if: always()` and uses `re-actors/alls-green` to fail unless every needed job passed
     (static, tests on Ubuntu and Windows, gitleaks, osv-scanner)
   - CodeQL
2. **Branches** are `<type>/<issue>-<slug>`, where type is any Conventional Commit type except `revert`, enforced by the
   pre-push hook. PR titles are Conventional Commits.
3. **Dependencies.**
   - Dependabot version updates cover GitHub Actions only, grouped weekly with a 7-day cooldown. Actions are pinned by SHA.
   - npm dependencies are refreshed by hand for now. Renovate was chosen on 2026-12-01 (roadmap) and replaces this once its pnpm 11 support is confirmed. pnpm enforces `minimumReleaseAge` (3 days), `trustPolicy: no-downgrade`,
     `strictDepBuilds` and `blockExoticSubdeps`.
   - osv-scanner fails CI on any known advisory. Transitive fixes use `overrides` as security floors, each with a
     comment, until their parents catch up (#49).
4. **No releases** until install docs for other people exist: no tags, no GitHub Releases, no plugin bundle, no
   `.mcpb`. Plugin versions are bumped by hand with `pnpm bump`.
5. CI runs on the Node version in `.node-version`. Node 26 joins the matrix once it is LTS.

## Consequences

- A gate that can't be passed by a skipped job, and very little release overhead.
- osv-scanner can turn every open PR red at once when a new advisory appears. The fix is one lockfile PR, merged first.

## Fallback

- If Dependabot gains pnpm 11 support, add an npm ecosystem entry that keeps the same cooldown.
