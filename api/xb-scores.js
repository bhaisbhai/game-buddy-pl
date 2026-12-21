// Crossbar Challenge global leaderboard (same Upstash Redis as the other games).
//
//   GET  /api/xb-scores?board=all|today   -> { scores: [{ rank, name, score }] }  (top 25)
//   POST /api/xb-scores  { name, score, lvl } -> { name, rank, best, todayRank }
//
// Same shape and rules as /api/pb-scores: a name keeps only its best score (ZADD GT), "today" uses UK days
// and expires after ~3 days, and names go through the shared blocklist (anything that fails becomes "Bonk").
// If the database isn't connected, GET returns an empty list and POST is accepted and discarded.
const { redisPipeline, redisConfigured, dayKey } = require('./_wfredis');
const { cleanName } = require('./pb-scores');

const TOP = 25;
const MAX_SCORE = 2000000;
const keyFor = (board) => (board === 'today' ? 'xb:d:' + dayKey(new Date()) : 'xb:all');

async function readBody(req) {
  if (req.body != null) {
    if (typeof req.body === 'string') return req.body;
    if (Buffer.isBuffer(req.body)) return req.body.toString('utf8');
    if (typeof req.body === 'object') return JSON.stringify(req.body);
  }
  return await new Promise((resolve) => {
    let s = ''; req.on('data', (c) => { s += c; if (s.length > 4000) req.destroy(); });
    req.on('end', () => resolve(s)); req.on('error', () => resolve(''));
  });
}
function send(res, code, obj) {
  res.statusCode = code;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(obj));
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'OPTIONS') { res.statusCode = 204; return res.end(); }

  if (req.method === 'GET') {
    const board = (req.query && req.query.board) || new URL(req.url, 'http://x').searchParams.get('board');
    if (!redisConfigured()) return send(res, 200, { scores: [], offline: true });
    try {
      const [r] = await redisPipeline([['ZREVRANGE', keyFor(board), '0', String(TOP - 1), 'WITHSCORES']]);
      const a = r.result || [];
      const scores = [];
      for (let i = 0; i < a.length; i += 2) scores.push({ rank: i / 2 + 1, name: cleanName(a[i]), score: Number(a[i + 1]) });
      return send(res, 200, { scores });
    } catch (e) { return send(res, 502, { error: 'store' }); }
  }

  if (req.method !== 'POST') { res.statusCode = 405; return res.end(); }
  let body;
  try { body = JSON.parse((await readBody(req)) || '{}'); } catch (e) { return send(res, 400, { error: 'json' }); }
  const score = Math.floor(Number(body.score));
  if (!Number.isFinite(score) || score <= 0 || score > MAX_SCORE) return send(res, 400, { error: 'score' });
  const name = cleanName(body.name);
  if (!redisConfigured()) return send(res, 202, { offline: true });
  const day = keyFor('today');
  try {
    const out = await redisPipeline([
      ['ZADD', 'xb:all', 'GT', String(score), name],
      ['ZADD', day, 'GT', String(score), name],
      ['EXPIRE', day, String(3 * 86400)],
      ['ZREVRANK', 'xb:all', name],
      ['ZSCORE', 'xb:all', name],
      ['ZREVRANK', day, name],
    ]);
    return send(res, 200, {
      name,
      rank: out[3].result == null ? null : out[3].result + 1,
      best: Number(out[4].result) || score,
      todayRank: out[5].result == null ? null : out[5].result + 1,
    });
  } catch (e) { return send(res, 502, { error: 'store' }); }
};
module.exports.cleanName = cleanName;
