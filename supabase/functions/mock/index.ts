// The marking server. Sets a mock paper for a signed-in person, later marks their answers and writes the score.
// Stateless: the paper is rebuilt from a random seed carried in a signed ticket, so nothing is stored between
// the two calls. A ticket can be turned into a score once (scores.ticket is unique).
import { createClient } from 'npm:@supabase/supabase-js@2';
import { kits } from './kits.js';

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

const loaded: Record<string, any> = {};
const kit = (id: string) => loaded[id] ??= (() => { const k = (kits as any)[id](); k.BANK.forEach((q: any) => q.key = k.bankKey(q)); return k; })();

// Everything random in building a paper goes through Math.random, so swapping in a seeded generator
// (mulberry32) for the length of the call makes the same seed give the same paper.
function seeded<T>(seed: number, fn: () => T): T {
  let a = seed >>> 0; const real = Math.random;
  Math.random = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  try { return fn(); } finally { Math.random = real; }
}

const enc = new TextEncoder();
const key = await crypto.subtle.importKey('raw', enc.encode(Deno.env.get('MOCK_SECRET')!), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
const toB64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromB64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
async function sign(payload: unknown) { const body = toB64(enc.encode(JSON.stringify(payload))); return body + '.' + toB64(new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(body)))); }
async function open(ticket: unknown) {
  const [body, sig] = String(ticket).split('.');
  try { if (!body || !sig || !await crypto.subtle.verify('HMAC', key, fromB64(sig), enc.encode(body))) return null; return JSON.parse(new TextDecoder().decode(fromB64(body))); }
  catch { return null; }
}

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const { data: { user } } = await admin.auth.getUser((req.headers.get('Authorization') || '').replace(/^Bearer /, ''));
    if (!user) return json({ error: 'Sign in first.' }, 401);
    const body = await req.json();

    if (body.action === 'start') {
      if (!Object.hasOwn(kits, body.kit)) return json({ error: 'Unknown kit.' }, 400);
      const k = kit(body.kit), full = !!body.full, seed = crypto.getRandomValues(new Uint32Array(1))[0];
      const level = ['easy', 'normal', 'hard', 'nightmare'].includes(body.level) ? body.level : 'normal';
      const paper = seeded(seed, () => k.paperAt(full, level));           // the paper first, so a submit can rebuild it from the seed alone
      return json({ ticket: await sign({ id: crypto.randomUUID(), u: user.id, k: body.kit, f: full, l: level, s: seed, t: Date.now() }), qs: paper.map(k.strip) });
    }

    if (body.action === 'submit') {
      const t = await open(body.ticket);
      if (!t || t.u !== user.id) return json({ error: 'This paper does not belong to you.' }, 400);
      const k = kit(t.k), qs = seeded(t.s, () => k.paperAt(t.f, t.l || 'normal')), states = Array.isArray(body.states) ? body.states : [];
      const marks = qs.map((q: any, i: number) => { try { return k.mark(q, states[i]) || 0; } catch { return 0; } });
      const total = Math.round(marks.reduce((a: number, b: number) => a + b, 0) * 10) / 10, limit = (t.f ? 60 : 25) * 60, used = (Date.now() - t.t) / 1000;
      let saved = false, reason = '';
      if (used > limit + 120) reason = 'the time limit had passed';
      else {
        const { data: p } = await admin.from('profiles').select('name').eq('id', user.id).maybeSingle();
        if (!p) reason = 'your account has no display name';
        else {
          const { error } = await admin.from('scores').insert({ user_id: user.id, kit: t.k, name: p.name, full_len: t.f, score: total, n: qs.length,
            secs_left: Math.max(0, Math.round(limit - used)), ticket: t.id, level: t.l || 'normal',
            wrong: qs.map((q: any, i: number) => marks[i] < 1 ? (k.TOPICS[q.topic] || q.topic) + ' · ' + q.q : null).filter(Boolean) });
          saved = !error; if (error) reason = error.code === '23505' ? 'this paper has already been marked' : error.message;
        }
      }
      return json({ qs, marks, total, saved, reason });
    }
    return json({ error: 'Unknown action.' }, 400);
  } catch (e) { return json({ error: String((e as Error)?.message || e) }, 500); }
});
