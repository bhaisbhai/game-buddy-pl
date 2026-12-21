// Pinning Ballz global leaderboard (same Upstash Redis as the Wheelie Fun counters).
//
//   GET  /api/pb-scores?board=all|today          -> { scores: [{ rank, name, score }] }  (top 25)
//   POST /api/pb-scores  { name, score, lvl, lap } -> { rank, best }
//
// Each board is a sorted set keyed by player name; a name keeps only its best score (ZADD GT).
// "today" uses UK days and expires after ~3 days. Names are checked against the same blocklist the
// other games use; anything that fails is filed as "Bonk". If the database isn't connected, GET returns
// an empty list and POST is accepted and discarded, so the game never breaks.
const { redisPipeline, redisConfigured, dayKey } = require('./_wfredis');

const TOP = 25;
const MAX_SCORE = 50000000;
const BAD_ANY = ['fuck','fuk','fck','shit','cunt','bitch','bastard','pussy','penis','vagina','porn','slut','whore','nigg','faggot','retard','rapist','nazi','hitler','twat','wank','asshole','dildo','tranny','bollock','paedo','pedo','nonce','jizz','boobs','titties','motherf','blowjob','handjob','cocksuck','kys'];
const BAD_WORD = ['fag','rape','kkk','tit','tits','cum','anal','sex','sexy','dick','cock','arse','ass','piss','prick','homo','paki','spic','chink','kike','coon','lesbo','kill','die','suicide','nude','naked'];

function nameOk(n) {
  const f = String(n || '').toLowerCase().replace(/0/g, 'o').replace(/[1!|]/g, 'i').replace(/3/g, 'e').replace(/[4@]/g, 'a').replace(/[5$]/g, 's').replace(/7/g, 't');
  if (BAD_ANY.some((w) => f.replace(/[^a-z]/g, '').includes(w))) return false;
  return !f.split(/[^a-z]+/).filter(Boolean).some((t) => BAD_WORD.includes(t));
}
function cleanName(n) {
  n = String(n || '').replace(/[^\p{L}\p{N} ._-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 16);
  return n && nameOk(n) ? n : 'Bonk';
}
const keyFor = (board) => (board === 'today' ? 'pb:d:' + dayKey(new Date()) : 'pb:all');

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
      ['ZADD', 'pb:all', 'GT', String(score), name],
      ['ZADD', day, 'GT', String(score), name],
      ['EXPIRE', day, String(3 * 86400)],
      ['ZREVRANK', 'pb:all', name],
      ['ZSCORE', 'pb:all', name],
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
