import { getStore } from '@netlify/blobs';
import { createHmac, timingSafeEqual } from 'node:crypto';

const STORE_NAME = 'sapumal-factory-power-hub';
const COOKIE = 'fp_admin';
const SESSION_MS = 8 * 60 * 60 * 1000;
const DEFAULT_STATE = { NS: {}, CFG: { src: 'util', ann: '', at: 0 }, log: [] };
const ALLOWED_NODES = new Set(['tr','cm','h1','h2','h3','h4','sec','atm','md','pk','sc','dbl','gar','cup','pr','bb','sa','dbr','ins','mx','wx','dbb','c2','c1','en']);
const attempts = new Map();

function json(statusCode, body, headers = {}) {
  return new Response(JSON.stringify(body), { status: statusCode, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...headers } });
}
function cookieValue(event) {
  const raw = event.headers?.get?.('cookie') || event.headers?.cookie || event.headers?.Cookie || '';
  const part = raw.split(';').map(x => x.trim()).find(x => x.startsWith(`${COOKIE}=`));
  return part ? decodeURIComponent(part.slice(COOKIE.length + 1)) : '';
}
function signature(payload, secret) { return createHmac('sha256', secret).update(payload).digest('base64url'); }
function validSession(event) {
  const secret = process.env.ADMIN_SESSION_SECRET || '';
  if (secret.length < 32) return false;
  const token = cookieValue(event);
  const [stamp, sig, extra] = token.split('.');
  if (!stamp || !sig || extra) return false;
  const issued = Number(stamp);
  if (!Number.isFinite(issued) || Date.now() - issued > SESSION_MS || issued > Date.now() + 60000) return false;
  const expected = Buffer.from(signature(stamp, secret));
  const actual = Buffer.from(sig);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}
function sessionCookie(event) {
  const stamp = String(Date.now());
  const token = `${stamp}.${signature(stamp, process.env.ADMIN_SESSION_SECRET)}`;
  const secure = process.env.CONTEXT === 'production' ? '; Secure' : '';
  return `${COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${Math.floor(SESSION_MS / 1000)}${secure}`;
}
function clearCookie(event) {
  const secure = process.env.CONTEXT === 'production' ? '; Secure' : '';
  return `${COOKIE}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${secure}`;
}
async function readState(store) {
  return (await store.get('state', { type: 'json' })) || structuredClone(DEFAULT_STATE);
}
async function writeState(store, state) { await store.setJSON('state', state); }
function record(state, message) {
  state.log = [{ m: message, at: Date.now() }, ...(state.log || [])].slice(0, 12);
}

export default async (request, context) => {
  const store = getStore(STORE_NAME);
  if (request.method === 'GET') {
    const state = await readState(store);
    return json(200, { ...state, isAdmin: validSession(request) });
  }
  if (request.method !== 'POST') return json(405, { error: 'Method not allowed' }, { allow: 'GET, POST' });

  let body;
  try { body = await request.json(); } catch { return json(400, { error: 'Invalid JSON' }); }
  const action = body?.action;

  if (action === 'login') {
    const ip = context.ip || request.headers.get('x-forwarded-for') || 'unknown';
    const now = Date.now();
    const current = attempts.get(ip) || { count: 0, until: 0 };
    if (current.until > now) return json(429, { error: 'Too many attempts. Wait 30 seconds.' });
    const configured = process.env.ADMIN_PASSWORD;
    if (!configured || configured.length < 5 || !process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_SESSION_SECRET.length < 32) {
      return json(503, { error: 'Admin authentication is not configured in Netlify environment variables.' });
    }
    const supplied = Buffer.from(String(body.password || ''));
    const expected = Buffer.from(configured);
    const match = supplied.length === expected.length && timingSafeEqual(supplied, expected);
    if (!match) {
      current.count += 1;
      if (current.count >= 5) { current.count = 0; current.until = now + 30000; }
      attempts.set(ip, current);
      return json(401, { error: 'Incorrect password' });
    }
    attempts.delete(ip);
    return json(200, { ok: true }, { 'set-cookie': sessionCookie(context) });
  }

  if (action === 'logout') return json(200, { ok: true }, { 'set-cookie': clearCookie(context) });
  if (!validSession(request)) return json(401, { error: 'Administrator login required' });

  const state = await readState(store);
  if (action === 'saveNode') {
    const { id, s, note = '', until = '' } = body;
    if (!ALLOWED_NODES.has(id) || !['ok', 'maint', 'fault'].includes(s)) return json(400, { error: 'Invalid block or status' });
    if (s === 'ok' && !String(note).trim() && !String(until).trim()) delete state.NS[id];
    else state.NS[id] = { s, note: String(note).slice(0, 500), until: String(until).slice(0, 120), at: Date.now() };
    state.CFG = { ...(state.CFG || DEFAULT_STATE.CFG), at: Date.now() };
    record(state, `${id.toUpperCase()} → ${s === 'ok' ? 'Normal' : s === 'maint' ? 'Planned maintenance' : 'Fault'}`);
  } else if (action === 'saveCfg') {
    const cfg = body.config || {};
    if (!['util', 'g1', 'g2', 'off'].includes(cfg.src || 'util')) return json(400, { error: 'Invalid supply source' });
    state.CFG = { src: cfg.src || 'util', ann: String(cfg.ann || '').slice(0, 1000), at: Date.now() };
    record(state, cfg.ann ? `Announcement: ${String(cfg.ann).slice(0, 120)}` : `Supply source: ${state.CFG.src}`);
  } else {
    return json(400, { error: 'Unknown action' });
  }
  await writeState(store, state);
  return json(200, { ok: true });
};
