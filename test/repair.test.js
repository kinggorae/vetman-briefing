import test from 'node:test';
import assert from 'node:assert/strict';
import { plan } from '../scripts/repair-check.mjs';
test('never regenerate an attempted or committed edition', () => {
  const old = { status: 'published', date: '2026-12-27', items: [{}] };
  const fresh = { ...old, date: '2026-12-28' };
  assert.equal(plan('publish', old, old, fresh.date, false), true);
  assert.equal(plan('publish', old, old, fresh.date, true), false);
  assert.equal(plan('publish', old, fresh, fresh.date, false), false);
  assert.equal(plan('deploy', old, fresh, fresh.date, true), true);
  for (const a of ['deploy', 'publish']) {
    assert.equal(plan(a, fresh, fresh, fresh.date, false), false);
    assert.equal(plan(a, null, old, fresh.date, false), false);
  }
});
