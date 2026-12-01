// Spike S2 child: one keychain operation in its own process, the way the CLI (set)
// and the MCP server (get) will use it. The parent passes the throwaway secret on
// stdin. The probe never prints or hashes it; `get` reports only whether the stored
// value matches.
//   node probe.mjs <set|get|delete> <account>   (secret on stdin for set and get)

import { timingSafeEqual } from 'node:crypto';
import { readFileSync } from 'node:fs';

const [op, account] = process.argv.slice(2);
const SERVICE = 'mullwise-spike-s2';
const expected = op === 'set' || op === 'get' ? readFileSync(0, 'utf8').trim() : '';

const sameSecret = (a, b) => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

const out = { op, pid: process.pid, envKeys: Object.keys(process.env).length };
try {
  const t0 = performance.now();
  const { Entry } = await import('@napi-rs/keyring');
  out.loadMs = Number((performance.now() - t0).toFixed(1));

  const entry = new Entry(SERVICE, account);
  const t1 = performance.now();
  if (op === 'set') {
    entry.setPassword(expected);
  } else if (op === 'get') {
    const stored = entry.getPassword();
    out.found = stored != null;
    out.matches = stored != null && sameSecret(stored, expected);
  } else if (op === 'delete') {
    out.deleted = entry.deletePassword();
  } else {
    throw new Error(`unknown op ${op}`);
  }
  out.opMs = Number((performance.now() - t1).toFixed(2));
  out.ok = true;
} catch (error) {
  out.ok = false;
  out.error = String(error?.message ?? error).slice(0, 200);
}
console.log(JSON.stringify(out));
