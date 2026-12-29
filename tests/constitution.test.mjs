// The approved scope lives in KNOWLEDGE.md. Review a change against the
// previous independent copy before replacing this fingerprint.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const read = name => readFileSync(new URL('../' + name, import.meta.url), 'utf8')
  .replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');

test('keep-simple-stopwatch | 雙鍵碼錶', () => {
  const plan = JSON.parse(read('tools/test-profile.json'));
  const source = plan.sources.find(s => s.id === 'keep-simple-stopwatch');
  assert.equal(source?.kind, 'approved');
  assert.equal(source.source, 'docs/KNOWLEDGE.md');
  assert.equal(plan.status, 'confirmed');
  for (const id of ["main"]) {
    assert.ok(plan.tasks.find(t => t.id === id)?.sources.includes(source.id), 'Detached task ' + id);
  }
  const sections = read(source.source).split(/^## /m)
    .filter(s => s.startsWith(source.section + '\n'));
  assert.equal(sections.length, 1, 'Missing or ambiguous decision source');
  const digest = createHash('sha256').update(sections[0].trim()).digest('hex');
  assert.equal(digest, '0288f2311ff233deec955b2dd8a90595437adabac4bade13f49c60831674a727', '定案有變動。請比對上次核准的第一層及取代依據，不可自動更新指紋。');
  const main = read('index.html').split('<dialog')[0];
  assert.deepEqual([...main.matchAll(/<button\b[^>]*\bid="([^"]+)"/g)].map(m => m[1]), ['help', 'reset', 'toggle']);
});
