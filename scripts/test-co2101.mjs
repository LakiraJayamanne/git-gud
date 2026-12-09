// Checks the CO2101 kit: every bank question is well formed, the fragmentation code reproduces the worked
// examples in the module's slides, every generator gives one right answer among distinct options, and the
// mock paper has the promised shape. Run from the repo root:
//   node scripts/test-co2101.mjs            (add --dump FILE to write generated questions for check_co2101.py)
import assert from 'node:assert/strict';
import {readFileSync, writeFileSync} from 'node:fs';
const src=readFileSync('engine.js','utf8')+'\n'+readFileSync('co2101/kit.js','utf8')+
  '\nreturn {KIT,TOPICS,SECTION_TOPIC,BANK,CARDS,GENS,FILLGENS,gen,genFill,fragment,whole,maxData,buildPaper,paperAt,mark,strip};';
const K=new Function(src)(), {BANK,TOPICS,GENS,fragment,whole,maxData}=K;

// 1. the bank
const seen=new Set();
for(const q of BANK){
  const at=q.q.slice(0,60);
  assert.ok(TOPICS[q.topic],'unknown topic: '+at); assert.ok(q.why&&q.why.length>10,'no explanation: '+at);
  assert.ok(!seen.has(q.q+(q.sql||q.code||'')),'duplicate: '+at); seen.add(q.q+(q.sql||q.code||''));
  if(q.t==='mc'){ assert.ok(q.opts.length>=3&&new Set(q.opts).size===q.opts.length,'options: '+at); assert.ok(Number.isInteger(q.a)&&q.a>=0&&q.a<q.opts.length,'answer: '+at) }
  else if(q.t==='multi'){ assert.ok(new Set(q.opts).size===q.opts.length,'options: '+at); assert.ok(q.a.length>=2&&q.a.length<q.opts.length&&q.a.every(i=>i>=0&&i<q.opts.length)&&new Set(q.a).size===q.a.length,'answers: '+at) }
  else if(q.t==='fill'){ assert.equal(q.code.split('___').length-1,q.a.length,'blanks: '+at); assert.ok(q.a.every(x=>x.every(v=>v===v.toLowerCase())),'fill answers are compared in lower case: '+at) }
  else if(q.t==='match'){ assert.ok(q.pairs.length>=2&&new Set(q.pairs.map(p=>p[0])).size===q.pairs.length&&new Set(q.pairs.map(p=>p[1])).size===q.pairs.length,'pairs: '+at) }
  else assert.fail('type: '+at);
}
const per=t=>BANK.filter(q=>q.topic===t).length;
for(const t of Object.keys(TOPICS)) assert.ok(per(t)>=6,`topic ${t} has only ${per(t)} questions`);
for(const c of K.CARDS) assert.ok(TOPICS[c[0]]&&c[1]&&c[2],'card: '+c[1]);
assert.deepEqual(Object.values(K.SECTION_TOPIC),Object.keys(TOPICS),'one notes section per topic, in order');

// 2. fragmentation against the module's own worked examples
const rows=fr=>fr.map(f=>[f.data,f.data+20,f.off/8,f.mf]);
assert.equal(maxData(1000),976); assert.equal(maxData(2000),1976); assert.equal(maxData(1200),1176);
assert.deepEqual(rows(fragment(whole(3000),1000)),[[976,996,0,1],[976,996,122,1],[976,996,244,1],[72,92,366,0]],'MTU practice question 1');
assert.deepEqual(rows(fragment(whole(3000),2000)),[[1976,1996,0,1],[1024,1044,247,0]],'worked example, first network');
assert.deepEqual(rows(fragment(fragment(whole(3000),2000),1200)),[[1176,1196,0,1],[800,820,147,1],[1024,1044,247,0]],'worked example, second network');
assert.deepEqual(rows(fragment(whole(4000),2000)),[[1976,1996,0,1],[1976,1996,247,1],[48,68,494,0]],'MTU practice question 2, first network');
assert.deepEqual(rows(fragment(fragment(whole(4000),2000),1200)),[[1176,1196,0,1],[800,820,147,1],[1176,1196,247,1],[800,820,394,1],[48,68,494,0]],'MTU practice question 2, second network');
assert.deepEqual(rows(fragment(whole(500),1500)),[[500,520,0,0]],'a datagram that fits is not fragmented');

// 3. every generator, many times
const dump=[];
GENS.forEach(([topic,make],gi)=>{ let made=0;
  for(let i=0;i<400;i++){ const q=make(); if(!q) continue; made++;
    assert.ok(TOPICS[topic]&&q.q&&q.why&&q.chk,`generator ${gi}: missing a part`);
    if(new Set(q.opts).size!==q.opts.length) continue;                       // gen() throws these away and tries again
    assert.ok(q.opts.length>=3&&q.a>=0&&q.a<q.opts.length,`generator ${gi}: answer out of range`);
    assert.ok(!/NaN|undefined|Infinity/.test(q.q+q.opts.join('|')+q.why+(q.sql||''))&&!/-\d/.test(q.q+q.opts.join('|')+q.why),`generator ${gi}: bad value in "${q.q}" ${q.opts} ${q.why}`);   // (a listing may hold flags like -4)
    dump.push({gi,topic,q:q.q,sql:q.sql||'',opts:q.opts,a:q.a,chk:q.chk}) }
  assert.ok(made>120,`generator ${gi} (${topic}) gives up too often: ${made}/400`) });   // some are picky about having three good wrong options
for(const f of K.FILLGENS){ const q=K.genFill(f); assert.equal(q.code.split('___').length-1,q.a.length); assert.equal(q.show.length,q.a.length);
  q.a.forEach((x,i)=>assert.equal(x[0],q.show[i].toLowerCase())); assert.equal(K.mark(q,{vals:q.show}),1) }

// 4. the mock paper: 50 or 20 questions, in syllabus order, at every difficulty
const order=K.KIT.weeks.map(w=>w[1]), week=q=>order.findIndex(ts=>ts.includes(q.topic));
for(const [full,n] of [[true,50],[false,20]]) for(let i=0;i<30;i++){ const p=K.buildPaper(full);
  assert.equal(p.length,n); assert.ok(p.every((q,k)=>k===0||week(q)>=week(p[k-1])),'paper out of syllabus order');
  assert.equal(new Set(p.map(q=>q.q+(q.sql||q.code||''))).size,n,'a question appears twice in one paper');
  const calc=p.filter(q=>q.chk).length; assert.ok(calc>=(full?12:5),'too few calculation questions: '+calc);
  p.forEach(q=>{ const s=K.strip(q); assert.ok(!('a' in s)&&!('why' in s),'answers must not be sent with a paper') }) }
for(const lvl of ['easy','normal','hard','nightmare']){ const p=K.paperAt(false,lvl); assert.ok(p.length>=10,`${lvl}: ${p.length} questions`);
  p.forEach(q=>{ if(q.t==='mc') assert.ok(q.a>=0&&q.a<q.opts.length); if(q.t==='fill') assert.equal(q.code.split('___').length-1,q.a.length) }) }

const at=process.argv.indexOf('--dump'); if(at>0) writeFileSync(process.argv[at+1],JSON.stringify(dump));
console.log(`co2101 kit: ${BANK.length} bank questions, ${K.CARDS.length} cards, ${GENS.length} generators (${dump.length} generated questions checked), all checks passed`);
