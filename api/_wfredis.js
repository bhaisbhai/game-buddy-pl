// Shared Upstash Redis (REST) helper for the Wheelie Fun counters. Reads the connection settings Vercel adds
// when an Upstash database is connected to the project (either naming scheme works).
function cfg() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '';
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '';
  return { url: url.replace(/\/+$/, ''), token };
}
function redisConfigured() { const c = cfg(); return !!(c.url && c.token); }
async function redisPipeline(cmds) {
  const c = cfg();
  const r = await fetch(c.url + '/pipeline', { method: 'POST', headers: { Authorization: 'Bearer ' + c.token, 'Content-Type': 'application/json' }, body: JSON.stringify(cmds) });
  if (!r.ok) throw new Error('redis ' + r.status);
  return r.json();
}
// UK day boundaries, so "today" matches the owner's calendar
function dayKey(d) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
}
module.exports = { redisConfigured, redisPipeline, dayKey };
