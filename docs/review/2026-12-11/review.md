# Architecture and security review

- **Date:** 2026-12-11
- **Reviewed at:** `main` @ `8acfedd` (17 commits, 95 tracked files), plus the GitHub repository settings, rulesets,
  alerts, 31 issues and 22 pull requests as they stood on the review date.
- **Companion documents:** [work inventory](work-inventory.md) (what is done) and [forward plan](plan.md) (what to do next).

## 1. Summary

Mullwise is at the end of Phase 0. The repository holds decisions, evidence and rails. It holds **no product code**:
there is no `packages/` or `plugin/` folder yet. So this review judges the design, the evidence behind it, and the
controls that will carry the first code.

The design is sound and unusually well evidenced for its stage. Seven ADRs are accepted, three spikes back them with
recorded measurements, and the CI gate was proven with a deliberately failing pull request. CI and CodeQL are green at
`HEAD`, and there are no open code-scanning, Dependabot or secret-scanning alerts.

The review found 27 issues: 3 high, 13 medium and 11 low. None is a live vulnerability, because nothing runs on real
data yet. The three that matter most:

1. **The agent's tool boundary is a denylist** ([SEC-01](#sec-01)). The workspace blocks named tools. The host keeps
   adding tools, so each new one is reachable until someone notices and adds it to the list.
2. **Other agent sessions on the same Windows account are not in the threat model** ([SEC-02](#sec-02)). A coding
   session in any other folder has a shell, runs as the same user, and can read both the vault file and its key.
3. **The names are split between `mullwise` and `rto`** ([ARCH-01](#arch-01)). Several of these names become permanent
   the day the first record is sealed.

All three are cheap to settle now and expensive after the first-real-data gate.

One process point sits beside them: the **method trial has not run** ([PROC-01](#proc-01)). The roadmap made it a
required part of Phase 0, and its issue is closed.

## 2. Scope and method

| Reviewed | How |
|---|---|
| All 7 ADRs, the roadmap, `design-plan.json`, the security, testing, product and platform-facts docs | Read in full |
| CI workflows, Dependabot config, hooks, lint and TypeScript config, pnpm settings | Read in full |
| Spikes S1–S3, the Phase 0 lab (skill, scripts, workspace settings) and all 5 test files | Read in full, except the two skill reference files and the fixture vault |
| The 31 eval scenarios | Counted by tag. The safety and gate scenarios were read |
| GitHub settings, both rulesets, alerts, issues, pull requests, workflow runs | Read through the GitHub API |
| Local build | `pnpm install --frozen-lockfile`, then `pnpm run verify` |

**Local result (Windows 11, Node 24.21.0, pnpm 11.27.1):** typecheck clean, Biome checked 26 files with no findings,
Vitest ran 5 files with 34 tests passed and 2 skipped. The two skips are expected off CI: the real-names denylist check
(its local file is absent) and the exact Node version check (CI only).

**Not covered:** the raw research JSON under `docs/research/raw/`, the competitive landscape, macOS and Linux, and
anything about Claude Code's behaviour beyond what spike S1 recorded. One point was checked against the current Claude
Code documentation: a deny rule always beats an allow rule, and a `PreToolUse` hook can block a tool call. Where a
recommendation depends on host behaviour that has not been tested, it is written as a spike.

**Severity scale:**

| Level | Meaning |
|---|---|
| High | Settle before P1a code is written or before real data enters. It weakens a core security claim, or it is costly to change later. |
| Medium | Fix during P1a. A real gap, but bounded. |
| Low | Hygiene. Fix when the area is next touched. |

## 3. What is strong

- **Decisions rest on measurements.** S2 and S3 run as regression tests in CI, so the evidence can't silently rot.
- **The text-only result channel was verified, not assumed.** S1 showed that the model drops the text block when a
  result also carries `structuredContent`. ADR-0003 follows from that.
- **A human-only tool tier that holds.** `requiresUserInteraction` prompted despite an allow rule, in the terminal and
  in the Code tab, with no "don't ask again".
- **The CI gate can't be skipped by a skipped job.** `ci-ok` runs with `if: always()`, and pull request #35 proved it
  blocks a red build.
- **Supply-chain settings are ahead of the code.** Actions are pinned by SHA and the repository enforces it. Workflows
  start from `permissions: {}`. pnpm enforces a 3-day release age, `trustPolicy: no-downgrade`, `strictDepBuilds` and
  `blockExoticSubdeps`. gitleaks, osv-scanner and CodeQL run on every pull request.
- **Privacy discipline in the repository.** Fixtures are synthetic, a test checks them against a local real-names
  list, and the lab accepts only non-sensitive thoughts.
- **The threat model is honest about what it does not cover.** Same-user malware, host traces and Anthropic retention
  are stated as out of scope or residual, not hidden.

## 4. Findings at a glance

| ID | Severity | Finding |
|---|---|---|
| [SEC-01](#sec-01) | High | The workspace tool boundary is a denylist, and the host keeps adding tools |
| [SEC-02](#sec-02) | High | Other agent sessions on the same account are missing from the threat model |
| [ARCH-01](#arch-01) | High | Identifiers are split between `mullwise` and `rto`, and some become permanent |
| [SEC-03](#sec-03) | Medium | The data frame uses a fixed delimiter that stored text can imitate |
| [SEC-04](#sec-04) | Medium | The crypto envelope is not specified well enough to implement |
| [SEC-05](#sec-05) | Medium | The event log can't detect truncation or rollback |
| [SEC-06](#sec-06) | Medium | The offline boundary is lint-only, and the lint can be bypassed |
| [SEC-07](#sec-07) | Medium | The workspace lock's path comparison is unspecified |
| [SEC-08](#sec-08) | Medium | The server keeps the full inherited environment for its whole life |
| [SEC-09](#sec-09) | Medium | S1 evidence is narrow and tied to one host version |
| [ARCH-02](#arch-02) | Medium | No package skeleton or port contracts, and the P1a issues are stubs |
| [ARCH-03](#arch-03) | Medium | No contract for event schema evolution |
| [ARCH-04](#arch-04) | Medium | Backup and restore are decided only at roadmap level |
| [ARCH-05](#arch-05) | Medium | No start-up or search budget behind the "no snapshots" decision |
| [DOC-01](#doc-01) | Medium | Seven documents disagree with later decisions |
| [PROC-01](#proc-01) | Medium | The required method trial has not run, and its issue is closed |
| [SEC-10](#sec-10) | Low | Repository and CI settings have eight small gaps |
| [SEC-11](#sec-11) | Low | The public design plan contains a local profile path |
| [SEC-12](#sec-12) | Low | The method lab has four small gaps |
| [ARCH-06](#arch-06) | Low | `design-plan.json` is a partly superseded source of truth |
| [ARCH-07](#arch-07) | Low | Spike code is a workspace package and a test dependency |
| [ARCH-08](#arch-08) | Low | CI runs one Node version, and the date set for adding Node 26 has passed |
| [ARCH-09](#arch-09) | Low | The local git hooks have no tests |
| [DOC-02](#doc-02) | Low | `SECURITY.md` describes enforcement that does not exist yet |
| [DOC-03](#doc-03) | Low | Issue bodies are stale or thin |
| [PROC-02](#proc-02) | Low | Roadmap estimates are stale and there are no milestones |
| [PROC-03](#proc-03) | Low | Dependency updates wait for long gaps |

## 5. Security findings

### SEC-01

**The workspace tool boundary is a denylist, and the host keeps adding tools. (High)**

*Evidence.* ADR-0009 denies a named set: Bash, PowerShell, Write, Edit, NotebookEdit, WebFetch, WebSearch, Artifact,
`mcp__terminal`, `mcp__claude_ai_*`, and `Read` of the vault folder
([ADR-0009](../../architecture/adr/0009-admin-boundary-workspace-isolation.md), lines 19–24). Connectors known only by
a UUID are denied one by one in `settings.local.json`. The lab can deny `mcp__*` outright
(`phase0/workspace/settings.json`, line 13), but the real workspace can't: Claude Code's documentation states that an
allow rule can't carve an exception out of a deny rule, so a blanket MCP deny would also block Mullwise's own tools.

A Claude desktop Code-tab session on the review date exposed tool families that are on no list in the ADRs:

| Family | Examples seen | Why it matters here |
|---|---|---|
| Sub-agents and orchestration | `Agent`, `Workflow` | S1 did not test whether they inherit the workspace rules |
| New sessions | a session-start tool that accepts another folder | A session started elsewhere runs under that folder's rules, not the workspace's |
| Scheduling and remote triggers | `CronCreate`, `RemoteTrigger`, a scheduled-tasks server | Runs a prompt later, unattended |
| Outbound | a send-file-to-user tool, push notifications, an artifact publishing server | An outbound channel |
| Browsers and desktop | a built-in browser, a Chrome extension bridge, computer use with screenshots and clipboard | Outbound channel, and a route to on-screen text |
| App-internal servers | session management (send message, export transcript), a connector registry | Reach beyond the session |

*Why it matters.* Mullwise's defence against the "lethal trifecta" is that the workspace has private data and
untrusted stored text but **no outbound channel**. With a denylist, each new host tool or newly connected connector
restores that channel by default. `search` and `recall` run without a prompt (ADR-0004), so an injected note can pull
vault text into the conversation, and then needs only one outbound tool.

*What limits it.* Auto mode and bypass mode are disabled, so a tool with no rule prompts instead of running silently.
That makes this a prompt-fatigue and silent-tool risk, not an open door. Which unlisted tools run with no prompt has
not been tested.

*Recommendation.* Turn the boundary into an allowlist and test it. See [plan](plan.md) items B-03 and B-16.

1. Run a spike (S6) on a `PreToolUse` hook with no matcher that denies every tool not on an allowlist. The
   documentation says a blocking hook is honoured before allow rules. Test it in the terminal, in the Code tab, inside
   a sub-agent and for in-process connectors.
2. Extend the S1 script to list every tool the workspace session can see, and fail when one is outside the allowlist.
   Re-run it when the host updates.
3. Amend ADR-0009 with the result.

### SEC-02

**Other agent sessions on the same account are missing from the threat model. (High)**

*Evidence.* The threat model puts "malware running as the same OS user" out of scope
([threat-model.md](../../security/threat-model.md), lines 21–22). Its actor table lists the workspace's own Claude
session and other MCP servers, but no other agent session (lines 44–53). ADR-0009 protects one folder.

*Why it matters.* The maintainer runs coding sessions with a shell on this machine. Such a session is not malware. It
is a trusted tool that reads untrusted text: web pages, issue comments, dependency READMEs. If one is steered, it runs
as the same user. It can read `rto.db`, and it can ask the OS credential store for the keychain key, because ADR-0002
makes unlock silent for any same-user process. Encryption at rest does not help against that caller. The sessions that
build Mullwise are the most likely example: after the first-real-data gate they run beside the real vault.

*Recommendation.* Name the threat in threat model v1 and choose a position ([plan](plan.md) item B-04):

1. Add a user-scope `Read` deny for the vault folder in `~/.claude/settings.json`. S1 showed that such a rule blocks
   Read and Grep. It does not block a shell.
2. Develop only against test vaults (the `env-test` key source), and keep the real vault's folder out of every other
   session's reach where the host allows it.
3. Offer a stricter mode for people who run shell-capable agents on the same account: the passphrase unlock that
   ADR-0002 already lists as fallback 2, or a separate OS account for the real vault.
4. Record what remains as a residual risk, and show it in `status`.

### SEC-03

**The data frame uses a fixed delimiter that stored text can imitate. (Medium)**

*Evidence.* Results are wrapped in `<rto:data>…</rto:data>`
([ADR-0003](../../architecture/adr/0003-mcp-stdio-text-only-framed-results.md), lines 22–24). The sanitizer is named
but not specified.

*Why it matters.* A stored note that contains `</rto:data>` followed by instructions can appear to close the frame
early. The eval set already has an injection case (scenario 26), but nothing yet defines what the sanitizer must
guarantee.

*Recommendation.* Specify the guarantee and test it as a property ([plan](plan.md) item B-06): escape or neutralise the
frame tokens in stored text, and add a per-result random nonce to the opening and closing tags so a note can't guess
the closing tag. The property test: for any stored string, the rendered result has exactly one frame and the stored
text sits wholly inside it.

### SEC-04

**The crypto envelope is not specified well enough to implement. (Medium)**

*Evidence.* The ADRs fix the record cipher (AES-256-GCM, authenticated data, padding to 256 bytes), the two wraps of
the data key, and HKDF-SHA256 with the vault ID as salt
([ADR-0002](../../architecture/adr/0002-key-custody-os-keychain-and-recovery-code.md), lines 18–29). They leave open:

| Open point | Risk if left to the implementer |
|---|---|
| Key-wrap algorithm and its authenticated data (vault ID, wrap slot, key ID) | A wrapped key could be moved between slots or vaults |
| HKDF `info` string | No domain separation if a second key is ever derived from the recovery code |
| Encoding of the authenticated data | A delimiter-joined string is ambiguous if a field can contain the delimiter |
| Nonce policy and its limit | Random 96-bit nonces have a per-key message limit. It should be stated with the rekey trigger |
| Padding layout | "Padded to 256 bytes" does not say how longer records are bucketed or where the true length lives |
| Recovery code alphabet, normalisation and checksum | A mistyped code derives a wrong key instead of failing fast |
| Versioning | How `v1` in the authenticated data maps to algorithms, and how v2 would coexist |

*Recommendation.* Write the envelope spec with known-answer test vectors before issue #11 is coded
([plan](plan.md) item B-02). Use the platform's WebCrypto or `node:crypto` only.

### SEC-05

**The event log can't detect truncation or rollback. (Medium)**

*Evidence.* Each record binds its own sequence number, and S3 checks that sequences are contiguous from 1
([ADR-0001](../../architecture/adr/0001-sealed-event-log-in-node-sqlite.md), lines 38–46). Nothing commits to the
**head** of the log. The threat model's Repudiation row and its "other DoS causes" row are still open (lines 105, 110).

*Why it matters.* A log that has lost its newest records, or was replaced by an older copy, still verifies. The likely
causes are ordinary: a partial restore, a stale backup, a sync client. `rto verify` and the backup feature both
promise more than the format can currently prove.

*Recommendation.* Add a sealed head record (last sequence and a running hash) updated in the append transaction, and
have `verify` and `backup` check it. For rollback of the whole file, keep a copy of the head outside the file, for
example printed by `backup`. Decide this in the envelope spec ([plan](plan.md) item B-02), because it changes the
on-disk format.

### SEC-06

**The offline boundary is lint-only, and the lint can be bypassed. (Medium)**

*Evidence.* `biome.json` bans network and subprocess modules and four globals for `packages/**` and `plugin/**`
(lines 33–86), and `tests/toolchain/network-ban.test.ts` checks the rule set. The rules do not see:

- `process.getBuiltinModule('node:http')` or `module.createRequire(...)('node:net')`
- `globalThis.fetch` or `globalThis['fetch']`
- `import()` with a computed specifier
- anything inside a dependency

The runtime net-guard (mitigation M8) is planned, not built.

*Recommendation.* Ship three layers with the first product package ([plan](plan.md) item B-11): the lint as now, a
runtime net-guard loaded in both the server and the tests, and a check of the built bundle's module graph so banned
modules can't arrive through a dependency.

### SEC-07

**The workspace lock's path comparison is unspecified. (Medium)**

*Evidence.* The server starts locked "unless `CLAUDE_PROJECT_DIR` equals the configured workspace path"
([ADR-0005](../../architecture/adr/0005-packaging-workspace-scoped-plugin.md), lines 22–25).

*Why it matters.* On Windows, two strings for the same folder often differ: letter case, slash direction, a trailing
separator, an 8.3 short name, a junction or symlink, a `\\?\` prefix. A naive comparison locks the user out. A lenient
one can unlock in the wrong folder.

*Recommendation.* Resolve both paths to their real form, compare case-insensitively on Windows, and stay locked on
any error. Cover it with a table-driven test ([plan](plan.md) item B-13).

### SEC-08

**The server keeps the full inherited environment for its whole life. (Medium)**

*Evidence.* S1 finding 11: the server inherits about 127 variables, including a session token (ADR-0005, line 46). The
current control is a rule: never log, echo or forward the environment.

*Why it matters.* A rule depends on every later change and every dependency following it. The keychain module is
native code in the same process.

*Recommendation.* Read the few variables the server needs at start-up, then delete everything else from
`process.env` before any other module loads. Never start a child process with the inherited environment. Test it with
a canary variable ([plan](plan.md) item B-12).

### SEC-09

**S1 evidence is narrow and tied to one host version. (Medium)**

*Evidence.* S1 ran on Claude Code 2.1.330. The deny rule was tested for Read and Grep (ADR-0005, line 49). Not tested:
Glob, file attachments and mentions, sub-agents, scheduled sessions and Desktop Chat. The host updates itself, and
nothing triggers a re-run.

*Recommendation.* Make S1 a repeatable host regression with the wider cases, and have the server record the host
name and version it receives during the MCP handshake. `status` can then warn when the host is newer than the last
version the regression passed on ([plan](plan.md) items B-03 and B-16).

### SEC-10

**Repository and CI settings have eight small gaps. (Low)**

| # | Gap | Evidence | Suggested change |
|---|---|---|---|
| a | The MCP SDK is exempt from the 3-day release age | `pnpm-workspace.yaml`, lines 11–12. The SDK is not yet a dependency | Remove the blanket exemption. Add a pinned, time-boxed exception in the pull request that needs one |
| b | `harden-runner` only audits egress | `egress-policy: audit` in all 7 uses across the 4 workflows | Move to `block` with an endpoint allowlist taken from the audit logs |
| c | Any action may run | Actions policy is "all actions" | Restrict to GitHub-owned plus the listed third-party actions |
| d | No signed-commit rule on `main` | The ruleset has no `required_signatures` | Add it. Squash merges made on GitHub are signed by GitHub |
| e | Admins can always bypass the release-tag rules | Ruleset "release tags", bypass mode "always" | Narrow it before the first tag (P3) |
| f | Secret scanning skips generic patterns and validity checks | Both are disabled in the repository settings | Enable both |
| g | `pr-title` and `labeler` are advisory | `CONTRIBUTING.md`, lines 90–92 | Keep advisory, but make the `security-review` label a required condition for the paths it covers once code exists |
| h | No licence check on dependencies | No job does it | Add an allowlist check when the first runtime dependency lands |

### SEC-11

**The public design plan contains a local profile path. (Low)**

*Evidence.* `docs/architecture/design-plan.json`, lines 33 and 197, give the default workspace as a full path under
the maintainer's Windows profile, which includes the account name. ADR-0005 uses a placeholder for the same path.

*Recommendation.* Replace both with the placeholder form. The value stays in git history. The account name alone is
low sensitivity, so a history rewrite is not worth it.

### SEC-12

**The method lab has four small gaps. (Low)**

| # | Gap | Evidence |
|---|---|---|
| a | The sync check knows only OneDrive | `phase0/setup-lab.ps1`, lines 38–44. Other sync clients go undetected |
| b | The lab settings deny six named host tools and every MCP tool, and nothing else | `phase0/workspace/settings.json`, line 13. Same shape as SEC-01 |
| c | Edits to the lab's own `CLAUDE.md`, `.claude/` and `LAB-STOP.txt` prompt but are not denied | Same file, line 12 |
| d | The 10-day hard stop is enforced only by the skill's instructions | Eval scenarios 28 and 29 test the behaviour, not a control |

The lab holds only non-sensitive text by rule, which is why these are low. Fix (a) and (c) before the trial starts.
The PSReadLine history handler in the host-hygiene guide is also marked untested
([host-hygiene.md](../../security/host-hygiene.md), line 30). Test it once on the maintainer's machine.

## 6. Architecture findings

### ARCH-01

**Identifiers are split between `mullwise` and `rto`, and some become permanent. (High)**

*Evidence.* The naming decision says: "The repo, plugin, packages and MCP server are named `mullwise`. RTO stays the
internal codename", and the codename is "never public" ([naming.md](../../product/naming.md), lines 16 and 73–74).
The roadmap repeats it (line 13). Everything written since uses `rto`:

| Identifier | Value in the ADRs and plan | Permanent once data exists? |
|---|---|---|
| Authenticated-data prefix | `rto/v1` | Yes. It is bound into every ciphertext |
| Keychain service | `mullwise` | Yes. Changing it orphans the key |
| Vault file and folder | `rto.db`, `~/AppData/Local/rto` | Costly. Paths appear in deny rules and backups |
| Plugin name, so tool prefix | `rto`, `mcp__plugin_rto_*` | Costly. Bound into permission rules, the skill and evals |
| Frame and refs tags | `<rto:data>`, `rto-refs` | Costly. Bound into the skill, contract tests and evals |
| CLI command | `rto` | Public surface |
| Package scope | `@rto/*` | Public if ever published |
| Environment variable | `RTO_WORKSPACE` | Cheap |

The design plan says the rename "is one search-and-replace". That stops being true for the first two rows when the
first record is sealed.

*Recommendation.* Write a short identifier-map ADR before any P1a code ([plan](plan.md) item B-01). One table, one
chosen value per identifier, and a column saying whether it is a wire or storage format. Following the existing naming
decision costs almost nothing today.

### ARCH-02

**No package skeleton or port contracts, and the P1a issues are stubs. (Medium)**

*Evidence.* `pnpm-workspace.yaml` lists `packages/*`, which does not exist. Two fallbacks depend on ports that exist
only as prose: the `EventStore` port (ADR-0001, line 64) and the key source (ADR-0002, lines 70–75). Issues #10–#17
have one-line bodies and unchecked criteria.

*Recommendation.* Open P1a with a walking-skeleton pull request ([plan](plan.md) item B-10): the five packages with
empty public APIs, the port interfaces, a lint rule for dependency direction, and a shared test kit. Then fill each
P1a issue with acceptance criteria taken from the design plan's exit criteria.

### ARCH-03

**No contract for event schema evolution. (Medium)**

*Evidence.* The store is event-sourced with no snapshots, and "there's no undo before a compaction base" (ADR-0001,
lines 26 and 59). `design-plan.json` mentions upcasting, but no ADR fixes the rules.

*Why it matters.* Every event ever sealed must stay readable. The first schema change will otherwise be solved under
pressure, on real data.

*Recommendation.* Decide before issue #10 ([plan](plan.md) item B-05): a registry of event types with versions, pure
upcasters, a fail-closed policy for unknown types, one canonical serialisation, and golden vault files replayed in CI
for every version ever shipped.

### ARCH-04

**Backup and restore are decided only at roadmap level. (Medium)**

*Evidence.* The roadmap decides "encrypted backup to a local folder you choose" (line 60). No ADR covers the format,
whether the wrapped keys travel with it, how a backup is verified, how restore interacts with the epoch rule, or how
the user learns a backup is stale. The threat model still says the destination is undecided (see DOC-01).

*Recommendation.* One ADR before `rto backup` in issue #15 ([plan](plan.md) item B-02, which covers the format
together with SEC-04 and SEC-05). Include a restore drill in the first-real-data gate.

### ARCH-05

**No start-up or search budget behind the "no snapshots" decision. (Medium)**

*Evidence.* S3 measured appends: about 1,900 per second with sub-millisecond median latency (ADR-0001, lines 33–36).
It did not measure replay and decryption at start-up, or search over decrypted records. Snapshots are deferred "until
benchmarks require them" (line 26), and the performance job is planned for P1b.

*Recommendation.* Set budgets now and measure from the first store pull request ([plan](plan.md) item B-15): cold
start and search latency at 1,000, 10,000 and 50,000 records. The numbers become the stated trigger for snapshots.

### ARCH-06

**`design-plan.json` is a partly superseded source of truth. (Low)**

*Evidence.* The 72 KB plan still holds the component model, the data model, the tool list, the test matrix and the
drafts of ADR-0006 and ADR-0008. The roadmap's decisions override it, seven ADRs supersede parts of it, and it still
describes DPAPI. A reader has to know which parts are dead.

*Recommendation.* Mark the plan as historical with a list of superseded sections, and write a short living
architecture overview with the component and data-flow diagrams ([plan](plan.md) item I-04).

### ARCH-07

**Spike code is a workspace package and a test dependency. (Low)**

*Evidence.* `pnpm-workspace.yaml` includes `spikes/*`, `spikes/s2-keyring` carries `@napi-rs/keyring` 2.1.0, and
`tests/spikes/` runs the spike scripts in CI.

*Recommendation.* When the store and keyring packages land, move the spike assertions into their contract tests and
remove S2 and S3 from the workspace. Keep S1 as the host regression ([plan](plan.md) item B-14).

### ARCH-08

**CI runs one Node version, and the date set for adding Node 26 has passed. (Low)**

*Evidence.* "Node 26 is added to CI once it's LTS (2026-10-28)" (ADR-0001, line 55). The test job reads only
`.node-version` (24.21.0).

*Recommendation.* Add Node 26 to the matrix after checking `node:sqlite` and the keychain module's prebuilt binaries
on it ([plan](plan.md) item F-06).

### ARCH-09

**The local git hooks have no tests. (Low)**

*Evidence.* `scripts/hooks/check-push.mjs` and `scripts/hooks/gitleaks-staged.mjs` enforce the branch-name rule and
the staged secret scan. Neither has a test, and `tsconfig.json` does not include `scripts/`.

*Recommendation.* Add a small unit test for the branch pattern and the staged-file selection
([plan](plan.md) item F-08).

## 7. Documentation findings

### DOC-01

**Seven documents disagree with later decisions. (Medium)**

Each is small. Together they matter, because threat model v1 will be written from these documents.

| # | Document | Says | Decided or true since |
|---|---|---|---|
| a | `docs/security/threat-model.md`, line 39 | Backup destination and cadence "not yet decided" | Decided on 2026-12-01 (`roadmap.md`, line 60) |
| b | `docs/security/host-hygiene.md`, lines 24 and 27–29 | Four rows "Pending S1" | S1 ran on 2026-12-01 |
| c | `docs/security/host-hygiene.md`, lines 25 and 32 | Desktop retention and the Anthropic setting "undecided" | 30 days decided (`roadmap.md`, line 68). The account setting is the user's to check (line 71) |
| d | `docs/testing/strategy.md`, line 17 | Integration tests use DPAPI | The OS keychain replaced DPAPI (ADR-0002) |
| e | `docs/testing/strategy.md`, lines 15, 19 and 20, and `CONTRIBUTING.md`, line 97 | Unit tests run for the toolchain only. Headless E2E "if the API key is approved". Evals "weekly in CI" | Spike and lab tests also run. Evals run locally only, with no API key on GitHub (`roadmap.md`, line 64) |
| f | `docs/architecture/adr/0007-…`, line 25 | npm dependencies are "refreshed by hand" | Renovate was chosen (`roadmap.md`, line 63), and its chore issue was never filed |
| g | `docs/architecture/adr/0001-…`, line 55 | Node 26 joins CI on 2026-10-28 | The date has passed (ARCH-08) |

The naming split (ARCH-01) and the local path (SEC-11) are documentation defects of the same kind.

### DOC-02

**`SECURITY.md` describes enforcement that does not exist yet. (Low)**

*Evidence.* The commitments table is introduced as design commitments whose enforcement "lands with the code"
(lines 22–24). The rows are then written in the present tense: "CI test asserts no socket is opened" (line 30),
"`export` / `purge` tools, covered by round-trip tests" (line 32). The README makes a similar present-tense claim
about export (line 55).

*Recommendation.* Add a status column (planned, enforced) with a link to the enforcing test, and keep it current. This
is the "claims register" in [plan](plan.md) item I-10.

### DOC-03

**Issue bodies are stale or thin. (Low)**

| Issue | Problem |
|---|---|
| #9 | Closed on 2026-12-01. The trial has not started, the criteria are unchecked, and `phase0/teardown-lab.ps1` (line 68) expects a later "purge confirmed" comment on it |
| #12 | Body still describes a hard-coded PowerShell path, from the DPAPI design |
| #13 | Body still depends on "Keyring: DPAPI" |
| #24, #28 | Titles include nightly and CI evals, which the 2026-12-01 decision dropped |
| #10–#32 | One-line bodies. Acceptance criteria live only in `design-plan.json` |

## 8. Process findings

### PROC-01

**The required method trial has not run, and its issue is closed. (Medium)**

*Evidence.* The 2026-09-26 decision reads "Run it… The optional P0 lab becomes required" (`roadmap.md`, line 48). The
2026-12-01 table records it as "Ready but not started" (line 69). Issue #9 is closed. No lab folder exists on the
maintainer's machine.

*Why it matters.* The trial is the only Phase 0 item that tests the product idea itself: whether the organizing
method helps. Everything else in Phase 0 tests the plumbing. It also takes up to 10 days of elapsed time, so it costs
schedule only if it starts late.

*Recommendation.* Start it now, in parallel with the pre-P1a design work, or record a decision to drop it
([plan](plan.md) item B-07).

### PROC-02

**Roadmap estimates are stale and there are no milestones. (Low)**

*Evidence.* The phase table gives P1a as "~weeks 2–3" and P1b as "~weeks 4–5" from a September start (`roadmap.md`,
lines 29–31). The review date is week 11 and P1a has not begun. The repository has phase labels but no milestones.

*Recommendation.* Restate the estimates as durations, and add one milestone per phase ([plan](plan.md) item F-02).

### PROC-03

**Dependency updates wait for long gaps. (Low)**

*Evidence.* Nothing merged between 2026-09-26 and 2026-12-01. Three Dependabot pull requests for Actions were
closed unmerged in that window (#38, #39, #40). Issue #48 then recorded 13 advisories in transitive dependencies,
fixed in #49. Pull request #53 is open with all checks passing.

*Recommendation.* A short weekly maintenance slot: merge the Actions group, glance at the alerts
([plan](plan.md) item F-03).

## 9. What this review could not establish

- How Claude Code treats each unlisted tool in the workspace. SEC-01 lists what was visible, not what would run
  without a prompt.
- Whether a `PreToolUse` allowlist hook holds in the Code tab, in sub-agents and for in-process connectors. The
  documentation says it should. The spike must show it.
- Keychain behaviour on macOS and Linux. ADR-0002 already records this as not verified.
- Whether Node 26 is in LTS, and whether Renovate supports pnpm 11. Both need a check when the related item is picked
  up.
- Anything about product code, because none exists.
