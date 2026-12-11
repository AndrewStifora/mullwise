# ADR-0003: MCP over stdio with text-only framed results

- **Status:** Accepted. Frame and refs names changed on 2026-12-11 to follow [ADR-0010](0010-identifier-map.md).
- **Date:** 2026-12-01
- **Evidence:** Spike S1 (#7), findings 1–4 in [ADR-0005](0005-packaging-workspace-scoped-plugin.md). Drafted in `design-plan.json` (`adrs`, 0003).

## Context

- The Mullwise server talks to Claude Code over MCP. Claude Code 2.1.330 requests protocol **2025-11-25** (S1 #1), so
  features that exist only in 2026-07-28 can't be relied on yet.
- When a tool result carries both a text block and `structuredContent`, the model sees **only `structuredContent`**
  and the text is dropped (S1 #4). A text-only result reaches the model verbatim (S1 #3).
- Oversized results spill to tool-results files on disk. For Mullwise that is a plaintext copy of vault data outside the
  vault ([host hygiene](../../security/host-hygiene.md)).
- Stored thoughts are untrusted input. Text returned to the model is a prompt-injection surface (threat model `M1`).

## Decision

1. **Transport: stdio**, served with the SDK's default `serveStdio`, which negotiates either protocol era. Tools are
   registered through one transport-agnostic `registerTools`, so another transport can be added without touching tools.
2. **Every result is a single text block.** No `outputSchema` and no `structuredContent`.
3. **Framing.** The block is Markdown wrapped in `<mw:data>…</mw:data>`, which marks it as data rather than
   instructions, followed by one trailing `mw-refs` JSON object holding only ids, numbers, enums and tokens.
   User-authored text never appears in `mw-refs`.
4. **Size.** No `maxResultSizeChars`. Results are paged so a page stays under about 8k tokens, which keeps them below the
   spill threshold.
5. Tests for 2026-07-28 behaviour are added when a host actually negotiates that version.

## Consequences

- The same output on every host, roughly half the tokens of dual-channel results, and no spill files.
- Contract tests parse `mw-refs`. The Markdown part is for the model and the user, not for machines.
- The sanitizer, the possible-instructions flag and URLs rendered as code spans (`M1`) apply to the framed Markdown.

## Fallback

- If a host starts showing the text channel alongside `structuredContent`, keep text-only anyway: it is the one shape
  verified everywhere.
- If a future host drops plain text in favour of `structuredContent`, move the framed Markdown into a single string
  field of `structuredContent` and keep `mw-refs` beside it.
