// Private Wheelie Fun stats page: /api/wf-stats?key=<WF_STATS_KEY>&days=14   (add &format=json for raw data)
// Shows how far players get: the race-by-race funnel, minutes played, quit points per track, returns and
// whether My Kart / the daily bonus are used. Needs WF_STATS_KEY set in the Vercel project.
const { redisPipeline, redisConfigured, dayKey } = require('./_wfredis');

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pct = (a, b) => (b ? Math.round((a / b) * 1000) / 10 + '%' : '–');

function days(n) {
  const out = []; const now = Date.now();
  for (let i = 0; i < n; i++) out.push(dayKey(new Date(now - i * 86400000)));
  return [...new Set(out)];
}

function sumAll(perDay) {
  const t = {};
  for (const h of Object.values(perDay)) for (const [k, v] of Object.entries(h)) t[k] = (t[k] || 0) + v;
  return t;
}

function page(T, perDay, dayList, n, key) {
  const g = (k) => T[k] || 0;
  const devs = [['all', ''], ['phone', 'dev=m|'], ['desktop', 'dev=d|']];
  const sess = (dv) => (dv ? g('s|' + dv.slice(0, -1)) : g('s'));
  // race funnel
  const N = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10+'];
  const funnel = N.map((r) => {
    const cells = devs.map(([, dv]) => {
      const s = sess(dv), st = g(`rs|${dv}n=${r}`), fi = g(`rf|${dv}n=${r}`);
      return `<td>${st}<small>${pct(st, s)}</small></td><td>${fi}<small>${pct(fi, s)}</small></td>`;
    }).join('');
    return `<tr><th>Race ${r}</th>${cells}</tr>`;
  }).join('');
  const mins = ['1', '3', '5', '10', '20', '30'].map((m) => `<tr><th>${m} min</th>${devs.map(([, dv]) => { const s = sess(dv), v = g(`pt|${dv}m=${m}`); return `<td>${v}<small>${pct(v, s)}</small></td>`; }).join('')}</tr>`).join('');
  // tracks
  const trks = new Set(); for (const k of Object.keys(T)) { const m = k.match(/^rs\|trk=(.+)$/); if (m) trks.add(m[1]); }
  const trkRows = [...trks].map((t) => {
    const st = g(`rs|trk=${t}`), fi = g(`rf|trk=${t}`), qy = g(`rf|trk=${t}|q=y`), qn = g(`rf|trk=${t}|q=n`), rq = g(`rq|trk=${t}`), rt = g(`rt|trk=${t}`);
    return { t, st, fi, qy, qn, rq, rt, quitRate: st ? rq / st : 0 };
  }).sort((a, b) => b.st - a.st).map((r) => `<tr><th>${esc(r.t)}</th><td>${r.st}</td><td>${r.fi}</td><td>${pct(r.qn, r.qy + r.qn)}</td><td>${r.rt}</td><td>${r.rq}<small>${pct(r.rq, r.st)}</small></td></tr>`).join('');
  const list = (prefix) => Object.entries(T).filter(([k]) => k.startsWith(prefix)).map(([k, v]) => [k.slice(prefix.length), v]).sort((a, b) => b[1] - a[1]);
  const kv = (rows) => rows.length ? rows.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${v}</td></tr>`).join('') : '<tr><td colspan=2 class=mut>No data yet</td></tr>';
  const daily = dayList.slice().reverse().map((d) => { const h = perDay[d] || {}; const s = h.s || 0;
    return `<tr><th>${d}</th><td>${s}</td><td>${h['s|ret=ret'] || 0}</td><td>${h.rs || 0}</td><td>${s ? ((h.rs || 0) / s).toFixed(1) : '–'}</td><td>${pct(h['pt|m=10'] || 0, s)}</td><td>${h.mk || 0}</td></tr>`; }).join('');
  const tiles = [['Sessions', g('s')], ['Races started', g('rs')], ['Races / session', g('s') ? (g('rs') / g('s')).toFixed(1) : '–'], ['Reached 10 min', pct(g('pt|m=10'), g('s'))], ['Returning sessions', pct(g('s|ret=ret'), g('s'))], ['Cups completed', g('cc')]]
    .map(([l, v]) => `<div class=tile><b>${v}</b><span>${l}</span></div>`).join('');
  const plats = [...new Set(Object.keys(T).map((x) => (x.match(/^s\|plat=([a-z]+)$/) || [])[1]).filter(Boolean))].sort((a, b) => g('s|plat=' + b) - g('s|plat=' + a));
  const PN = { web: 'Website', app: 'Android app', ios: 'iOS app', pwa: 'Home-screen app', cg: 'CrazyGames', itch: 'itch.io', poki: 'Poki', gd: 'GameDistribution', other: 'Other' };
  const platRows = plats.map((p) => { const s = g('s|plat=' + p);
    return `<tr><th>${esc(PN[p] || p)}</th><td>${s}</td><td>${pct(g('s|plat=' + p + '|ret=ret'), s)}</td><td>${s ? (g('rs|plat=' + p) / s).toFixed(1) : '–'}</td><td>${pct(g('rf|plat=' + p + '|n=1'), s)}</td><td>${pct(g('pt|plat=' + p + '|m=5'), s)}</td><td>${pct(g('pt|plat=' + p + '|m=10'), s)}</td><td>${g('mk|plat=' + p)}</td></tr>`; }).join('');
  const k = encodeURIComponent(key);
  const nav = [7, 14, 30, 90].map((d) => `<a href="?key=${k}&days=${d}"${d === n ? ' class=on' : ''}>${d} days</a>`).join('');
  return `<!doctype html><html lang=en><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Wheelie Fun stats</title>
<style>:root{--bg:#f6f4f9;--fg:#1d1726;--mut:#6d6479;--card:#fff;--line:#e4dfea;--acc:#ff8a1f}
@media (prefers-color-scheme:dark){:root{--bg:#17121f;--fg:#f1ecf7;--mut:#a59cb2;--card:#221b2d;--line:#352c43;--acc:#ffb22e}}
body{margin:0;background:var(--bg);color:var(--fg);font:15px/1.45 system-ui,-apple-system,Segoe UI,sans-serif;padding:20px 16px 60px}
main{max-width:1000px;margin:0 auto}h1{margin:0 0 4px;font-size:24px}h2{font-size:17px;margin:28px 0 8px}p.mut,.mut{color:var(--mut)}
nav{display:flex;gap:8px;margin:12px 0 18px;flex-wrap:wrap}nav a{padding:6px 12px;border-radius:999px;border:1px solid var(--line);color:var(--fg);text-decoration:none;font-size:13px}nav a.on{background:var(--acc);border-color:var(--acc);color:#1d1726;font-weight:600}
.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px}.tile{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px;display:flex;flex-direction:column;gap:2px}.tile b{font-size:24px;font-variant-numeric:tabular-nums}.tile span{color:var(--mut);font-size:13px}
.wrap{overflow-x:auto;background:var(--card);border:1px solid var(--line);border-radius:12px}table{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums}th,td{padding:7px 10px;text-align:right;border-bottom:1px solid var(--line);white-space:nowrap}th:first-child{text-align:left}thead th{font-size:12px;color:var(--mut);font-weight:600}tbody tr:last-child>*{border-bottom:0}
td small{display:block;color:var(--mut);font-size:11px}.two{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:12px}</style></head><body><main>
<h1>Wheelie Fun stats</h1><p class=mut>Anonymous counts from every copy of the game (site, CrazyGames, portals). UK days. Percentages are of sessions in the same column.</p>
<nav>${nav}</nav><div class=tiles>${tiles}</div>
<h2>Where it's played</h2><div class=wrap><table><thead><tr><th></th><th>Sessions</th><th>Returning</th><th>Races / session</th><th>Finished race 1</th><th>Reached 5 min</th><th>Reached 10 min</th><th>My Kart opens</th></tr></thead><tbody>${platRows || '<tr><td colspan=8 class=mut>No data yet</td></tr>'}</tbody></table></div>
<h2>How far players get (race by race)</h2><div class=wrap><table><thead><tr><th></th><th colspan=2>All</th><th colspan=2>Phone</th><th colspan=2>Desktop</th></tr><tr><th></th>${devs.map(() => '<th>started</th><th>finished</th>').join('')}</tr></thead><tbody>${funnel}</tbody></table></div>
<h2>Minutes played in a session</h2><div class=wrap><table><thead><tr><th></th><th>All</th><th>Phone</th><th>Desktop</th></tr></thead><tbody>${mins}</tbody></table></div>
<h2>Tracks: where people fail and quit</h2><div class=wrap><table><thead><tr><th>Track</th><th>Started</th><th>Finished</th><th>Missed the cut</th><th>Retries</th><th>Left mid-race</th></tr></thead><tbody>${trkRows || '<tr><td colspan=6 class=mut>No data yet</td></tr>'}</tbody></table></div>
<div class=two><div><h2>Why races were left</h2><div class=wrap><table><tbody>${kv(list('rq|why='))}</tbody></table></div></div>
<div><h2>Race modes started</h2><div class=wrap><table><tbody>${kv(list('rs|mode='))}</tbody></table></div></div>
<div><h2>Days since first play (sessions)</h2><div class=wrap><table><tbody>${kv(list('s|day='))}</tbody></table></div></div>
<div><h2>Cups completed</h2><div class=wrap><table><tbody>${kv(list('cc|cup='))}</tbody></table></div></div>
<div><h2>My Kart</h2><div class=wrap><table><tbody><tr><th>Opened</th><td>${g('mk')}</td></tr>${kv(list('buy|cat=').map(([c, v]) => ['Bought ' + c, v]))}</tbody></table></div></div>
<div><h2>Turn sideways card (phones)</h2><div class=wrap><table><tbody><tr><th>Shown before a race</th><td>${g('rot|k=pre')}</td></tr><tr><th>Shown mid-race</th><td>${g('rot|k=mid')}</td></tr><tr><th>Turned the phone</th><td>${g('rot|k=ok')}</td></tr></tbody></table></div></div>
<div><h2>Ads (portal builds)</h2><div class=wrap><table><tbody><tr><th>Coin offer shown</th><td>${g('ad|k=rwo')}</td></tr><tr><th>Rewarded watched</th><td>${g('ad|k=rw|r=ok')}</td></tr><tr><th>Rewarded not watched</th><td>${g('ad|k=rw|r=no')}</td></tr><tr><th>Between races</th><td>${g('ad|k=mid')}</td></tr></tbody></table></div></div>
<div><h2>Daily bonus claimed (by streak)</h2><div class=wrap><table><tbody>${kv(list('dly|st='))}</tbody></table></div></div></div>
<h2>Day by day</h2><div class=wrap><table><thead><tr><th>Day</th><th>Sessions</th><th>Returning</th><th>Races</th><th>Races / session</th><th>Reached 10 min</th><th>My Kart opens</th></tr></thead><tbody>${daily}</tbody></table></div>
</main></body></html>`;
}

module.exports = async (req, res) => {
  const u = new URL(req.url, 'http://x');
  const want = process.env.WF_STATS_KEY || '';
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex');
  if (!want || u.searchParams.get('key') !== want) { res.statusCode = 403; res.setHeader('Content-Type', 'text/plain'); return res.end(want ? 'Wrong key' : 'Set WF_STATS_KEY in the Vercel project to use this page'); }
  if (!redisConfigured()) { res.statusCode = 503; res.setHeader('Content-Type', 'text/plain'); return res.end('Database not connected yet: connect an Upstash Redis database to this Vercel project'); }
  const n = Math.min(120, Math.max(1, parseInt(u.searchParams.get('days') || '14', 10) || 14));
  const dayList = days(n);
  let perDay = {};
  try {
    const out = await redisPipeline(dayList.map((d) => ['HGETALL', 'wf:d:' + d]));
    out.forEach((r, i) => { const arr = (r && r.result) || []; const h = {}; for (let j = 0; j + 1 < arr.length; j += 2) h[arr[j]] = parseInt(arr[j + 1], 10) || 0; perDay[dayList[i]] = h; });
  } catch (e) { res.statusCode = 502; return res.end('Could not read stats'); }
  const T = sumAll(perDay);
  if (u.searchParams.get('format') === 'json') { res.setHeader('Content-Type', 'application/json'); return res.end(JSON.stringify({ days: dayList, totals: T, perDay })); }
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.end(page(T, perDay, dayList, n, u.searchParams.get('key')));
};
module.exports.page = page;
