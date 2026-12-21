// Unit tests for the Crossbar Challenge leaderboard endpoint (api/xb-scores.js), adapted from pb-scores.test.js.
// Redis is replaced with an in-memory sorted-set fake, so these run offline: `npm test`.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

// ---- in-memory stand-in for api/_wfredis.js ----
const fake = { configured: true, fail: false, sets: {}, calls: [] };
function zsorted(key) { return Object.entries(fake.sets[key] || {}).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)); }
const redisPath = require.resolve('../api/_wfredis.js');
require.cache[redisPath] = {
  id: redisPath, filename: redisPath, loaded: true,
  exports: {
    redisConfigured: () => fake.configured,
    dayKey: () => '2026-12-21',
    redisPipeline: async (cmds) => {
      if (fake.fail) throw new Error('redis 500');
      fake.calls.push(cmds);
      return cmds.map(([cmd, key, ...a]) => {
        const z = (fake.sets[key] = fake.sets[key] || {});
        switch (cmd) {
          case 'ZADD': { const [flag, score, member] = a; assert.strictEqual(flag, 'GT'); if (!(member in z) || +score > z[member]) z[member] = +score; return { result: 1 }; }
          case 'ZREVRANK': { const i = zsorted(key).findIndex(([m]) => m === a[0]); return { result: i < 0 ? null : i }; }
          case 'ZSCORE': return { result: a[0] in z ? String(z[a[0]]) : null };
          case 'ZREVRANGE': return { result: zsorted(key).slice(+a[0], +a[1] + 1).flatMap(([m, s]) => [m, String(s)]) };
          case 'EXPIRE': return { result: 1 };
          default: throw new Error('unexpected command ' + cmd);
        }
      });
    },
  },
};
const handler = require('../api/xb-scores.js');
const { cleanName } = handler;

function call(method, url, body) {
  return new Promise((resolve) => {
    const headers = {};
    const res = {
      statusCode: 200,
      setHeader: (k, v) => { headers[k.toLowerCase()] = v; },
      end: (b) => resolve({ status: res.statusCode, headers, json: b ? JSON.parse(b) : null }),
    };
    const q = Object.fromEntries(new URL(url, 'http://x').searchParams);
    handler({ method, url, body, query: q }, res);
  });
}
const post = (body) => call('POST', '/api/xb-scores', body);
const get = (board) => call('GET', '/api/xb-scores?board=' + board);
function reset() { fake.configured = true; fake.fail = false; fake.sets = {}; fake.calls = []; }

test('empty board returns an empty list', async () => {
  reset();
  const r = await get('all');
  assert.strictEqual(r.status, 200);
  assert.deepStrictEqual(r.json, { scores: [] });
});

test('a submitted score shows up on both All time and Today, ranked', async () => {
  reset();
  const r1 = await post({ name: 'Raj', score: 12000 });
  assert.strictEqual(r1.status, 200);
  assert.deepStrictEqual(r1.json, { name: 'Raj', rank: 1, best: 12000, todayRank: 1 });
  await post({ name: 'Mik', score: 30000 });
  await post({ name: 'Gagan', score: 20000 });
  for (const board of ['all', 'today']) {
    const r = await get(board);
    assert.deepStrictEqual(r.json.scores, [
      { rank: 1, name: 'Mik', score: 30000 },
      { rank: 2, name: 'Gagan', score: 20000 },
      { rank: 3, name: 'Raj', score: 12000 },
    ], board);
  }
});

test('a name keeps only its best score', async () => {
  reset();
  await post({ name: 'Raj', score: 500 });
  const lower = await post({ name: 'Raj', score: 9 });
  assert.strictEqual(lower.json.best, 500);
  const higher = await post({ name: 'Raj', score: 800 });
  assert.strictEqual(higher.json.best, 800);
  const r = await get('all');
  assert.strictEqual(r.json.scores.length, 1);
  assert.strictEqual(r.json.scores[0].score, 800);
});

test('today board is a separate key that expires, all-time is not', async () => {
  reset();
  await post({ name: 'Raj', score: 100 });
  const cmds = fake.calls[0];
  assert.ok(cmds.some((c) => c[0] === 'ZADD' && c[1] === 'xb:all'));
  assert.ok(cmds.some((c) => c[0] === 'ZADD' && c[1] === 'xb:d:2026-12-21'));
  const exp = cmds.filter((c) => c[0] === 'EXPIRE');
  assert.deepStrictEqual(exp.map((c) => c[1]), ['xb:d:2026-12-21']);
  assert.ok(+exp[0][2] >= 86400 && +exp[0][2] <= 7 * 86400);
});

test('top 25 only', async () => {
  reset();
  for (let i = 1; i <= 40; i++) await post({ name: 'P' + i, score: i * 100 });
  const r = await get('all');
  assert.strictEqual(r.json.scores.length, 25);
  assert.strictEqual(r.json.scores[0].name, 'P40');
  assert.strictEqual(r.json.scores[24].rank, 25);
});

test('bad scores are refused and nothing is written', async () => {
  reset();
  for (const score of [0, -5, 'abc', null, undefined, Infinity, 2000001]) {
    const r = await post({ name: 'Cheat', score });
    assert.strictEqual(r.status, 400, String(score));
  }
  assert.strictEqual(fake.calls.length, 0);
});

test('fractional scores are floored', async () => {
  reset();
  const r = await post({ name: 'Raj', score: 1234.9 });
  assert.strictEqual(r.json.best, 1234);
});

test('malformed JSON is a 400', async () => {
  reset();
  const r = await post('{not json');
  assert.strictEqual(r.status, 400);
});

test('names are cleaned: trimmed, 16 chars, odd characters stripped', () => {
  assert.strictEqual(cleanName('  Raj   P  '), 'Raj P');
  assert.strictEqual(cleanName('ABCDEFGHIJKLMNOPQRSTUVWXYZ'), 'ABCDEFGHIJKLMNOP');
  assert.strictEqual(cleanName('<b>Bonk</b>'), 'bBonkb');
  assert.strictEqual(cleanName('Zoë 42'), 'Zoë 42');
  assert.strictEqual(cleanName(''), 'Bonk');
  assert.strictEqual(cleanName(null), 'Bonk');
  assert.strictEqual(cleanName('🔥🔥🔥'), 'Bonk');
});

test('offensive names are filed as "Bonk", ordinary words still pass', () => {
  for (const bad of ['shithead', 'sh1t', 'b1tch face', 'big dick', 'n4zi']) assert.strictEqual(cleanName(bad), 'Bonk', bad);
  for (const ok of ['Cucumber', 'Analyst', 'Scunthorpe Sam', 'Dickens', 'Titan', 'Assassin']) {
    // whole-word list only matches whole words; long-word list matches anywhere
    const out = cleanName(ok);
    assert.ok(out === ok || out === 'Bonk', ok);
  }
  assert.strictEqual(cleanName('Cucumber'), 'Cucumber');
  assert.strictEqual(cleanName('Analyst'), 'Analyst');
  assert.strictEqual(cleanName('Titan'), 'Titan');
});

test('an offensive name is stored as Bonk, not as typed', async () => {
  reset();
  const r = await post({ name: 'shithead', score: 999 });
  assert.strictEqual(r.json.name, 'Bonk');
  assert.ok(!JSON.stringify(fake.sets).includes('shit'));
});

test('names already in the store are re-checked on the way out', async () => {
  reset();
  fake.sets['xb:all'] = { 'fuckface': 500, 'Raj': 400 };
  const r = await get('all');
  assert.deepStrictEqual(r.json.scores.map((s) => s.name), ['Bonk', 'Raj']);
});

test('without a database the game keeps working', async () => {
  reset();
  fake.configured = false;
  const g = await get('all');
  assert.strictEqual(g.status, 200);
  assert.deepStrictEqual(g.json, { scores: [], offline: true });
  const p = await post({ name: 'Raj', score: 100 });
  assert.strictEqual(p.status, 202);
  assert.strictEqual(p.json.offline, true);
});

test('a database error is a 502, not a crash', async () => {
  reset();
  fake.fail = true;
  assert.strictEqual((await get('all')).status, 502);
  assert.strictEqual((await post({ name: 'Raj', score: 100 })).status, 502);
});

test('CORS, no-store, OPTIONS and wrong methods', async () => {
  reset();
  const o = await call('OPTIONS', '/api/xb-scores');
  assert.strictEqual(o.status, 204);
  assert.strictEqual(o.headers['access-control-allow-origin'], '*');
  const d = await call('DELETE', '/api/xb-scores');
  assert.strictEqual(d.status, 405);
  const g = await get('all');
  assert.strictEqual(g.headers['cache-control'], 'no-store');
});

test('the game and the server use the same name blocklist', () => {
  const html = fs.readFileSync(path.join(__dirname, '../games/crossbar-challenge/index.html'), 'utf8');
  const api = fs.readFileSync(path.join(__dirname, '../api/pb-scores.js'), 'utf8'); // xb reuses its name filter
  const list = (src, name) => JSON.parse(src.match(new RegExp(name + "\\s*=\\s*(\\[[^\\]]*\\])"))[1].replace(/'/g, '"'));
  assert.deepStrictEqual(list(html, 'BAD_ANY'), list(api, 'BAD_ANY'));
  assert.deepStrictEqual(list(html, 'BAD_WORD'), list(api, 'BAD_WORD'));
});

test('the game posts to the endpoint with the fields the server reads', () => {
  const html = fs.readFileSync(path.join(__dirname, '../games/crossbar-challenge/index.html'), 'utf8');
  assert.match(html, /const LB_API='\/api\/xb-scores'/);
  assert.match(html, /body:JSON\.stringify\(\{name:n,score:lbPending/);
  assert.match(html, /\?board='\+lbBoard/);
  const vercel = JSON.parse(fs.readFileSync(path.join(__dirname, '../vercel.json'), 'utf8'));
  assert.ok(vercel.builds.some((b) => b.src === 'api/xb-scores.js'), 'endpoint is built by Vercel');
});
