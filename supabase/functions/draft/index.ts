// Drafts a private kit from a signed-in person's own notes. The page sends the text it read out of their files;
// this sends it to a hosted language model, checks what comes back (shape.js) and returns the kit. Nothing is
// stored here: the page saves the kit into that person's own files. Secrets: NVIDIA_API_KEY (required),
// DRAFT_MODEL and DRAFT_URL (optional). Deploy:
//   npx supabase functions deploy draft --project-ref mcfqkyifphesuggfzohy --use-api
import { createClient } from 'npm:@supabase/supabase-js@2';
import { clean, LIMITS, messages, SCHEMA } from './shape.js';

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
const URL_ = Deno.env.get('DRAFT_URL') || 'https://integrate.api.nvidia.com/v1/chat/completions';
const MODEL = Deno.env.get('DRAFT_MODEL') || 'nvidia/nemotron-3.5-lightning-30b-a3b';   // on NVIDIA's list 28/12/2026. Their free tier is for testing only: set DRAFT_URL and DRAFT_MODEL to a paid host before real people use this
const PER_DAY = 5;   // kits one person may draft in a day: the key is shared by everyone

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  const key = Deno.env.get('NVIDIA_API_KEY');
  if (!key) return json({ error: 'Kit drafting is not switched on yet.' }, 503);
  // who is asking: their own login, so the storage rules apply to everything below
  const me = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: req.headers.get('Authorization') || '' } } });
  const { data: { user } } = await me.auth.getUser();
  if (!user) return json({ error: 'Sign in first.' }, 401);

  let body: any; try { body = await req.json(); } catch { return json({ error: 'Bad request.' }, 400); }
  const title = String(body?.title || '').trim(), text = String(body?.text || '').trim();
  const sources = Array.isArray(body?.sources) ? body.sources.map(String) : [];
  if (title.length < 2 || text.length < 400) return json({ error: 'There is not enough text to make a kit from (about a page is the least).' }, 400);

  // the daily limit, counted from the kits already saved today in this person's own folder
  const day = new Date().toISOString().slice(0, 10);
  const { data: mine } = await me.storage.from('sources').list(`${user.id}/_kits/kit`, { limit: 200 });
  if ((mine || []).filter(f => (f.created_at || '').slice(0, 10) === day).length >= PER_DAY)
    return json({ error: `You have made ${PER_DAY} kits today. More tomorrow.` }, 429);

  const ask = await fetch(URL_, { method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: MODEL, messages: messages(title, text.slice(0, LIMITS.text)), response_format: SCHEMA, temperature: 0.3, max_tokens: 6000 }),
    signal: AbortSignal.timeout(120000) }).catch(() => null);
  if (!ask) return json({ error: 'The model did not answer in time. Try again.' }, 504);
  if (ask.status === 429) return json({ error: 'The model is busy. Try again in a minute.' }, 429);
  if (!ask.ok) return json({ error: 'The model could not be reached.' }, 502);
  try {
    const reply = await ask.json();
    return json({ kit: clean(reply.choices[0].message.content, title, sources), cut: text.length > LIMITS.text });
  } catch (e) { return json({ error: e instanceof Error ? e.message : 'The answer could not be used.' }, 422); }
});
