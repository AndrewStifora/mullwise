// Spike S6 (issue #65): the allowlist hook's own decisions, checked on every CI OS.
// The host half (does Claude Code honour the hook?) needs a signed-in `claude` and is
// run by hand with spikes/s6-tool-envelope/run.mjs.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';

const hook = fileURLToPath(
  new URL('../../spikes/s6-tool-envelope/allowlist-hook.mjs', import.meta.url),
);
const recordDir = mkdtempSync(join(tmpdir(), 'mw-spike-s6-test-'));
afterAll(() => rmSync(recordDir, { recursive: true, force: true }));

const LISTED = 'mcp__plugin_rto-spike_hello__hello';

function run(input: unknown, env: Record<string, string> = {}) {
  const r = spawnSync(process.execPath, [hook], {
    input: typeof input === 'string' ? input : JSON.stringify(input),
    encoding: 'utf8',
    env: { ...process.env, MW_S6_RECORD_DIR: '', MW_S6_ALLOW_EXTRA: '', MW_S6_FAULT: '', ...env },
  });
  return { status: r.status, stdout: r.stdout, stderr: r.stderr };
}

const decision = (stdout: string) => JSON.parse(stdout).hookSpecificOutput.permissionDecision;

describe('S6 allowlist hook', () => {
  it('passes a listed tool with no output, so normal permission prompts still apply', () => {
    const r = run({ hook_event_name: 'PreToolUse', tool_name: LISTED, tool_input: {} });
    expect(r).toMatchObject({ status: 0, stdout: '' });
  });

  it.each([
    ['a built-in tool', 'Bash'],
    ['a tool on the same server', 'mcp__plugin_rto-spike_hello__dual_probe'],
    ['a longer name with a listed prefix', `${LISTED}_extra`],
    ['a listed name in another case', 'read'],
    ['a tool the host adds later', 'SomeToolThatDoesNotExistYet'],
  ])('denies %s', (_label, tool) => {
    const r = run({ hook_event_name: 'PreToolUse', tool_name: tool, tool_input: {} });
    expect(r.status).toBe(0);
    expect(decision(r.stdout)).toBe('deny');
  });

  it.each([
    ['input that is not JSON', 'not json'],
    ['empty input', ''],
    ['input with no tool name', { hook_event_name: 'PreToolUse' }],
    ['a tool name that is not a string', { tool_name: 42 }],
  ])('fails closed with exit 2 on %s', (_label, input) => {
    const r = run(input);
    expect(r.status).toBe(2);
    expect(r.stdout).toBe('');
  });

  it('logs tool names and sub-agent origin, never tool input', () => {
    run(
      {
        tool_name: 'Bash',
        tool_input: { command: 'echo SECRET-INPUT' },
        agent_id: 'a1',
        agent_type: 'x',
      },
      { MW_S6_RECORD_DIR: recordDir },
    );
    const log = readFileSync(join(recordDir, 'hook-log.jsonl'), 'utf8');
    expect(log).not.toContain('SECRET-INPUT');
    expect(JSON.parse(log.trim())).toEqual({
      tool: 'Bash',
      inSubagent: true,
      agentType: 'x',
      decision: 'deny',
    });
  });

  it('exits 1 under fault injection, the crash the host treats as non-blocking', () => {
    expect(run({ tool_name: LISTED }, { MW_S6_FAULT: 'exit1' }).status).toBe(1);
  });
});
