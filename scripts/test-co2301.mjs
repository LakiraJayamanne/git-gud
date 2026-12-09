// node scripts/test-co2301.mjs : the CO2301 kit's bank is well formed, and every calculated answer agrees with the
// lecture's worked examples and with a second way of working it out.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const K=new Function(readFileSync('engine.js','utf8')+'\n'+readFileSync('co2301/kit.js','utf8')+'\nreturn {KIT,TOPICS,BANK,CARDS,GENS,genFrom,cpm,pathsOf,position,pct,staffCost,buildPaper,paperAt,mark,norm}')();
const seen=new Set();
for(const q of K.BANK){ assert.ok(K.TOPICS[q.topic],q.q); assert.ok(!seen.has(q.q+(q.sql||'')),'duplicate: '+q.q); seen.add(q.q+(q.sql||'')); assert.ok(q.why,q.q);
  if(q.t==='mc'){ assert.ok(q.opts.length>=3&&q.a>=0&&q.a<q.opts.length,q.q); assert.equal(new Set(q.opts).size,q.opts.length,q.q) }
  if(q.t==='multi'){ assert.ok(q.a.length>=1&&q.a.every(i=>i<q.opts.length),q.q); assert.equal(new Set(q.opts).size,q.opts.length,q.q) }
  if(q.t==='match'){ assert.equal(new Set(q.pairs.map(p=>p[1])).size,q.pairs.length,q.q); assert.equal(new Set(q.pairs.map(p=>p[0])).size,q.pairs.length,q.q) } }
for(const c of K.CARDS) assert.ok(K.TOPICS[c[0]]&&c[1]&&c[2],c[1]);
// Lecture 7's worked example: 22 weeks, critical path A-C-E, B and D have 2 weeks of float
const ex=K.cpm({A:[],B:[],C:['A'],D:['A','B'],E:['C','D']},{A:6,B:8,C:11,D:7,E:5});
assert.equal(ex.end,22); assert.deepEqual(ex.critical,['A','C','E']); assert.deepEqual([ex.r.B.float,ex.r.D.float,ex.r.D.ls,ex.r.B.lf],[2,2,10,10]);
// Lecture 9's worked example: EV 187,500, PV 240,000, SV% -21.88, CV% -18.93; and its three position examples
assert.equal(300/480*300000,187500); assert.equal(K.pct(100*(187500-240000)/240000),'−21.88%'); assert.equal(K.pct(100*(187500-223000)/187500),'−18.93%');
assert.equal(K.position(5000,6000,6000),'Ahead of schedule and on budget'); assert.equal(K.position(5000,5000,6000),'On schedule and over budget'); assert.equal(K.position(5000,7000,6000),'Ahead of schedule and under budget');
// every generator, 300 times: the marked option is re-worked a second way (critical path by listing every path)
let n=0;
K.GENS.forEach((g,gi)=>{ for(let i=0;i<300;i++){ const q=K.genFrom(g), c=q.chk, right=q.opts[q.a]; n++;
  assert.equal(q.opts.length,4); assert.equal(new Set(q.opts).size,4);
  if(c.net){ const len=p=>p.reduce((s,k)=>s+c.t[k],0), paths=K.pathsOf(c.net), end=Math.max(...paths.map(len)), through=k=>Math.max(...paths.filter(p=>p.includes(k)).map(len));
    const before=k=>Math.max(0,...paths.filter(p=>p.includes(k)).map(p=>len(p.slice(0,p.indexOf(k)))));
    const want={end:()=>end, crit:()=>paths.find(p=>len(p)===end).join(' → '), float:()=>end-through(c.act), es:()=>before(c.act), ls:()=>before(c.act)+end-through(c.act)}[c.k]();
    assert.equal(right,String(want),`generator ${gi} ${c.k}`); assert.equal(c.ans,want) }
  else if(c.e){ const e=c.e, ev=e.done/e.n*e.bac, pv=e.bac*e.day/e.days, m=v=>(v<0?'−':'')+'£'+Math.abs(v).toLocaleString('en-GB');
    const want={ev:()=>m(ev), pv:()=>m(pv), sv:()=>m(ev-pv), cv:()=>m(ev-e.ac), svp:()=>K.pct(100*(ev-pv)/pv), cvp:()=>K.pct(100*(ev-e.ac)/ev)}[c.k]();
    assert.equal(right,want,`generator ${gi} ${c.k}`) }
  else if(c.k==='sum'){ const v=c.parts.reduce((a,b)=>a+b,0); assert.equal(v,c.ans); assert.equal(right,(v<0?'−':'')+'£'+Math.abs(v).toLocaleString('en-GB')) }
  else if(c.k==='ratio'){ assert.equal(100*c.num/c.den,c.ans); assert.equal(right,c.ans+'%') }
  else if(c.k==='staff'){ const s=c.s, perMonth=(s.pm*s.pf/100+s.n*s.eng*s.ef/100)/12;   // second way: a monthly rate times the months
    assert.ok(Math.abs(perMonth*s.months-c.ans)<0.01,'staff'); assert.equal(right,'£'+c.ans.toLocaleString('en-GB')) }
  else assert.equal(right,(c.ev>c.pv?'Ahead of':'Behind')+' schedule and '+(c.ev>c.ac?'under':'over')+' budget') } });
// Lecture 2's two staffing examples
assert.equal(K.staffCost(75000,75,2,45000,80,9),96187.5); assert.equal(K.staffCost(70000,80,3,40000,90,18),246000);
// every typed answer set contains the option that is marked right, so typing what the choice version shows is accepted
K.GENS.forEach((g,gi)=>{ for(let i=0;i<60;i++){ const q=K.genFrom(g); if(q.typed) assert.ok(q.typed.map(K.norm).includes(K.norm(q.opts[q.a])),`generator ${gi} typed: ${q.opts[q.a]} not in ${q.typed}`) } });
K.BANK.filter(q=>q.typed).forEach(q=>assert.ok(q.typed.map(K.norm).includes(K.norm(q.opts[q.a])),'typed: '+q.q));
// Hard and Nightmare: sums are typed, the hard pile is drawn first; Easy leaves the hard pile out when it can
for(const lvl of ['hard','nightmare']){ const p=K.paperAt(true,lvl); assert.equal(p.length,30); assert.ok(p.filter(q=>q.t==='fill').length>=5,lvl+' has typed sums'); assert.ok(p.filter(q=>q.hard).length>=15,lvl+' draws the hard pile') }
assert.equal(K.paperAt(true,'easy').filter(q=>q.hard&&!q.chk).length,0,'easy leaves out the hard pile');
for(const lvl of ['easy','normal']) for(let i=0;i<20;i++) assert.ok(K.paperAt(i%2===0,lvl).every(q=>q.t==='mc'),lvl+' is all multiple choice');
{ const q=K.paperAt(true,'nightmare').find(q=>q.t==='fill'); assert.equal(K.mark(q,{vals:[q.show[0]]}),1); assert.equal(K.mark(q,{vals:['definitely wrong']}),0) }
for(let i=0;i<50;i++){ assert.equal(K.buildPaper(true).length,30); assert.equal(K.buildPaper(false).length,15) }
console.log(`co2301 kit: ${K.BANK.length} bank questions, ${K.CARDS.length} cards, ${K.GENS.length} generators (${n} generated questions checked), all checks passed`);
