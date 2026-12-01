# Mullwise

**Your random thought organizer.** Drop a thought; it connects the dots.

```
Budget: ask Sam about the Q3 timeline
ask Sam about the Q3 timeline            ← the subject is optional; Mullwise proposes one
```

Capture any thought as a one-line `subject: detail`. Mullwise, working inside
Claude:

- **connects** it to related thoughts through cross-references it adds automatically
  and always labels as AI-made
- **clarifies** your subjects by *proposing* better names, merges and splits, which
  wait for your OK
- **expands** a subject with the questions, options and branches you haven't thought of,
  always labelled as suggestions
- **recalls** any subject as a one-glance brief, an open-items checklist or an
  options / decision tree, plus a periodic digest

Subjects can be a **topic**, **person**, **talk**, **decision** or **project**. A
*talk* turns into a talk-time checklist, so you walk into a conversation with every
path and question you worked out, and afterwards you capture the outcome.

## Status

🧭 **Phase 0 (P0).** The toolchain and CI are in place, but there is no product code
yet. The research, product decisions and design are in `docs/`:

| Doc | What's in it |
|---|---|
| [Product vision](docs/product/vision.md) | Problem, core loop, subject kinds, kickoff decisions |
| [Name review](docs/product/naming.md) | Why *Mullwise*, and why not "RTO" |
| [Competitive landscape](docs/research/competitive-landscape.md) | ~40 products, what's defensible, pitfalls to avoid |
| [Verified platform & engineering facts](docs/research/platform-and-engineering-facts.md) | Fact-checked Claude, MCP, GitHub and tooling facts that the design relies on |
| [Roadmap](docs/architecture/roadmap.md) | Architecture summary, phases, and decisions that override the design plan |
| [Design plan](docs/architecture/design-plan.json) | The full design: plan, ADR drafts, backlog |
| [Threat model](docs/security/threat-model.md) | Assets, trust boundaries, threats and mitigations (skeleton) |
| [Security review checklist](docs/security/review-checklist.md) | What a `security-review` PR must check |
| [Host hygiene](docs/security/host-hygiene.md) | Traces outside the vault and how to purge them |
| [Testing strategy](docs/testing/strategy.md) | Test levels, tools and when each runs |

Accepted [architecture decision records](docs/architecture/adr/README.md) (0001, 0002,
0005) come from the P0 spikes. The remaining ADRs are still drafts inside the design plan.
The [Phase 0 method trial](phase0/README.md) runs the organizing method on a Markdown vault
before product code exists.

## Principles

- **Private by default.** Thoughts live in an encrypted local store. Nothing leaves
  your machine except what Claude reads to answer you, and we say exactly what that is.
- **You stay in charge.** AI links are labelled and removable. AI restructuring is a
  proposal, never a silent rewrite. Everything can be undone.
- **No lock-in.** Full Markdown/JSON export at any time.

## Development

Prerequisites:

- **Node 24.15 or later.** CI pins the version in `.node-version`. `node:sqlite` is a release candidate from 24.15.
- **pnpm.** The exact version comes from `packageManager` and pnpm switches to it automatically.

```sh
pnpm install     # also installs the git hooks
pnpm verify      # typecheck + lint + tests
```

The toolchain:
- **TypeScript 7** (strict), **Biome** (lint and format), **Vitest** + **fast-check**
  (unit and property tests)
- **lefthook** + **commitlint** (git hooks)

Supply-chain settings are in `pnpm-workspace.yaml`:
- new releases have to be 3 days old before they install
- install scripts run only for allow-listed packages
- trust-downgrade detection

Shipped code under `packages/` and `plugin/` may not import network or subprocess
APIs. Biome enforces this, and `tests/toolchain/network-ban.test.ts` proves the
rule fires.

## Contributing & security

- [CONTRIBUTING.md](CONTRIBUTING.md): every change starts from an issue, gets its own
  branch, and lands through a PR that must pass CI.
- [SECURITY.md](SECURITY.md): report vulnerabilities privately, never in an issue.

## License

[MIT](LICENSE) © 2026 Andrew Stifora.

The license covers this repository's code and original docs. It grants no rights
to the Mullwise name. Third-party product names and quoted excerpts in
`docs/research/` belong to their owners.

---

<sub>Internal codename: RTO (Random Thought Organizer).</sub>
