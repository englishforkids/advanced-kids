/* ═══════════════════════════════════════════════════════════════════════════
   ЛИШЕ ДЛЯ ТЕСТІВ: локальний шлюз, що імітує потрібну частину Supabase
   (PostgREST: rpc + прості select/insert/update/upsert/delete; GoTrue: вхід паролем)
   поверх справжнього PostgreSQL з тими самими міграціями та RLS.
   Також віддає статичні файли сайту. Запуск:
     PGURL=postgres://… PORT=8787 node tests/e2e/gateway.cjs
   ═══════════════════════════════════════════════════════════════════════════ */
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const { Pool, types } = require('pg');
// як PostgREST: date → 'YYYY-MM-DD', а не JS Date
types.setTypeParser(1082, v => v);
types.setTypeParser(1182, v => v === '{}' ? [] : v.replace(/^\{|\}$/g, '').split(','));
const ROOT = path.resolve(__dirname, '../..');
const pool = new Pool({ connectionString: process.env.PGURL, max: 6 });
const USERS = JSON.parse(process.env.TEST_USERS || '[]');        // [{id,email,password}]
const EXTRA = JSON.parse(process.env.STATIC_EXTRA || '{}');      // {"/__lib/supabase.js": "/abs/path"}
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.pdf': 'application/pdf' };

const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
const fakeJwt = u => [b64({ alg: 'none', typ: 'JWT' }), b64({ sub: u.id, email: u.email, role: 'authenticated', aud: 'authenticated', exp: Math.floor(Date.now() / 1000) + 3600 }), 'sig'].join('.');
const claimsOf = req => {
  const a = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  try { const c = JSON.parse(Buffer.from(a.split('.')[1], 'base64url').toString()); if (c.sub) return c; } catch (e) { /* anon key */ }
  return { role: 'anon' };
};
const send = (res, code, body, headers) => { res.writeHead(code, Object.assign({ 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }, headers || {})); res.end(body === undefined ? '' : JSON.stringify(body)); };
const readBody = req => new Promise(r => { let d = ''; req.on('data', c => d += c); req.on('end', () => r(d)); });
const qi = s => '"' + String(s).replace(/"/g, '""') + '"';

async function asRole(claims, req, fn) {
  const c = await pool.connect();
  try {
    await c.query('begin');
    await c.query(`select set_config('request.jwt.claims', $1, true), set_config('request.headers', $2, true)`,
      [JSON.stringify(claims), JSON.stringify({ 'x-forwarded-for': req.socket.remoteAddress || '127.0.0.1' })]);
    await c.query(`set local role ${claims.role === 'authenticated' ? 'authenticated' : 'anon'}`);
    const r = await fn(c);
    await c.query('commit');
    return r;
  } catch (e) { await c.query('rollback').catch(() => {}); throw e; } finally { c.release(); }
}
const pgErr = (res, e) => send(res, e.code === '42501' ? 403 : 400, { code: e.code, message: e.message, details: e.detail || null, hint: e.hint || null });

/* ───────── PostgREST: фільтри ───────── */
function where(params, vals) {
  const parts = [];
  for (const [k, raw] of params) {
    if (['select', 'order', 'limit', 'offset', 'on_conflict', 'columns'].includes(k)) continue;
    const i = raw.indexOf('.'); const op = raw.slice(0, i); let v = raw.slice(i + 1);
    if (op === 'is') { parts.push(`${qi(k)} is ${v === 'null' ? 'null' : v === 'true' ? 'true' : 'false'}`); continue; }
    if (op === 'in') { const list = v.replace(/^\(|\)$/g, '').split(',').map(x => x.replace(/^"|"$/g, '')); vals.push(list); parts.push(`${qi(k)}::text = any($${vals.length}::text[])`); continue; }
    const sqlop = { eq: '=', neq: '<>', gt: '>', gte: '>=', lt: '<', lte: '<=' }[op];
    if (!sqlop) throw Object.assign(new Error('unsupported filter ' + op), { code: 'PGRST' });
    vals.push(v); parts.push(`${qi(k)}::text ${sqlop} $${vals.length}`);
  }
  return parts.length ? ' where ' + parts.join(' and ') : '';
}
const selectCols = s => !s || s === '*' ? '*' : s.split(',').map(x => x.trim()).filter(Boolean).map(qi).join(', ');

async function rest(req, res, table, params) {
  const claims = claimsOf(req); const prefer = req.headers.prefer || '';
  const vals = [];
  try {
    if (req.method === 'GET') {
      let sql = `select ${selectCols(params.get('select'))} from public.${qi(table)}` + where(params, vals);
      if (params.get('order')) sql += ' order by ' + params.get('order').split(',').map(o => { const [c, d, n] = o.split('.'); return `${qi(c)} ${d === 'desc' ? 'desc' : 'asc'}${n === 'nullslast' ? ' nulls last' : n === 'nullsfirst' ? ' nulls first' : ''}`; }).join(', ');
      if (params.get('limit')) sql += ' limit ' + (+params.get('limit'));
      const r = await asRole(claims, req, c => c.query(sql, vals));
      return send(res, 200, r.rows);
    }
    const body = await readBody(req);
    const ret = /return=representation/.test(prefer) ? ` returning ${selectCols(params.get('select'))}` : '';
    if (req.method === 'POST') {
      const rows = [].concat(JSON.parse(body || '[]'));
      const cols = [...new Set(rows.flatMap(r => Object.keys(r)))];
      vals.push(JSON.stringify(rows));
      let sql = `insert into public.${qi(table)} (${cols.map(qi).join(', ')}) select ${cols.map(qi).join(', ')} from json_populate_recordset(null::public.${qi(table)}, $1::json)`;
      const oc = params.get('on_conflict');
      if (oc && /merge-duplicates/.test(prefer)) {
        const keys = oc.split(',');
        const upd = cols.filter(c => !keys.includes(c));
        sql += ` on conflict (${keys.map(qi).join(', ')}) do ${upd.length ? 'update set ' + upd.map(c => `${qi(c)} = excluded.${qi(c)}`).join(', ') : 'nothing'}`;
      }
      const r = await asRole(claims, req, c => c.query(sql + ret, vals));
      return send(res, 201, ret ? r.rows : undefined);
    }
    if (req.method === 'PATCH') {
      const patch = JSON.parse(body || '{}'); const cols = Object.keys(patch);
      vals.push(JSON.stringify(patch));
      const sql = `update public.${qi(table)} set (${cols.map(qi).join(', ')}) = (select ${cols.map(qi).join(', ')} from json_populate_record(null::public.${qi(table)}, $1::json))` + where(params, vals) + ret;
      const r = await asRole(claims, req, c => c.query(cols.length === 1 ? sql.replace(/set \(([^)]+)\) = \(select ([^)]+?) from/, 'set $1 = (select $2 from') : sql, vals));
      return send(res, 200, ret ? r.rows : undefined);
    }
    if (req.method === 'DELETE') {
      const r = await asRole(claims, req, c => c.query(`delete from public.${qi(table)}` + where(params, vals) + ret, vals));
      return send(res, ret ? 200 : 204, ret ? r.rows : undefined);
    }
  } catch (e) { return pgErr(res, e); }
}

async function rpc(req, res, fn) {
  const claims = claimsOf(req);
  try {
    const args = JSON.parse((await readBody(req)) || '{}');
    const names = Object.keys(args);
    const vals = names.map(n => { const v = args[n]; if (v === null || v === undefined) return null;
      if (Array.isArray(v) && v.every(x => typeof x !== 'object')) return '{' + v.map(x => '"' + String(x).replace(/"/g, '\\"') + '"').join(',') + '}';
      if (typeof v === 'object') return JSON.stringify(v); return String(v); });
    const sql = `select public.${qi(fn)}(${names.map((n, i) => `${qi(n)} => $${i + 1}`).join(', ')}) as r`;
    const r = await asRole(claims, req, c => c.query(sql, vals));
    return send(res, 200, r.rows[0] ? r.rows[0].r : null);
  } catch (e) { return pgErr(res, e); }
}

/* ───────── GoTrue (мінімум для supabase-js) ───────── */
async function auth(req, res, p, params) {
  const userObj = u => ({ id: u.id, aud: 'authenticated', role: 'authenticated', email: u.email, app_metadata: { provider: 'email' }, user_metadata: {}, created_at: '2026-01-01T00:00:00Z' });
  const session = u => ({ access_token: fakeJwt(u), token_type: 'bearer', expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, refresh_token: 'rt-' + u.id, user: userObj(u) });
  if (p === 'token') {
    const b = JSON.parse((await readBody(req)) || '{}');
    let u = null;
    if (params.get('grant_type') === 'password') u = USERS.find(x => x.email === (b.email || '').toLowerCase() && x.password === b.password);
    if (params.get('grant_type') === 'refresh_token') u = USERS.find(x => 'rt-' + x.id === b.refresh_token);
    if (!u) return send(res, 400, { error: 'invalid_grant', error_description: 'Invalid login credentials', msg: 'Invalid login credentials' });
    return send(res, 200, session(u));
  }
  if (p === 'user') { const c = claimsOf(req); const u = USERS.find(x => x.id === c.sub); return u ? send(res, 200, userObj(u)) : send(res, 401, { msg: 'invalid JWT' }); }
  if (p === 'logout') return send(res, 204);
  if (p === 'otp' || p === 'recover') return send(res, 200, {});
  return send(res, 404, { msg: 'not implemented in test gateway: ' + p });
}

http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x');
  if (req.method === 'OPTIONS') return send(res, 204, undefined, { 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' });
  if (u.pathname.startsWith('/rest/v1/rpc/')) return rpc(req, res, u.pathname.slice(13));
  if (u.pathname.startsWith('/rest/v1/')) return rest(req, res, u.pathname.slice(9), u.searchParams);
  if (u.pathname.startsWith('/auth/v1/')) return auth(req, res, u.pathname.slice(9), u.searchParams);
  let f = EXTRA[u.pathname] || path.join(ROOT, decodeURIComponent(u.pathname));
  if (!f.startsWith(ROOT) && !EXTRA[u.pathname]) return send(res, 403, {});
  try { if (fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); const data = fs.readFileSync(f);
    res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); res.end(data); }
  catch (e) { res.writeHead(404); res.end('not found'); }
}).listen(+process.env.PORT || 8787, () => console.log('gateway ready on', process.env.PORT || 8787));
