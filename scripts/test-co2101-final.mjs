// Checks the CO2101 final exam kit. Every calculated answer is worked out again here by a different method
// (schedules are run one time unit at a time, addresses by repeated subtraction, and so on).
//   node scripts/test-co2101-final.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {posix as path} from 'node:path';
const read=f=>readFileSync(f,'utf8');
const K=new Function([read('engine.js'),read('co2101/kit.js'),read('co2101-final/kit.js'),
  'return {KIT,TOPICS,SECTION_TOPIC,BANK,CARDS,GENS,FILLGENS,genFill,buildPaper,paperAt,mark,strip,mockSize,fcfs,stcf,rr,stats,mean}'].join('\n'))();
const {BANK,TOPICS,GENS}=K, OS=['proc','sched','mem','fs','conc','shell'];

// 1. the bank
const seen=new Set();
for(const q of BANK){ const at=q.q.slice(0,60), key=q.q+(q.sql||q.code||'')+(q.pairs||'');
  assert.ok(TOPICS[q.topic],at); assert.ok(q.why?.length>10,'why: '+at); assert.ok(!seen.has(key),'duplicate: '+at); seen.add(key);
  if(q.opts) assert.equal(new Set(q.opts).size,q.opts.length,at);
  if(q.t==='mc') assert.ok(q.opts[q.a]!==undefined,at);
  if(q.t==='multi') assert.ok(q.a.length>=2&&q.a.length<q.opts.length,at);
  if(q.t==='fill'){ assert.equal(q.code.split('___').length-1,q.a.length,at); assert.ok(q.a.flat().every(v=>v===v.toLowerCase()),at) }
  if(q.t==='match') assert.equal(new Set(q.pairs.map(p=>p[1])).size,q.pairs.length,at) }
for(const t of OS) assert.ok(BANK.filter(q=>q.topic===t).length>=12,t);
for(const c of K.CARDS) assert.ok(TOPICS[c[0]]&&c[1]&&c[2]);
assert.deepEqual(Object.values(K.SECTION_TOPIC),OS);
assert.deepEqual(K.KIT.weeks.flatMap(w=>w[1]).sort(),Object.keys(TOPICS).sort(),'every topic is in one week');

// 2. schedules, one tick at a time
function ticks(js,name,q){ const left=Object.fromEntries(js.map(j=>[j.n,j.need])), out=[], queue=[]; let cur=null, used=0;
  for(let t=0;Object.values(left).some(Boolean);t++){
    const came=js.filter(j=>j.at===t).map(j=>j.n).sort(); queue.push(...came);
    if(name==='Round Robin'){ if(cur&&(!left[cur]||used===q)){ if(left[cur]) queue.push(cur); cur=null } if(!cur){ cur=queue.shift()||null; used=0 } used++ }
    else if(name==='FCFS'){ if(!cur||!left[cur]) cur=queue.shift()||null }
    else { const r=js.filter(j=>j.at<=t&&left[j.n]).sort((a,b)=>left[a.n]-left[b.n]||(b.n===cur)-(a.n===cur)||a.at-b.at||(a.n<b.n?-1:1)); cur=r[0]?.n||null }
    out.push(cur); if(cur) left[cur]-- }
  return out }
const again=(js,name,q)=>{ const o=ticks(js,name,q); return js.map(j=>({n:j.n,tat:o.lastIndexOf(j.n)+1-j.at,resp:o.indexOf(j.n)-j.at,done:o.lastIndexOf(j.n)+1})) };
const jobs=(...a)=>a.map(([at,need],i)=>({n:'ABC'[i],at,need})), avg=(js,tl,k)=>+K.mean(K.stats(js,tl).map(s=>s[k])).toFixed(2);
// known results for textbook-size cases
{ const js=jobs([0,100],[10,10],[10,10]); assert.equal(avg(js,K.fcfs(js),'tat'),103.33); assert.equal(avg(js,K.stcf(js),'tat'),50) }
{ const js=jobs([0,5],[0,5],[0,5]); assert.equal(avg(js,K.stcf(js),'tat'),10); assert.equal(avg(js,K.rr(js,1),'tat'),14); assert.equal(avg(js,K.rr(js,1),'resp'),1) }
// the module's own practice questions: the published averages (turnaround, response), for the same tie rules
for(const [at,need,f,q,tat,resp] of [[[0,3,6],[5,3,1],K.stcf,0,4,.67],[[0,3,6],[5,3,1],K.fcfs,0,4.33,1.33],[[0,3,6],[5,3,1],K.rr,2,5,.67],
  [[0,1,4,5,14],[4,9,4,2,4],K.stcf,0,7.6],[[0,1,4,5,14],[4,9,4,2,4],K.fcfs,0,10.4],[[0,2,4],[4,6,3],K.rr,1,8.33,.33],[[0,2,4],[4,6,3],K.fcfs,0,7,2.67]]){
  const js=at.map((a,i)=>({n:'P'+(i+1),at:a,need:need[i]})), tl=f(js,q); assert.equal(avg(js,tl,'tat'),tat); if(resp!==undefined) assert.equal(avg(js,tl,'resp'),resp) }
const near=(a,b,m)=>assert.ok(Math.abs(a-b)<1e-9,`${m}: ${a} against ${b}`);

// 3. every generated answer, a second way
const bin=(n,w)=>n.toString(2).padStart(w,'0'), lg=n=>bin(n,1).length-1;
const split=(va,size)=>{ let p=0; while(va>=size){va-=size;p++} return [p,va] };
const CHECK={
  sched:c=>near(again(c.js,c.name,c.q).reduce((s,x)=>s+x[c.what==='turnaround'?'tat':'resp'],0)/c.js.length,c.ans,c.name),
  done:c=>assert.equal(again(c.js,c.name,c.q).find(x=>x.n===c.n).done,c.ans), at:c=>assert.equal(ticks(c.js,c.name,c.q)[c.t],c.ans),
  metric:c=>assert.equal(c.ans+c.at,c.tat?c.done:c.first),
  mlfq:c=>{ let l=0,u=0; for(let t=0;t<c.t;t++){ if(++u===c.slice&&l<2){l++;u=0} } assert.ok(c.ans.startsWith(['Q2','Q1','Q0'][l])) },
  pa:c=>{ const [p,o]=split(c.va,c.size), w=lg(c.size); assert.equal(parseInt(bin(c.pt[p],1)+bin(o,w),2),c.ans) },
  vpn:c=>assert.equal(split(c.va,c.size)[0],c.ans), off:c=>assert.equal(split(c.va,c.size)[1],c.ans),
  back:c=>{ const hits=[]; for(let va=0;va<c.pt.length*c.size;va++){ const [p,o]=split(va,c.size); if(c.pt[p]*c.size+o===c.pa) hits.push(va) } assert.deepEqual(hits,[c.ans]) },
  bits:c=>assert.equal(c.off?c.ans:c.bits-c.ans,lg(c.size)), pages:c=>assert.equal(c.ans*c.size,c.va), pfn:c=>assert.equal(2**c.ans*c.size,2**c.m),
  waste:c=>{ assert.ok(c.ans>=0&&c.ans<c.size); assert.equal((c.need+c.ans)%c.size,0) }, fault:c=>assert.equal(c.kinds[split(c.va,c.size)[0]],c.ans),
  blocks:c=>assert.ok(c.ans*c.size>=c.bytes&&(c.ans-1)*c.size<c.bytes), offset:c=>assert.equal(c.ans-c.a,c.b),
  chmod:c=>assert.equal([...c.d].map(d=>bin(+d,3)).join(''),c.ans.replace(/[rwx]/g,'1').replace(/-/g,'0')),
  fork:c=>{ let n=1; for(let i=0;i<c.n;i++) n+=n; assert.equal(n,c.ans) }, forkprint:c=>{ let procs=1, lines=0; for(let i=0;i<c.a;i++) lines+=procs; for(let i=0;i<c.f;i++) procs*=2; for(let i=0;i<c.b;i++) lines+=procs; assert.equal(lines,c.ans) },
  forkvar:c=>{ const mem={parent:{x:c.v}}; mem.child={...mem.parent}; if(c.set) mem.child.x=c.kid; else mem.child.x+=c.d; assert.equal(mem[c.parent?'parent':'child'].x,c.ans) },
  redir:c=>{ let file=''; c.w.forEach((x,i)=>{ if(c.op[i]==='>') file=''; file+=x+'\n' }); assert.equal(file.trim().split('\n').join(', '),c.ans) },
  cd:c=>assert.equal(path.resolve('/'+c.p.join('/'),'../'.repeat(c.up)+c.into),c.ans),
  argcount:c=>{ let n=0; const v={}; for(const x of c.w) v[++n]=x; assert.equal(`${v[c.i]}${c.sep}${n}`,c.ans) },
  sizes:c=>{ const bits=n=>{ let b=0; while(n>1){n/=2;b++} return b }; assert.equal([c.va/c.size,c.ram/c.size,bits(c.va),bits(c.ram),bits(c.va/c.size),bits(c.ram/c.size)][c.kind],c.ans) },
  fd:c=>{ const used=[1,1,1]; let got; for(const o of c.ops) if(o==='o'){ got=[...used,0].findIndex(x=>!x); used[got]=1 } else used[o]=0; assert.equal(got,c.ans) },
  wait:c=>assert.equal(c.cpu*1e9*(c.ms/1000)/1e6,c.ans),
  states:c=>assert.equal(['Running','Waiting','Ready','Running','Ready'][c.n-1],c.ans),
  race:c=>{ let x=c.x0; const r={}; for(const [t,op] of c.ops) if(op==='read') r[t]=x; else if(op==='add') r[t]+=c.add[t]; else x=r[t]; assert.equal(x,c.ans) },
  locked:c=>{ let n=0; for(let i=0;i<c.t;i++) n+=c.n; assert.equal(n,c.ans) },
  tickets:c=>{ let left=c.total,none=0; for(let i=0;i<c.tries;i++) left?left--:none++; assert.equal(none,c.ans) },
  sem:c=>{ let v=c.v-c.w+c.s; assert.equal(Math.max(0,-v),c.ans) },
  args:c=>assert.equal(c.count?String(c.words.length):c.words[c.i-1],c.ans), loop:c=>assert.equal((c.a+c.b)*(c.b-c.a+1)/2,c.ans),
  arith:c=>{ const [d,m]=split(c.x,c.y); assert.equal(c.op==='/'?d:m,c.ans) }};
let made=0; const used=new Set();
GENS.forEach(([topic,make],gi)=>{ if(!OS.includes(topic)) return; let n=0;
  for(let i=0;i<1000;i++){ const q=make(); if(!q) continue; const at=`generator ${gi} (${topic}): ${q.q}`;
    if(new Set(q.opts).size!==q.opts.length) continue; n++; made++;
    assert.ok(q.a>=0&&q.a<q.opts.length,at); assert.ok(!/NaN|undefined|Infinity|null/.test(JSON.stringify([q.q,q.sql||'',q.opts,q.why])),at);
    CHECK[q.chk.k](q.chk); used.add(q.chk.k);
    if(typeof q.chk.ans==='number'){ assert.ok(Math.abs(+q.opts[q.a]-q.chk.ans)<.0051,at); assert.ok(q.typed.every(v=>Math.abs(+v-q.chk.ans)<.0061),at) } 
    else if(q.typed) assert.ok(q.typed.includes(q.opts[q.a]),at) }
  assert.ok(n>250,`generator ${gi} (${topic}) gives up too often: ${n}/1000`) });
assert.deepEqual([...used].sort(),Object.keys(CHECK).sort(),'every kind of question was seen');
for(const f of K.FILLGENS){ const q=K.genFill(f); assert.equal(q.code.split('___').length-1,q.a.length); assert.equal(K.mark(q,{vals:q.show}),1) }

// 4. the mock: Section A is 20 choice questions, Section B is applied, and the sizes match what the button promises
for(const lvl of ['easy','normal','hard','nightmare']) for(const full of [true,false]) for(let i=0;i<20;i++){ const p=K.paperAt(full,lvl);
  assert.equal(p.length,K.mockSize()[full?0:2],lvl); assert.equal(new Set(p.map(q=>q.q+(q.sql||q.code||''))).size,p.length,'repeat in a paper');
  if(lvl==='normal'){ const A=p.slice(0,full?20:10), B=p.slice(A.length); assert.ok(A.every(q=>q.t==='mc'||q.t==='multi'));
    assert.ok(B.filter(q=>q.t==='fill').length>=B.length*.7,'Section B is mostly typed: '+B.filter(q=>q.t==='fill').length); assert.ok(B.some(q=>q.topic==='frag')&&B.some(q=>q.topic==='sock')) }
  p.forEach(q=>{ const s=K.strip(q); assert.ok(!('a' in s)&&!('why' in s)) }) }
// 5. the home page loads the file with only three helpers from the engine
{ const H=new Function('shuf','pick','rnd',read('co2101/kit.js')+'\n'+read('co2101-final/kit.js')+'\nreturn {TOPICS,BANK}')(a=>a,a=>a[0],a=>a); assert.equal(H.BANK.length,BANK.length) }
console.log(`co2101-final: ${BANK.length} bank questions (${BANK.filter(q=>OS.includes(q.topic)).length} on operating systems), ${K.CARDS.length} cards, ${GENS.length} generators, ${made} generated answers re-worked: all checks passed`);
