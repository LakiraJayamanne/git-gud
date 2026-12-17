// node scripts/test-draft.mjs : the gate every drafted kit goes through (supabase/functions/draft/shape.js).
// node scripts/test-draft.mjs --ollama [model] [notes.txt or -] [save the kit here.json] : also sends real notes to a model on this computer
// (Ollama, the same request the server sends to the hosted one) and prints what survives the gate.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { clean, LIMITS, messages, SCHEMA } from '../supabase/functions/draft/shape.js';

const q = (text, options = ['a', 'b', 'c', 'd'], answer = 'B', why = 'because') => ({ q: text, options, answer, why });
const topic = (name, questions, extra = {}) => ({ name, points: ['One fact.', 'Another fact.'], cards: [{ front: 'Term', back: 'Meaning' }], questions, ...extra });
const good = { topics: [topic('Cells', [q('Q1'), q('Q2'), q('Q3')]), topic('Organs', [q('Q4'), q('Q5'), q('Q6')])] };

const kit = clean(JSON.stringify(good), 'Biology  <b>B1</b>', ['b1.pdf']);
assert.equal(kit.title, 'Biology ‹b›B1‹/b›');                                   // no markup gets through
assert.deepEqual(kit.topics, { t1: 'Cells', t2: 'Organs' });
assert.equal(kit.bank.length, 6); assert.equal(kit.cards.length, 2); assert.equal(kit.notes.length, 2);
assert.deepEqual(kit.bank[0], { t: 'mc', topic: 't1', q: 'Q1', opts: ['a', 'b', 'c', 'd'], a: 1, why: 'because' });
assert.deepEqual(kit.cards[0], ['t1', 'Term', 'Meaning']);

// bad questions are dropped, not repaired: wrong number of options, repeated options, an answer that is not one of
// the options (or is a position), empty text, "all of the above", a repeated question
const messy = { topics: [topic('Mix', [q('ok 1'), q('three', ['a', 'b', 'c']), q('same', ['a', 'A', 'c', 'd']), q('range', undefined, 'e'), q('index', undefined, 1),
  q(''), q('all', ['a', 'b', 'c', 'All of the above']), q('ok 1'), q('ok 2'), q('ok 3'), q('ok 4'), q('ok 5'), q('<script>alert(1)</script>')])] };
const kept = clean(messy, 'T').bank.map(x => x.q);
assert.deepEqual(kept, ['ok 1', 'ok 2', 'ok 3', 'ok 4', 'ok 5', '‹script›alert(1)‹/script›']);
// too little, or not the shape at all: an error a person can read, never a broken kit
for (const bad of ['not json', '{}', { topics: 'x' }, { topics: [topic('Thin', [q('only one')])] }, null])
  assert.throws(() => clean(bad, 'T'), /format|Not enough/);
// limits hold whatever comes back
const flood = { topics: [...Array(20)].map((_, i) => topic('T' + i, [...Array(30)].map((_, j) => q(`q ${i} ${j}`)), { points: Array(40).fill('p'.repeat(999)) })) };
const capped = clean(flood, 'x'.repeat(500));
assert.equal(Object.keys(capped.topics).length, LIMITS.topics); assert.equal(capped.bank.length, LIMITS.topics * LIMITS.questions);
assert.ok(capped.title.length <= LIMITS.name && capped.notes.every(n => n.points.length <= LIMITS.points && n.points.every(p => p.length <= LIMITS.line)));
assert.ok(messages('T', 'x'.repeat(99999))[1].content.length < LIMITS.text + 200);
console.log('draft gate: all checks passed');

if (process.argv.includes('--ollama')) {
  const rest = process.argv.slice(process.argv.indexOf('--ollama') + 1), model = rest[0] || 'nemotron-3-nano:4b';
  const text = rest[1] && rest[1] !== '-' ? readFileSync(rest[1], 'utf8') : 'Photosynthesis happens in the chloroplasts of plant cells. Chlorophyll absorbs light energy. Carbon dioxide and water are turned into glucose and oxygen. ' +
    'The word equation is carbon dioxide + water -> glucose + oxygen. Light intensity, carbon dioxide concentration and temperature are limiting factors. ' +
    'Respiration releases energy from glucose in the mitochondria. Aerobic respiration uses oxygen and makes carbon dioxide and water. Anaerobic respiration in muscles makes lactic acid. ' +
    'In yeast, anaerobic respiration is called fermentation and makes ethanol and carbon dioxide. Aerobic respiration releases much more energy than anaerobic respiration. ' +
    'Diffusion is the spreading of particles from a high concentration to a low concentration. Osmosis is the diffusion of water across a partially permeable membrane. ' +
    'Active transport moves substances against a concentration gradient and needs energy from respiration. Root hair cells take in mineral ions by active transport.';
  const t0 = Date.now();
  const r = await fetch('http://127.0.0.1:11434/v1/chat/completions', { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model, messages: messages('Test notes', text), response_format: SCHEMA, temperature: 0.3, max_tokens: 6000, reasoning_effort: 'none' }) });
  const raw = (await r.json()).choices[0].message.content;
  try { const k = clean(raw, 'Test notes');
    console.log(`${model}: ${((Date.now() - t0) / 1000).toFixed(1)} s, ${Object.keys(k.topics).length} topics, ${k.notes.reduce((n, x) => n + x.points.length, 0)} points, ${k.cards.length} cards, ${k.bank.length} questions kept`);
    if (rest[2]) { const { writeFileSync } = await import('node:fs'); writeFileSync(rest[2], JSON.stringify(k)); } else console.log(JSON.stringify(k, null, 1).slice(0, 3500));
  } catch (e) { console.log('gate refused it:', e.message, '\n', String(raw).slice(0, 800)); }
}
