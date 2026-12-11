# Forward plan

- **Date:** 2026-12-11
- **Source:** the [review](review.md) of `main` @ `8acfedd`. Finding IDs (SEC-, ARCH-, DOC-, PROC-) point there.
- **Companion:** the [work inventory](work-inventory.md) lists what is already done.

This plan sorts all future work into three categories and puts it in order:

| Category | Prefix | Meaning | Items |
|---|---|---|---|
| Fixes | F- | Repairs to what already exists | 9 |
| Builds | B- | New design or code that improves the architecture | 17 |
| Ideas | I- | Optional work that would help the project | 12 |

Section 6 then sorts the 23 issues that were already open, so every piece of future work has one place.

Sizes are rough: **S** is half a day or less, **M** is one or two days, **L** is three days or more.

## 1. Order of work

| Wave | When | What | Why this order |
|---|---|---|---|
| 0 | This week | F-01 to F-05, F-07, F-09, and start B-07 | No product code. Clears the contradictions before they are copied into threat model v1. The trial needs 10 days of elapsed time, so it starts first |
| 1 | Before any P1a code | B-01 to B-06 | Each one fixes something that becomes permanent or expensive once code or data exists |
| 2 | P1a | B-10 to B-18, F-06, F-08 | Folded into issues #10–#16, in the order below |
| 3 | P1a exit | B-19 | The first-real-data gate, issue #17 |
| Later | P1b onward | Ideas, by phase | Optional |

By the sizes below, waves 0 and 1 together are about 13 working days. Most of it is document and settings work, and
it runs while the method trial takes its 10 days.

Suggested order inside P1a: B-10 (skeleton), then #11 with B-02, #13 with B-14 and B-15, #12, #10 with B-05 and B-06,
#14 with B-11, B-12, B-13 and B-16, #15 with B-17 and B-18, #16 with the S6 result, then #17.

## 2. Decisions needed from the maintainer

These five block other items. Each has a recommendation.

| # | Decision | Recommendation | Blocks |
|---|---|---|---|
| 1 | Which identifiers are `mullwise` and which stay `rto` | Follow the existing naming decision for everything public or stored: plugin, CLI command, package scope, keychain service, vault folder, authenticated-data prefix. Keep "RTO" as prose only | B-01, then all P1a code |
| 2 | What to do about other agent sessions on the same account | Add the user-scope deny rule, develop only against test vaults, document a strict mode, and record the rest as residual risk | B-04, B-19 |
| 3 | Run the method trial now, or drop the requirement | Run it now. It tests the product idea, and it costs no schedule if it starts today | B-07 |
| 4 | Renovate for npm updates, as decided on 2026-12-01, or stay manual | Keep the decision. File the chore, and check pnpm 11 support first | F-05 |
| 5 | Approve the GitHub settings changes in F-04 | Approve all four. None changes how a pull request is merged | F-04 |

## 3. Fixes

| ID | Work | Done when | Finding | Wave | Size |
|---|---|---|---|---|---|
| F-01 | Correct the seven contradictions in the documents, and replace the local profile path in `design-plan.json` with a placeholder | Every row of DOC-01 matches the roadmap decisions. A search for the profile path finds nothing | DOC-01, SEC-11 | 0 | S |
| F-02 | Issue and roadmap hygiene: correct #12 and #13, retitle #24 and #28, add acceptance criteria to #10–#17 from the design plan, add one milestone per phase, restate roadmap estimates as durations | No open issue mentions DPAPI or CI evals. Each P1a issue has checkable criteria | DOC-03, PROC-02 | 0 | M |
| F-03 | Merge pull request #53. Adopt a weekly 15-minute maintenance slot for the Actions group and the alerts | #53 is closed. No Dependabot pull request is older than two weeks | PROC-03 | 0 | S |
| F-04 | GitHub settings: allow only selected actions, add the signed-commits rule to `main`, enable generic secret patterns and validity checks, and note the tag-bypass change for P3 | Settings match. A test pull request still merges | SEC-10 c, d, e, f | 0 | S |
| F-05 | Renovate: file the chore issue, confirm pnpm 11 support, then amend ADR-0007. If support is missing, record that and stay manual | The issue exists and ADR-0007 matches what is actually done | DOC-01 f | 0 | S |
| F-06 | Add Node 26 to the CI test matrix after checking `node:sqlite` and the keychain module's prebuilt binaries on it | `test` runs on both Node versions on both operating systems | ARCH-08 | 2 | S |
| F-07 | Remove the blanket release-age exemption for the MCP SDK. Move `harden-runner` from `audit` to `block` with an endpoint allowlist | `pnpm-workspace.yaml` has no blanket exclude. All four workflows block unknown egress and stay green | SEC-10 a, b | 0 | M |
| F-08 | Unit tests for `scripts/hooks/check-push.mjs` and `gitleaks-staged.mjs` | The branch pattern and the staged-file selection have tests | ARCH-09 | 2 | S |
| F-09 | Lab fixes before the trial: detect sync folders beyond OneDrive, deny edits to the lab's own settings, instructions and stop file, and test the PSReadLine handler once | `setup-lab.ps1` refuses a folder under any known sync client. The handler row in the host-hygiene guide says "tested" | SEC-12 | 0 | S |

## 4. Builds that improve the architecture

### 4.1 Design work before P1a code

| ID | Work | Done when | Finding | Size |
|---|---|---|---|---|
| B-01 | **Identifier map (new ADR-0010).** One table: every identifier, its chosen value, and whether it is public, a wire format or a storage format | The ADR is accepted, and the roadmap, ADRs and issues use the chosen names | ARCH-01 | S |
| B-02 | **Envelope, log integrity and backup (new ADR-0011 and ADR-0012).** Key-wrap algorithm and its authenticated data, HKDF `info`, encoding of authenticated data, nonce policy with the rekey trigger, padding layout, recovery-code alphabet and checksum, versioning, a sealed head record, and the backup format with its restore rules | Both ADRs are accepted, with known-answer test vectors checked into the repository | SEC-04, SEC-05, ARCH-04 | L |
| B-03 | **Spike S6: default-deny tool envelope.** A `PreToolUse` hook that denies every tool not on an allowlist, tested in the terminal, the Code tab, a sub-agent, a scheduled session and for in-process connectors. Extend the S1 script to list the session's tools and to cover Glob, attachments and sub-agents | ADR-0009 is amended with the measured result. The S1 script fails when a tool outside the allowlist is visible | SEC-01, SEC-09 | M |
| B-04 | **Cross-session agents in the threat model.** Add the threat, the chosen mitigations and the residual risk. Add the user-scope deny rule to the first-run runbook | The threat-model skeleton has the row and decision 2 is recorded | SEC-02 | S |
| B-05 | **Event schema evolution (new ADR-0013).** Versioned event types, pure upcasters, fail-closed on unknown types, one canonical serialisation, golden vaults replayed in CI | The ADR is accepted before issue #10 starts | ARCH-03 | M |
| B-06 | **Frame specification.** Escaping rules for stored text, a per-result random nonce on the frame tags, and the property the sanitizer must hold. Amend ADR-0003 | ADR-0003 states the guarantee in a testable form | SEC-03 | S |
| B-07 | **Run the method trial.** Apply F-09, run the set-up script, use the lab for up to 10 days, then write up what worked and feed it into skill v0 (#16) and skill v1 (#22) | A dated result is recorded, and the lab is torn down and confirmed purged | PROC-01 | M, over 10 days |

### 4.2 Builds during P1a

| ID | Work | Done when | Finding | Folds into | Size |
|---|---|---|---|---|---|
| B-10 | **Walking skeleton.** The five packages with empty public APIs, the `EventStore` and key-source port interfaces, a lint rule for dependency direction (core imports nothing, the server and CLI compose), and a shared test kit: canary scanner, net-guard, test key source, golden-vault builder | `pnpm run verify` passes with the empty packages, and a forbidden import between packages fails lint | ARCH-02 | New issue, first in P1a | M |
| B-11 | **Three-layer offline boundary.** The existing lint, a runtime net-guard loaded by the server and by the tests, and a check of the built bundle's module graph, dependencies included | A CI test opens a socket from product code and from a fake dependency, and both fail the build. The `SECURITY.md` row becomes true | SEC-06 | #14 | M |
| B-12 | **Environment scrub at start-up.** Copy the few variables the server needs, then delete the rest before any other module loads. No child process inherits the environment | A test sets a canary variable and proves no module can read it after start-up | SEC-08 | #14 | S |
| B-13 | **Workspace lock canonicalisation.** Resolve real paths, compare case-insensitively on Windows, stay locked on any error | A table-driven test covers case, slashes, trailing separators, short names, junctions and the `\\?\` prefix | SEC-07 | #14 | S |
| B-14 | **Contract suites for the ports, then retire S2 and S3.** Port the S3 scenarios into a suite any `EventStore` must pass, and the S2 steps into a suite any key source must pass | Both suites run in CI against the real implementations. `spikes/s2-keyring` and `spikes/s3-sqlite` are removed from the workspace | ARCH-07 | #12, #13 | M |
| B-15 | **Performance budgets.** State budgets for cold start and search at 1,000, 10,000 and 50,000 records. Add a small, non-blocking benchmark to CI | The budgets are in ADR-0001 as the snapshot trigger, and the benchmark reports on every pull request | ARCH-05 | #13 | S |
| B-16 | **Host verification record.** The server stores the host name and version from the MCP handshake. `status` warns when the host is newer than the last version the S1 regression passed on | The warning appears in a test with a faked newer host | SEC-09, SEC-01 | #14 | S |
| B-17 | **`rto doctor`.** One human-run command that checks the workspace settings against the template, the allowlist hook, auto and bypass modes, auto memory, the vault's location outside sync folders, the keychain entry, the backup age and the PSReadLine handler | The host-hygiene checklist can be completed by running one command | SEC-01, SEC-12 | #15 | M |
| B-18 | **First-run runbook and guided `init`.** Trust dialog, project-scope enable, `settings.local.json` for per-machine connector IDs, the user-scope deny rule, the recovery-code ceremony | A new machine can be set up from the runbook alone | ADR-0005 and ADR-0009 consequences | #15, #16 | M |
| B-19 | **First-real-data gate additions.** Threat model v1 with every open row filled, the S6 result applied, `rto doctor` green, a canary scan of host traces after a scripted session, a restore drill from a backup into a second folder, a recovery-code drill, and the S1 regression green on the current host | Each item is a checked box on issue #17 | SEC-01, SEC-02, SEC-05, ARCH-04 | #17 | M |

B-08 and B-09 are unused. The gap separates design work from P1a builds.

## 5. Other ideas

| ID | Idea | Value | Finding | Suggested phase | Size |
|---|---|---|---|---|---|
| I-01 | **Documents as tests.** Small tests that fail when a document and the code disagree: the Node version in the ADRs, the tool tier table against the registered tools, relative links | Stops the drift in DOC-01 from returning | DOC-01 | P1a | S |
| I-02 | **Poisoned-note corpus from P1a.** Start the red-team fixtures with eval scenario 26 and grow them with every sanitizer change | The sanitizer is tested against attacks from its first commit, not from P1b | SEC-03 | P1a | S |
| I-03 | **Disclosure ledger earlier.** Move it from P1.5 to P1b. Record which record IDs and how many bytes went to the model, never the text | It is the user's answer to "what has Claude seen?" | — | P1b | M |
| I-04 | **Living architecture overview.** A short document with component, data-flow and trust-boundary diagrams. Mark `design-plan.json` as historical, with a list of superseded sections | One current picture for people and for agent sessions | ARCH-06 | P1a | M |
| I-05 | **Recovery-code usability.** A checksum character, an alphabet without look-alike characters, a printable recovery sheet, and a yearly drill prompt in `status` | A mistyped code fails at once. The code is known to work before it is needed | SEC-04 | P1a, with B-02 | S |
| I-06 | **macOS leg for the keychain test.** Run the S2 steps on a macOS runner | ADR-0002 records macOS and Linux as not verified | — | P1a | S |
| I-07 | **OpenSSF Scorecard now.** It is planned in #28 for P1.5 and is cheap on a public repository | An outside measure of the settings in SEC-10 | SEC-10 | Wave 0 or P1a | S |
| I-08 | **Provenance check for the native keychain package.** Verify its attestation in CI on every update | It is the only native code in the product. The tooling needs checking first | — | P1a | S |
| I-09 | **CODEOWNERS for the security-sensitive paths.** | Ready for the day a second maintainer joins | SEC-10 g | P1b | S |
| I-10 | **Claims register.** Add a status column to the `SECURITY.md` commitments table: planned or enforced, with a link to the enforcing test | Makes each public claim checkable, and a gate item | DOC-02 | P1a | S |
| I-11 | **Workspace settings template under test.** Keep the real workspace's `settings.json` template in the repository, with a test like the one the lab already has | A change to the deny list or the hook can't slip through review | SEC-01 | P1a, with #16 | S |
| I-12 | **An instruction file for agent sessions that work on this repository.** Rules for coding sessions: test vaults only, never read the real vault folder, no network modules in product code, the branch naming rule, run `pnpm run verify` | The maintainer builds with agent sessions. This is where the SEC-02 rule reaches them | SEC-02 | Wave 0 | S |

## 6. The existing backlog, sorted

The 23 issues that were open at the review date, by area, with the new items each one should absorb.

| Issue | Phase | Area | Title | Absorbs |
|---|---|---|---|---|
| #10 | P1a | Core | Core domain with text-only renderers and rto-refs | B-01, B-05, B-06, I-02 |
| #11 | P1a | Crypto | Crypto envelope v1 and HKDF recovery derivation | B-02, I-05 |
| #12 | P1a | Keys | Keyring: OS keychain, recovery code, test env, locked mode | F-02, B-14, I-06, I-08 |
| #13 | P1a | Storage | `node:sqlite` event store with epoch and key ID checks | F-02, B-02, B-14, B-15 |
| #14 | P1a | Server | MCP server v0 | B-11, B-12, B-13, B-16 |
| #15 | P1a | CLI | CLI v0: init, add, status, backup, verify, recover | B-02, B-17, B-18 |
| #16 | P1a | Packaging | Workspace-scoped plugin, skill v0 and workspace template | B-03, B-07, B-18, I-11 |
| #17 | P1a | Gate | First-real-data gate | B-04, B-19, I-10 |
| #18 | P1b | Retrieval | Retrieval and organize | B-15 |
| #19 | P1b | Agency | Suggestions and `decide_suggestion` | — |
| #20 | P1b | Agency | `edit`, `undo`, `mark` extensions | — |
| #21 | P1b | Views | Views, digest, scheduled weekly digest | B-03 (scheduled sessions) |
| #22 | P1b | Skill | Skill v1 | B-07 |
| #23 | P1b | Portability | Export, import, import-phase0 | I-10 |
| #24 | P1b | Testing | Evals with red team, semgrep, nightly, spikes S4 and S5 | F-02, I-02 |
| #25 | P1.5 | Hosts | Desktop Chat spike and single-server path | B-03 |
| #26 | P1.5 | Crypto | Rekey and forget with epoch-safe compaction | B-02 (nonce limit) |
| #27 | P1.5 | Hosts | Remote Control runbook | — |
| #28 | P1.5 | Testing | Deep scheduled tests | F-02, I-07 |
| #29 | P2a | Connectors | Epic: connector integrations | B-03 (each connector is a new channel) |
| #30 | P2b | Crypto | Sealed-box primitive | — |
| #31 | P2b | Hosted | Epic: sealed-inbox connector | Full threat-model rewrite, as already planned |
| #32 | P3 | Release | Epic: release pipeline and more | F-04 (tag bypass) |

## 7. New issues to file

Nothing was filed during the review. These are ready to create.

| Title | Labels | Covers |
|---|---|---|
| Fix documentation drift found in the 2026-12-11 review | `type:docs`, `phase:0` | F-01 |
| Issue and roadmap hygiene after the 2026-12-11 review | `type:chore`, `phase:0` | F-02 |
| Tighten repository and CI settings | `type:security`, `security-review`, `phase:0` | F-04, F-07 |
| Evaluate Renovate with pnpm 11 | `type:chore`, `phase:0` | F-05 |
| Add Node 26 to the CI matrix | `type:chore`, `phase:1` | F-06 |
| Run the method trial | `type:feat`, `phase:0` | B-07, F-09 |
| ADR-0010: identifier map | `type:docs`, `security-review`, `phase:1` | B-01 |
| ADR-0011 and ADR-0012: envelope, log integrity, backup and restore | `type:security`, `security-review`, `phase:1` | B-02, I-05 |
| Spike S6: default-deny tool envelope and S1 host regression | `type:security`, `security-review`, `phase:1` | B-03, B-16 |
| Threat model: agent sessions outside the workspace | `type:security`, `security-review`, `phase:1` | B-04, I-12 |
| ADR-0013: event schema evolution | `type:docs`, `phase:1` | B-05 |
| Frame specification: nonce and escaping | `type:security`, `security-review`, `phase:1` | B-06, I-02 |
| [P1a] Walking skeleton: packages, ports, test kit | `type:feat`, `phase:1` | B-10 |
| [P1a] `rto doctor` and the first-run runbook | `type:feat`, `security-review`, `phase:1` | B-17, B-18 |

B-11 to B-15 and B-19 need no new issue. They become acceptance criteria on #12 to #17 as part of F-02.

## 8. All future work in one list

| ID | Category | Area | Wave or phase | Size |
|---|---|---|---|---|
| F-01 | Fix | Documents | 0 | S |
| F-02 | Fix | Process | 0 | M |
| F-03 | Fix | Supply chain | 0 | S |
| F-04 | Fix | Repository settings | 0 | S |
| F-05 | Fix | Supply chain | 0 | S |
| F-06 | Fix | CI | 2 | S |
| F-07 | Fix | Supply chain, CI | 0 | M |
| F-08 | Fix | Testing | 2 | S |
| F-09 | Fix | Method lab | 0 | S |
| B-01 | Build | Architecture | 1 | S |
| B-02 | Build | Security, storage | 1 | L |
| B-03 | Build | Security, host | 1 | M |
| B-04 | Build | Security | 1 | S |
| B-05 | Build | Architecture | 1 | M |
| B-06 | Build | Security | 1 | S |
| B-07 | Build | Product | 0, over 10 days | M |
| B-10 | Build | Architecture | 2 | M |
| B-11 | Build | Security | 2 | M |
| B-12 | Build | Security | 2 | S |
| B-13 | Build | Security | 2 | S |
| B-14 | Build | Architecture, testing | 2 | M |
| B-15 | Build | Architecture | 2 | S |
| B-16 | Build | Security, host | 2 | S |
| B-17 | Build | Security, usability | 2 | M |
| B-18 | Build | Usability | 2 | M |
| B-19 | Build | Security gate | 3 | M |
| I-01 | Idea | Documents, testing | P1a | S |
| I-02 | Idea | Security testing | P1a | S |
| I-03 | Idea | Privacy | P1b | M |
| I-04 | Idea | Documents | P1a | M |
| I-05 | Idea | Usability, crypto | P1a | S |
| I-06 | Idea | Testing | P1a | S |
| I-07 | Idea | Supply chain | 0 or P1a | S |
| I-08 | Idea | Supply chain | P1a | S |
| I-09 | Idea | Process | P1b | S |
| I-10 | Idea | Documents, security | P1a | S |
| I-11 | Idea | Security testing | P1a | S |
| I-12 | Idea | Process, security | 0 | S |
