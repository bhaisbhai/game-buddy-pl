const test = require('node:test');
const assert = require('node:assert');
const { fieldsFor } = require('../api/wf-track.js');

test('race finish counts totals, device and track splits', () => {
  const f = fieldsFor({ e: 'rf', d: { dev: 'm', n: '2', mode: 'cup', trk: 'mumbai', place: '6', q: 'n' } });
  for (const k of ['rf', 'rf|dev=m', 'rf|n=2', 'rf|trk=mumbai', 'rf|dev=m|n=2', 'rf|trk=mumbai|q=n']) assert.ok(f.includes(k), k);
});
test('unknown events, unknown dimensions and odd values are dropped', () => {
  assert.deepStrictEqual(fieldsFor({ e: 'hack', d: {} }), []);
  const f = fieldsFor({ e: 'rs', d: { dev: 'd', trk: '<script>', who: 'tester', n: '1' } });
  assert.ok(!f.some((k) => k.includes('script') || k.includes('who')));
  assert.ok(f.includes('rs|n=1'));
});
test('platform is counted on its own and split by race number', () => {
  const f = fieldsFor({ e: 'rs', d: { dev: 'm', plat: 'app', n: '1', trk: 'beach' } });
  assert.ok(f.includes('rs|plat=app') && f.includes('rs|plat=app|n=1'));
  assert.ok(!fieldsFor({ e: 'rs', d: { plat: 'APP!!' } }).some((k) => k.includes('plat')));
});
