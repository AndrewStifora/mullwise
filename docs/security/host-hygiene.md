# Host hygiene

The vault is encrypted. Copies of your thoughts can still sit on this PC in
plaintext, outside the vault. This PC has no disk encryption (Windows Home, no
Device Encryption; see the roadmap's Decisions table), so those copies are readable
by anyone with access to the disk or the account.

This page lists each place a copy can land, what Mullwise does about it, and
what you do. The in-app mitigations are short transcript retention in the
workspace, auto memory off, and a warning in `status`.

See the [threat model](threat-model.md) for the threats these steps mitigate. Accepted
ADRs are in [`../architecture/adr/`](../architecture/adr/README.md).

## Residuals

Spike S1 ran on 2026-12-01 ([ADR-0005](../architecture/adr/0005-packaging-workspace-scoped-plugin.md)). It verified
the Read deny on the vault folder and the plugin's workspace isolation. It did not test the rows below. No row is a
verified guarantee: the first-real-data gate re-checks them with a canary scan.

| What leaks | Where | In-app mitigation | User action | Status |
|---|---|---|---|---|
| Claude Code transcripts | `%USERPROFILE%\.claude\projects\<Mullwise workspace>\` | Short transcript retention set in the workspace settings; thoughts are sent as tool I/O, so they appear here | Delete old transcripts (see Cleaning up) | Not verified yet (first-real-data gate) |
| Desktop sessions, kept at any age | Claude Desktop's local session store (exact path to be confirmed) | Set `desktopSessionCleanupPeriodDays: 30` (roadmap, 2026-12-01) | Delete sessions in Desktop; do not rely on age-based cleanup alone | Decided: 30 days. A user setting, not verified yet |
| Scheduled-run sessions | Same stores as above | The scheduled digest is counts-only, so these sessions hold counts, not thought text | Delete them with the other sessions | Mitigated by design (P1b) |
| Auto memory | `%USERPROFILE%\.claude\projects\<Mullwise workspace>\memory\` | Workspace turns auto memory off | Check the folder is empty; the canary scan also covers it | Not verified yet (first-real-data gate) |
| Tool-results spill files | `%USERPROFILE%\.claude\projects\<Mullwise workspace>\` (tool-results) | Pagination keeps results small; the canary scan covers this folder | Delete the folder contents when done | Not verified yet (first-real-data gate) |
| Desktop Terminal panel (Claude can read it) | The panel's scrollback | The workspace denies Bash, PowerShell and `mcp__terminal`. `mwise` secrets use the alternate screen with echo off | Run all admin work in an external Windows Terminal, never in the Desktop panel | Not verified yet (first-real-data gate) |
| PSReadLine history | `(Get-PSReadLineOption).HistorySavePath` | None. `mwise` keeps secrets off the command line, but typed or pasted text can still be saved | Install the handler below, then scrub existing history | Documented here; untested on Windows |
| Remote Control transcripts | Transcripts of the session on this PC, plus whatever the remote client keeps | Runbook planned for P1.5 | Leave Remote Control off until the runbook exists | Open (P1.5) |
| Anthropic retention | Anthropic's servers. Tool input and output are visible to Anthropic | Only slices of the vault are sent | Check your training opt-out and retention under Settings → Privacy on claude.ai. It cannot be set from here | User setting |
| OneDrive sync | Any synced folder, including Documents and Desktop | The vault lives outside OneDrive and outside git | Do not put exports, backups or plaintext files in a synced folder | By design |

No longer applies: the draft's residual for the DEK passing through PowerShell
stdout is gone, because key custody moved to the OS keychain (ADR-0002, amended).

## PSReadLine history handler

### Why

The `mwise` CLI keeps secrets off the command line: it uses the alternate screen
and turns echo off. A mistyped recovery code or a pasted thought can still end
up in your shell if you type it at the prompt by mistake. PSReadLine then saves
that line to the file at `(Get-PSReadLineOption).HistorySavePath`.

### The snippet

> **Untested on Windows: verify before relying on it.** It uses only the
> documented `Set-PSReadLineOption -AddToHistoryHandler` contract: the handler
> receives the line and returns `$true` to save it, or `$false` to keep it out
> of the saved history.

```powershell
# Mullwise: keep sensitive lines out of the saved PSReadLine history.
$mullwiseWorkspace = Join-Path $env:USERPROFILE 'mullwise-workspace'   # change to your workspace path

Set-PSReadLineOption -AddToHistoryHandler {
    param([string]$line)
    if ($line -match '^\s*mwise(\s|$)') { return $false }
    if ($line.IndexOf($mullwiseWorkspace, [StringComparison]::OrdinalIgnoreCase) -ge 0) { return $false }
    return $true
}
```

The workspace path above is a placeholder. Set it to your real workspace.
The handler's script block reads `$mullwiseWorkspace` from the profile scope, so
keep both in the same profile file.

Limits:

- It only filters lines starting with `mwise` or containing the workspace path.
  A pasted thought that matches neither is still saved.
- A line kept out of the saved file stays in the current session's in-memory
  history until the session ends. Close the window after sensitive work.

### Install

1. Open PowerShell 7 and run `$PROFILE`. It prints the profile path.
2. If the file does not exist, create it: `New-Item -ItemType File -Force $PROFILE`.
3. Open it (`notepad $PROFILE`), paste the snippet and save.
4. Start a new PowerShell session.

### Check it works

Use harmless text only.

1. In a new session, run `echo mullwise-check-visible`, then `mwise --help`.
2. Run `Get-Content (Get-PSReadLineOption).HistorySavePath -Tail 5`.
3. The `echo` line should be there after the session saves it. The `mwise --help` line should not.

Lines are written as each command is accepted, so step 2 works in the same
session. If `mwise --help` appears, the handler is not loaded: run
`(Get-PSReadLineOption).AddToHistoryHandler` and check it is not empty.

### Find and scrub existing history

1. Find the file: `(Get-PSReadLineOption).HistorySavePath`.
2. Search it for what you want gone, for example
   `Select-String -Path (Get-PSReadLineOption).HistorySavePath -Pattern 'mwise'`.
3. Close every PowerShell window. Open sessions can write the file back.
4. Delete only the matching lines, or the whole file if you prefer:
   `Remove-Item (Get-PSReadLineOption).HistorySavePath`.

Deleting a file does not wipe it from the disk. With no disk encryption, the old
bytes may remain recoverable.

## Cleaning up

Run this after real use, and before you hand the PC to anyone.

- [ ] Delete old transcripts and tool-results under `%USERPROFILE%\.claude\projects\<Mullwise workspace>\`.
- [ ] Check the `memory` folder there is empty.
- [ ] Delete Desktop sessions, including scheduled-run sessions.
- [ ] Scrub the PSReadLine history (above).
- [ ] Check no export, backup or plaintext file sits in a OneDrive folder.
- [ ] Check Remote Control is off and no remote transcripts remain.
- [ ] Read the `status` warning and clear what it names.

## Other agent sessions on this account

Any Claude Code session in another folder runs as you. If it has a shell, it can reach
the vault file and the keychain key. The [threat model](threat-model.md#43-other-agent-sessions-on-the-same-account)
explains the threat and the position. These are the steps.

### 1. Deny the vault folder in every session

Add this to your user settings, `%USERPROFILE%\.claude\settings.json`. User settings
apply to every session on the account, and a deny rule wins over any allow rule.

```json
{
  "permissions": {
    "deny": [
      "Read(~/AppData/Local/mullwise/**)",
      "Edit(~/AppData/Local/mullwise/**)"
    ]
  }
}
```

If you set a custom vault folder, add the same two rules for that path. If you keep
backups on a drive that sessions can reach, add rules for the backup folder too.

What this does and does not do:

- It blocks the Read, Grep, Edit and Write tools on the folder, and shell commands the
  host recognises as file commands, such as `cat`.
- It is not a complete block. A script that opens the file itself still gets through.
- It does nothing for the keychain entry. No file rule can.
- The first-run runbook will add these rules for you and `mwise doctor` will check them
  (issue #70). Until then, add them by hand before the first-real-data gate.

### 2. Keep development away from the real vault

Sessions that work on the Mullwise repository use test vaults only. The repository's
`CLAUDE.md` tells them so. Do not point a development session at your real vault folder
to "try something quickly".

### 3. Strict mode, if you run shell-capable agents often

Pick one if the remaining risk is too high for you:

- **Passphrase unlock.** The key is not stored in the keychain, so no other process can
  fetch it silently. You type a passphrase when the vault unlocks. This is fallback 2
  in ADR-0002 and is not built yet.
- **A separate Windows account for the real vault.** The vault folder and the keychain
  entry belong to that account, so sessions in your everyday account cannot read
  either without administrator rights. It needs no code, and it costs an account
  switch each time you use Mullwise.

### What remains

Without strict mode, a steered session with a shell can still copy the vault and fetch
the key. `status` will say so in one line.
