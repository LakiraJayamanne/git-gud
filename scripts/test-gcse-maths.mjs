// node scripts/test-gcse-maths.mjs : the GCSE maths kit's bank is well formed, and every generated answer is
// worked out a second way (brute force, enumeration or plain arithmetic) and must agree with the marked option.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const K=new Function(readFileSync('engine.js','utf8')+'\n'+readFileSync('gcse-maths/kit.js','utf8')+'\nreturn {KIT,TOPICS,BANK,CARDS,GENS,genFrom,buildPaper}')();

const seen=new Set();
for(const q of K.BANK){ assert.ok(K.TOPICS[q.topic],q.q); assert.ok(!seen.has(q.q),'duplicate: '+q.q); seen.add(q.q); assert.ok(q.why,q.q);
  if(q.t==='mc'){ assert.ok(q.opts.length>=3&&q.a>=0&&q.a<q.opts.length,q.q); assert.equal(new Set(q.opts).size,q.opts.length,q.q) }
  if(q.t==='multi'){ assert.ok(q.a.length>=1&&q.a.every(i=>i<q.opts.length),q.q); assert.equal(new Set(q.opts).size,q.opts.length,q.q) }
  if(q.t==='match'){ assert.equal(new Set(q.pairs.map(p=>p[1])).size,q.pairs.length,q.q); assert.equal(new Set(q.pairs.map(p=>p[0])).size,q.pairs.length,q.q) } }
for(const c of K.CARDS) assert.ok(K.TOPICS[c[0]]&&c[1]&&c[2],c[1]);
for(const t of Object.keys(K.TOPICS)){ assert.ok(K.BANK.filter(q=>q.topic===t).length>=3,'bank too thin for '+t); assert.ok(K.GENS.some(g=>g[0]===t),'no generator for '+t) }

// helpers for the second working
const num=s=>Number(String(s).replace(/−/g,'-').replace(/[^0-9.\-]/g,''));          // "−£1,200.50 cm" -> -1200.5
const frac=s=>{ const [n,d]=String(s).replace(/−/g,'-').split('/').map(Number); return d?n/d:n };
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
const expr=(s,v,x)=>Function(v,'return '+s.replace(/−/g,'-').replace(/x²/g,'x*x').replace(/\)\(/g,')*(').replace(/(\d)\s*([a-z(])/g,'$1*$2').replace(/-([a-z])/g,'-1*$1'))(x);
const near=(a,b,tol=1e-9)=>Math.abs(a-b)<=tol;
const SUPS='⁰¹²³⁴⁵⁶⁷⁸⁹', unsup=s=>Number([...s].map(c=>c==='⁻'?'-':SUPS.includes(c)?SUPS.indexOf(c):'').join(''));

const second={
  fracOf:c=>c.amt/c.d*c.n, pctOf:c=>c.amt*c.p/100, pctChange:c=>c.price+(c.up?1:-1)*c.price*c.p/100,
  reverse:c=>{ const hits=[]; for(let o=1;o<=5000;o++) if(near(o*(100+(c.up?c.p:-c.p))/100,c.now)) hits.push(o); assert.equal(hits.length,1); return hits[0] },
  lcm:c=>{ for(let k=1;;k++) if(k%c.x===0&&k%c.y===0) return k }, hcf:c=>{ for(let k=Math.min(c.x,c.y);;k--) if(c.x%k===0&&c.y%k===0) return k },
  eval:c=>Function('return '+c.e.replace(/--/g,'- -'))(),
  sfBig:c=>Number(c.N.toPrecision(c.n)),
  index:c=>{ const got=c.f===0?c.m+c.n:c.f===1?c.m-c.n:c.m*c.n; assert.equal(c.f===0?2**c.m*2**c.n:c.f===1?2**c.m/2**c.n:(2**c.m)**c.n,2**got); return got },
  solve:c=>{ const hits=[]; for(let x=-60;x<=60;x++) if(c.l[0]*x+c.l[1]===c.r[0]*x+c.r[1]) hits.push(x); assert.equal(hits.length,1); return hits[0] },
  grad:c=>(c.y2-c.y1)/(c.x2-c.x1),
  simul:c=>{ const hits=[]; for(let x=-30;x<=30;x++) for(let y=-30;y<=30;y++) if(c.a1*x+c.b1*y===c.c1&&c.a2*x+c.b2*y===c.c2) hits.push(x); assert.equal(hits.length,1); return hits[0] },
  share:c=>c.total/(c.a+c.b)*(c.first?c.a:c.b), ratioPart:c=>c.tot?c.unit*(c.a+c.b):c.unit*c.b,
  dist:c=>c.speed*(c.h*60+c.min)/60, recipe:c=>c.q/c.n*c.m,
  compound:c=>{ let v=c.P; for(let i=0;i<c.n;i++) v+=v*c.r/100; return +v.toFixed(2) },
  pctOfChange:c=>Math.abs(c.now-c.old)/c.old*100, mass:c=>c.d*c.v, density:c=>c.m/c.v,
  tri:c=>c.b*c.h/2, trap:c=>c.a*c.h+(c.b-c.a)*c.h/2, pyth:c=>Math.hypot(c.a,c.b), pythShort:c=>Math.sqrt(c.c**2-c.b**2),
  tri3:c=>180-c.a-c.b, isos:c=>{ assert.equal(c.apex+2*c.base,180); return c.give?c.base:c.apex },
  intSum:c=>180*c.n-360, ext:c=>360/c.n, int:c=>(180*c.n-360)/c.n,
  cuboid:c=>c.l*c.w*c.h, prism:c=>c.b*c.h*c.L/2,
  trig:c=>{ const t=c.th*Math.PI/180, o=c.f===2?c.s*Math.tan(t):c.s*Math.sin(t), a=c.f===2?c.s:c.s*Math.cos(t);   // build the whole triangle, then read off the side
    assert.ok(near(Math.atan2(o,a)*180/Math.PI,c.th,1e-6)); return +(c.f===1?a:o).toFixed(1) },
  notP:c=>100-c.a-c.b, expect:c=>c.N*c.p/100,
  avg:c=>{ const s=[...c.xs].sort((a,b)=>a-b), n=s.length; return c.f===0?s.reduce((a,b)=>a+b,0)/n:c.f===1?(s[Math.floor((n-1)/2)]+s[Math.ceil((n-1)/2)])/2:s[n-1]-s[0] },
  freqMean:c=>{ const all=c.vs.flatMap((v,i)=>Array(c.fs[i]).fill(v)); return all.reduce((a,b)=>a+b,0)/all.length },
  missing:c=>{ for(let m=-100;m<=200;m++) if(near([...c.known,m].reduce((a,b)=>a+b,0)/c.n,c.mean)) return m },
};
// answers that are text: the marked option is checked against the numbers behind it
const text={
  std:(c,right)=>{ const want=Number(`${c.d1}.${c.d2}e${c.e}`); if(right.includes('×')){ const [front,pow]=right.split(' × 10'); assert.ok(+front>=1&&+front<10); assert.ok(near(+front*10**unsup(pow),want,want*1e-9)) } else assert.ok(near(num(right),want,want*1e-9)); assert.ok(near(num(c.plain),want,want*1e-9)) },
  fracAdd:(c,right)=>{ assert.ok(near(frac(right),c.a/c.b+(c.sub?-1:1)*c.c/c.d)); const [n,d]=right.split('/').map(Number); if(d) assert.equal(gcd(n,d),1,'not simplest: '+right) },
  sfSmall:(c,right)=>assert.ok(near(Number(right),Number((c.D/1e5).toPrecision(c.n)))),
  expand:(c,right)=>{ for(const x of [-3,2,7]) assert.ok(near(expr(right,'x',x),(x+c.a)*(x+c.b))) },
  factor:(c,right)=>{ for(const x of [-3,2,7]) assert.ok(near(expr(right,'x',x),x*x+(c.a+c.b)*x+c.a*c.b)) },
  expand2:(c,right)=>{ for(const x of [-3,2,7]) assert.ok(near(expr(right,'x',x),c.a*(x+c.b)+c.c*(x+c.d))) },
  nth:(c,right)=>{ for(const n of [1,2,3,4,9]) assert.ok(near(expr(right.replace(/n/g,'x'),'x',n),c.t1+(n-1)*c.d)) },
  ineq:(c,right)=>{ const [,op,k]=right.match(/^x ([<>]) (.+)$/), kk=num(k); for(let x=-40;x<=40;x+=.5){ const truth=c.lt?c.a*x+c.b<c.c:c.a*x+c.b>c.c; if(x!==kk) assert.equal(op==='<'?x<kk:x>kk,truth,`${right} at x=${x}`) } },
  circle:(c,right)=>assert.equal(num(right.split('π')[0]),c.area?c.r*c.r:2*c.r),
  cyl:(c,right)=>assert.equal(num(right.split('π')[0]),c.r*c.r*c.h),
  withRep:(c,right)=>{ const bag=[...Array(c.r).fill('r'),...Array(c.b).fill('b')]; let hit=0, all=0; for(const x of bag) for(const y of bag){ all++; if(x==='r'&&y===(c.both?'r':'b')) hit++ } assert.ok(near(frac(right),hit/all)) },
  noRep:(c,right)=>{ const bag=[...Array(c.r).fill('r'),...Array(c.b).fill('b')]; let hit=0, all=0; bag.forEach((x,i)=>bag.forEach((y,j)=>{ if(i===j) return; all++; if(x==='r'&&y==='r') hit++ })); assert.ok(near(frac(right),hit/all)) },
};

let n=0; const kinds=new Set();
K.GENS.forEach((g,gi)=>{ for(let i=0;i<1500;i++){ const q=K.genFrom(g), c=q.chk, right=q.opts[q.a], where=`generator ${gi} (${c?.k}): ${q.q} ${q.sql||''}`; n++;
  assert.ok(c&&c.k,where); kinds.add(c.k);
  assert.equal(q.opts.length,4,where); assert.equal(new Set(q.opts).size,4,where); assert.ok(K.TOPICS[q.topic]&&q.why,where);
  for(const s of [q.q,q.why,q.sql||'',...q.opts]) assert.ok(!/NaN|undefined|Infinity|null|\[object/.test(s),where+' -> '+s);
  if(q.typed) assert.ok(q.typed.length&&q.typed.every(t=>typeof t==='string'&&t.length),where);
  if(text[c.k]){ text[c.k](c,right); assert.equal(right,c.ans,where) }
  else{ assert.ok(second[c.k],'no second working for '+c.k); const want=second[c.k](c);
    assert.ok(near(want,c.ans,1e-6),`${where}: kit says ${c.ans}, second working says ${want}`);
    const shown=c.k==='notP'?num(right)*100:c.k==='index'?unsup(right.replace(/^\d+/,'')):num(right);
    assert.ok(near(shown,c.ans,c.k==='trig'||c.k==='compound'?.0051:1e-6),`${where}: marked option ${right} is not ${c.ans}`) }
  // no wrong option may also be right
  if(!text[c.k]) q.opts.forEach((o,k)=>{ if(k!==q.a) assert.notEqual(o,right,where) });
}});
for(const full of [true,false]) for(let i=0;i<40;i++){ const p=K.buildPaper(full); assert.equal(p.length,full?30:15); assert.equal(new Set(p.map(q=>q.q+'|'+(q.sql||''))).size,p.length,'repeat in a paper') }
console.log(`gcse-maths kit: ${K.BANK.length} bank questions, ${K.CARDS.length} cards, ${K.GENS.length} generators (${kinds.size} kinds of question, ${n} generated questions re-worked), all checks passed`);
