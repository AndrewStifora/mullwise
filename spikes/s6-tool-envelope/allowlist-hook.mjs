// Spike S6 (issue #65): a PreToolUse hook that denies every tool call whose name is not
// on an allowlist. Registered with no matcher, so it sees every tool.
//
// Decisions:
//   - on the list  -> exit 0 with no output, so the normal permission flow still applies
//                     (ask-tier prompts and requiresUserInteraction keep working)
//   - not on it    -> exit 0 with permissionDecision "deny"
//   - any error    -> exit 2, which blocks the call (fail closed)
//
// It reads only the tool name. Tool input is never read into the log.
// MW_S6_* variables are spike controls. A product hook has a fixed list and none of them.
import { appendFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

// Fault injection for the fail-open measurement: simulate a hook that crashes.
if (process.env.MW_S6_FAULT === 'exit1') process.exit(1);

function log(entry) {
  const dir = process.env.MW_S6_RECORD_DIR;
  if (!dir) return;
  try {
    appendFileSync(join(dir, 'hook-log.jsonl'), `${JSON.stringify(entry)}\n`);
  } catch {
    // The log is evidence for the spike, not part of the decision.
  }
}

try {
  const listFile = new URL('./allowlist.json', import.meta.url);
  const allowed = new Set(JSON.parse(readFileSync(listFile, 'utf8')).tools);
  for (const extra of (process.env.MW_S6_ALLOW_EXTRA ?? '').split(',')) {
    if (extra.trim()) allowed.add(extra.trim());
  }

  const input = JSON.parse(readFileSync(0, 'utf8'));
  const tool = input?.tool_name;
  if (typeof tool !== 'string' || tool === '') throw new Error('hook input has no tool_name');

  const entry = { tool, inSubagent: Boolean(input.agent_id), agentType: input.agent_type ?? null };
  if (allowed.has(tool)) {
    log({ ...entry, decision: 'pass' });
    process.exit(0);
  }
  log({ ...entry, decision: 'deny' });
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision: 'deny',
        permissionDecisionReason: `${tool} is not on the workspace allowlist.`,
      },
    }),
  );
  process.exit(0);
} catch (error) {
  process.stderr.write(`allowlist hook failed closed: ${error.message}\n`);
  process.exit(2);
}
