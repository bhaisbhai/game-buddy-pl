// Wheelie Fun anonymous gameplay counters.
//
// The game POSTs small batches of events ({e, d:{...}}) here. Nothing identifies a player: there are no
// IDs, names or cookies, only daily totals per event and per value of a few known dimensions, kept in
// an Upstash Redis hash per day (wf:d:YYYY-MM-DD, kept ~400 days). Unknown events, dimensions or odd
// values are dropped, so the stats can't be filled with junk. If the database isn't connected yet, the
// endpoint accepts and discards events, so the game never notices.
const { redisPipeline, redisConfigured, dayKey } = require('./_wfredis');

const EVENTS = {
  s: ['ret', 'day'],               // session start: returning?, days since first play
  pt: ['m'],                        // reached N minutes of play this session
  rs: ['n', 'mode', 'trk', 'cup'],  // race started
  rf: ['n', 'mode', 'trk', 'place', 'q'], // race finished
  rq: ['n', 'mode', 'trk', 'why'],  // left a race before finishing
  rt: ['trk', 'q'],                 // retried a race from the results screen
  cc: ['cup', 'place'],             // cup completed
  mk: ['from'],                     // My Kart opened
  buy: ['cat'],                     // item bought
  dly: ['st'],                      // daily bonus claimed (streak bucket)
  se: ['races', 'mins'],            // session ended (tab hidden / closed)
  rot: ['k'],                       // phones: 'turn sideways' card shown before (pre) / during (mid) a race, ok = turned
  ad: ['k', 'r'],                   // portal ads: k = rwo (offer shown) / rw (rewarded) / mid (between races), r = ok / no
};
// combinations worth splitting by device (the funnel and quit points)
const PAIRS = { rs: ['n', 'trk'], rf: ['n', 'trk', 'q'], rq: ['n', 'trk', 'why'], pt: ['m'], s: ['ret', 'day'], se: ['races', 'mins'], ad: ['k'] };
const VAL = /^[a-z0-9_+.-]{1,24}$/;
const MAX_EVENTS = 40;

async function readBody(req) {
  if (req.body != null) {
    if (typeof req.body === 'string') return req.body;
    if (Buffer.isBuffer(req.body)) return req.body.toString('utf8');
    if (typeof req.body === 'object') return JSON.stringify(req.body);
  }
  return await new Promise((resolve) => {
    let s = ''; req.on('data', (c) => { s += c; if (s.length > 20000) req.destroy(); });
    req.on('end', () => resolve(s)); req.on('error', () => resolve(''));
  });
}

function fieldsFor(ev) {
  if (!ev || typeof ev !== 'object' || !EVENTS[ev.e]) return [];
  const e = ev.e, d = ev.d && typeof ev.d === 'object' ? ev.d : {};
  const dev = d.dev === 'm' || d.dev === 'd' ? d.dev : 'x';
  const ok = (k) => typeof d[k] === 'string' && VAL.test(d[k]);
  const f = [e, `${e}|dev=${dev}`];
  // where it's played (site / android app / CrazyGames / itch ...): totals per event, and split like the device
  const plat = typeof d.plat === 'string' && /^[a-z]{2,8}$/.test(d.plat) ? d.plat : null;
  if (plat) { f.push(`${e}|plat=${plat}`); for (const k of PAIRS[e] || []) if (ok(k)) f.push(`${e}|plat=${plat}|${k}=${d[k]}`); }
  for (const k of EVENTS[e]) if (ok(k)) f.push(`${e}|${k}=${d[k]}`);
  for (const k of PAIRS[e] || []) if (ok(k)) f.push(`${e}|dev=${dev}|${k}=${d[k]}`);
  if ((e === 'rf' || e === 'rq' || e === 'rt') && ok('trk') && ok('q')) f.push(`${e}|trk=${d.trk}|q=${d.q}`);
  if (e === 'ad' && ok('k') && ok('r')) f.push(`ad|k=${d.k}|r=${d.r}`);
  return f;
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'OPTIONS') { res.statusCode = 204; return res.end(); }
  if (req.method !== 'POST') { res.statusCode = 405; return res.end(); }
  let events = [];
  try { const j = JSON.parse(await readBody(req) || '{}'); if (Array.isArray(j.events)) events = j.events.slice(0, MAX_EVENTS); } catch (e) { res.statusCode = 400; return res.end(); }
  if (!redisConfigured()) { res.statusCode = 202; return res.end(); }
  const counts = new Map();
  for (const ev of events) for (const f of fieldsFor(ev)) counts.set(f, (counts.get(f) || 0) + 1);
  if (!counts.size) { res.statusCode = 204; return res.end(); }
  const key = 'wf:d:' + dayKey(new Date());
  const cmds = [...counts].map(([f, n]) => ['HINCRBY', key, f, String(n)]);
  cmds.push(['EXPIRE', key, String(400 * 86400)]);
  try { await redisPipeline(cmds); res.statusCode = 204; } catch (e) { res.statusCode = 502; }
  res.end();
};
module.exports.fieldsFor = fieldsFor;
