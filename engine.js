// The engine behind every kit. A kit page is: a <main id="v-notes"> written to the standard in kit.css,
// then engine.js, then the kit's own kit.js, then boot(). The kit file defines, as plain globals:
//   KIT     {id, title} plus optional drillName, drillIntro, mockNote, mock(full,{take,gens})
//   TOPICS  {key: 'Topic name'}
//   BANK    questions: {t:'mc'|'multi'|'fill'|'match', topic, q, why, ...} (mc/multi: opts, a; fill: code with ___, a; match: pairs)
//   CARDS   flashcards: [topicKey, front, back]
// and optionally gen(topic), GENS, genFill(), tablesNode(tables) for generated questions, and SECTION_TOPIC
// ({sectionNumber: topicKey}) to put a "quiz yourself" button under each notes section.
const $=(s,r=document)=>r.querySelector(s);
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=a=>a[Math.random()*a.length|0];
const rnd=(lo,hi)=>lo+(Math.random()*(hi-lo+1)|0);
const norm=s=>s.trim().replace(/\s+/g,' ').replace(/;$/,'').toLowerCase();
const sum=a=>a.reduce((x,y)=>x+y,0);
const FORMATS={mc:'Multiple choice',multi:'Multiple answer',fill:'Fill in the blank',match:'Matching'};

const TABS_HTML=`<main id="v-cards" hidden>
  <div class="ctl">
    <select id="ctopic" aria-label="Topic"></select>
    <button class="btn" id="creset">Restart deck</button>
    <span class="statline" id="cstat"></span>
  </div>
  <button class="card" id="card"></button>
  <div class="ctl" style="justify-content:center">
    <button class="btn bad" id="cagain">Again</button>
    <button class="btn good" id="cgot">Got it</button>
  </div>
</main>

<main id="v-quiz" hidden>
  <div class="ctl">
    <select id="qtopic" aria-label="Topic"></select>
    <select id="qfmt" aria-label="Question type">
      <option value="all">All question types</option>
      <option value="mc">Multiple choice</option>
      <option value="multi">Multiple answer</option>
      <option value="fill">Fill in the blank</option>
      <option value="match">Matching</option>
    </select>
    <span class="statline" id="qstat"></span>
  </div>
  <div class="qbox" id="qbox"></div>
</main>

<main id="v-drill" hidden>
  <p class="muted"></p>
  <div class="ctl"><span class="statline" id="dstat"></span></div>
  <div class="qbox" id="dbox"></div>
</main>

<main id="v-mock" hidden>
  <div class="qbox" id="mbox"></div>
</main>`;

function boot(){
const HAS_GEN=typeof gen==='function', HAS_FILL=typeof genFill==='function';
const views=['notes','cards','quiz',...(HAS_GEN?['drill']:[]),'mock'];
const TAB_NAME={notes:'Notes',cards:'Flashcards',quiz:'Quiz',drill:KIT.drillName||'Drill',mock:'Mock test'};
document.body.prepend(el('div','bar',`<div class="bar-in"><span class="brand"><a href="../">git gud</a>${esc(KIT.title)}</span>${views.map((v,i)=>`<button class="tab" data-view="${v}" aria-selected="${i===0}">${TAB_NAME[v]}</button>`).join('')}</div>`));
$('#v-notes').insertAdjacentHTML('afterend',TABS_HTML);
$('#v-drill p').textContent=KIT.drillIntro||'Every question here is freshly generated, so no two are the same.';

/* ---------- one question on screen ---------- */
function widget(q,st){
  const box=el('div','qw'); let done=false, api;
  if(q.tables&&typeof tablesNode==='function') box.append(tablesNode(q.tables));
  box.append(el('p','qt',q.q));
  if(q.sql) box.append(el('pre',null,esc(q.sql)));
  if(q.t==='mc'||q.t==='multi'){
    const order=st?.order||(q.fixed?q.opts.map((_,i)=>i):shuf(q.opts.map((_,i)=>i)));
    const sel=new Set(st?.sel||[]), correct=new Set(q.t==='mc'?[q.a]:q.a);
    if(q.t==='multi') box.append(el('p','muted small','Select all that apply.'));
    const wrap=el('div','opts');
    const btns=order.map((oi,k)=>{
      const b=el('button','opt',`<span class="l">${'ABCDEF'[k]}</span><span>${q.opts[oi]}</span>`);
      b.setAttribute('aria-pressed',sel.has(oi));
      b.onclick=()=>{ if(done) return;
        if(q.t==='mc'){sel.clear();sel.add(oi)} else sel.has(oi)?sel.delete(oi):sel.add(oi);
        btns.forEach((x,i)=>x.setAttribute('aria-pressed',sel.has(order[i]))) };
      wrap.append(b); return b });
    box.append(wrap);
    api={state:()=>({order,sel:[...sel]}),
      score:()=>sel.size===correct.size&&[...sel].every(x=>correct.has(x))?1:0,
      reveal(){btns.forEach((b,i)=>{const oi=order[i]; if(correct.has(oi)) b.classList.add('right'); else if(sel.has(oi)) b.classList.add('wrong')});
        if(q.t==='multi'){ // all-or-nothing marks hide partial knowledge, so say which options were judged right
          const L=i=>'ABCDEF'[i], missed=order.map((oi,i)=>correct.has(oi)&&!sel.has(oi)?L(i):'').filter(Boolean), extra=order.map((oi,i)=>!correct.has(oi)&&sel.has(oi)?L(i):'').filter(Boolean);
          box.append(el('p','small',`You judged ${order.length-missed.length-extra.length} of ${order.length} options correctly.`+(missed.length?` Missed: ${missed.join(', ')}.`:'')+(extra.length?` Ticked wrongly: ${extra.join(', ')}.`:''))) }}};
  } else if(q.t==='fill'){
    const line=el('div','fillc'), inputs=[];
    q.code.split('___').forEach((part,i,arr)=>{ line.append(document.createTextNode(part));
      if(i<arr.length-1){const inp=el('input'); inp.autocomplete='off'; inp.spellcheck=false; inp.setAttribute('aria-label','Blank '+(i+1)); inp.value=st?.vals?.[i]||''; inputs.push(inp); line.append(inp)} });
    box.append(line, el('p','muted small','Type the missing keyword. Capitals do not matter; spelling does.'));
    const ok=i=>q.a[i].includes(norm(inputs[i].value));
    api={state:()=>({vals:inputs.map(i=>i.value)}),
      score:()=>inputs.every((_,i)=>ok(i))?1:0,
      reveal(){inputs.forEach((inp,i)=>{inp.classList.add(ok(i)?'right':'wrong'); inp.readOnly=true});
        box.append(el('p','small','Answer: <code>'+q.a.map(x=>x[0].toUpperCase()).join('</code> and <code>')+'</code>'))}};
  } else {
    const rights=st?.rights||shuf(q.pairs.map(p=>p[1])), sels=[];
    const wrap=el('div');
    q.pairs.forEach((p,i)=>{ const row=el('div','mrow'); row.append(el('b',null,esc(p[0])));
      const s=el('select'); s.setAttribute('aria-label','Match for '+p[0]); s.append(new Option('Choose…',''));
      rights.forEach(r=>s.append(new Option(r,r))); s.value=st?.vals?.[i]||''; sels.push(s); row.append(s); wrap.append(row) });
    box.append(wrap);
    api={state:()=>({rights,vals:sels.map(s=>s.value)}),
      score:()=>sels.filter((s,i)=>s.value===q.pairs[i][1]).length/q.pairs.length,
      reveal(){sels.forEach((s,i)=>{const good=s.value===q.pairs[i][1]; s.classList.add(good?'right':'wrong'); s.disabled=true;
        if(!good) s.parentNode.append(el('span','fix','Correct: '+esc(q.pairs[i][1])))})}};
  }
  const reveal=api.reveal;
  api.reveal=()=>{ if(done) return; done=true; reveal();
    const s=api.score(); box.append(el('p','verdict '+(s===1?'ok':'no'),s===1?'Correct':s>0?'Partly correct':'Incorrect'));
    if(q.why) box.append(el('p','why',q.why));
    // ponytail: a native prompt for the note; swap for an inline field if people use this a lot
    const rep=el('button','chip','Report a problem with this question'); rep.style.justifySelf='start';
    rep.onclick=async()=>{ const note=prompt('What is wrong with this question?'); if(note===null) return;
      const ok=await window.studyKit?.report(KIT.id,q.q+(q.sql?' | '+q.sql:q.code?' | '+q.code:''),note);
      rep.textContent=ok?'Reported, thank you':'Could not send the report'; rep.disabled=true };
    box.append(rep) };
  api.node=box; return api;
}
const label=q=>`${q.review?'Review · ':''}${TOPICS[q.topic]} · ${FORMATS[q.t]}`;

/* ---------- tabs ---------- */
function show(v){ if(!views.includes(v)) v='notes';
  views.forEach(x=>{$('#v-'+x).hidden=x!==v});
  document.querySelectorAll('.tab').forEach(t=>t.setAttribute('aria-selected',t.dataset.view===v));
  if(location.hash.slice(1)!==v) history.replaceState(null,'','#'+v);
  window.scrollTo(0,0);
}
document.querySelectorAll('.tab').forEach(t=>t.onclick=()=>show(t.dataset.view));
addEventListener('hashchange',()=>show(location.hash.slice(1)));

// notes: contents chips (the phone-width contents list; wider screens get the rail from theme.js)
if(!$('#toc')) $('#v-notes header')?.append(Object.assign(el('div','toc'),{id:'toc'}));
document.querySelectorAll('#v-notes .wk').forEach(s=>{const c=el('button','chip',s.querySelector('h2').textContent); c.onclick=()=>s.scrollIntoView({behavior:'smooth'}); $('#toc').append(c)});

// notes: each numbered section ends with a button that opens the quiz on that section's topic
if(typeof SECTION_TOPIC!=='undefined') document.querySelectorAll('#v-notes .wk').forEach(s=>{const t=SECTION_TOPIC[parseInt(s.querySelector('h2')?.textContent)]; if(!t) return;
  const b=el('button','btn selftest','Quiz yourself on this section'); b.onclick=()=>{$('#qtopic').value=t; show('quiz'); askQuiz()}; s.append(b)});

const topicSelect=s=>{s.append(new Option('All topics','all')); Object.entries(TOPICS).forEach(([k,v])=>s.append(new Option(v,k)))};

/* ---------- flashcards ---------- */
let deck=[], flipped=false, total=0;
topicSelect($('#ctopic'));
function dealCards(){const t=$('#ctopic').value; deck=shuf(CARDS.filter(c=>t==='all'||c[0]===t)); total=deck.length; flipped=false; drawCard()}
function drawCard(){
  const c=$('#card'), has=deck.length>0;
  $('#cagain').disabled=$('#cgot').disabled=!has;
  $('#cstat').textContent=`${total-deck.length} of ${total} done`;
  if(!has){c.innerHTML='<span class="meta"><span>Deck finished</span></span><span class="q">That is every card in this deck.</span><span class="hint">Restart the deck or pick another topic.</span>'; return}
  const [t,f,b]=deck[0];
  c.innerHTML=`<span class="meta"><span>${TOPICS[t]}</span><span>${deck.length} left</span></span><span class="q">${esc(f)}</span>`+(flipped?`<span class="ans">${esc(b)}</span>`:'<span class="hint">Say the answer, then click to check.</span>');
}
$('#card').onclick=()=>{ if(deck.length){flipped=!flipped; drawCard()} };
$('#cagain').onclick=()=>{deck.push(deck.shift()); flipped=false; drawCard()};
$('#cgot').onclick=()=>{deck.shift(); flipped=false; drawCard()};
$('#creset').onclick=dealCards; $('#ctopic').onchange=dealCards; dealCards();

/* ---------- spaced review of missed questions (successive relearning) ---------- */
// A bank question answered wrong comes back after 10 minutes, then after 1, 3 and 7 days of being answered right.
// ponytail: only the written bank is scheduled; generated questions are never the same twice, so they are logged by topic only.
BANK.forEach(q=>q.key=q.q+'|'+(q.sql||q.code||''));
const DUE_KEY='sk.due.'+KIT.id, STEPS=[10*60e3,864e5,3*864e5,7*864e5];
const due=(()=>{try{return JSON.parse(localStorage.getItem(DUE_KEY))||{}}catch{return {}}})();
const dueNow=()=>BANK.filter(q=>due[q.key]&&due[q.key].at<=Date.now());
function record(q,s){
  window.studyKit?.log(KIT.id,q.topic,s);
  if(!q.key) return;
  const d=due[q.key];
  if(s<1) due[q.key]={step:0,at:Date.now()+STEPS[0]};
  else if(d){ d.step++; if(d.step>=STEPS.length) delete due[q.key]; else d.at=Date.now()+STEPS[d.step] }
  try{localStorage.setItem(DUE_KEY,JSON.stringify(due))}catch{}
}

/* ---------- practice loop, shared by Quiz and Query drill ---------- */
function runner(box,stat,nextQ){
  let right=0, seen=0, streak=0;
  const paint=()=>stat.textContent=seen?`${Math.round(right*10)/10} / ${seen} correct · streak ${streak}`:'';
  function ask(){
    const q=nextQ(); box.innerHTML='';
    if(!q){box.append(el('p','muted','No questions for that combination. Try another topic or question type.')); return}
    const w=widget(q), check=el('button','btn primary','Check'), next=el('button','btn primary','Next question');
    box.append(el('span','eyebrow',label(q)), w.node, check);
    check.onclick=()=>{w.reveal(); const s=w.score(); record(q,s); seen++; right+=s; streak=s===1?streak+1:0; paint(); check.replaceWith(next); next.focus()};
    next.onclick=ask;
  }
  paint(); return ask;
}

// quiz
topicSelect($('#qtopic'));
const queues={};
function nextQuizQ(){
  const topic=$('#qtopic').value, fmt=$('#qfmt').value, key=topic+'|'+fmt;
  const rv=dueNow().filter(q=>(topic==='all'||q.topic===topic)&&(fmt==='all'||q.t===fmt));
  if(rv.length) return {...pick(rv),review:true};
  const canGen=HAS_GEN&&(fmt==='all'||fmt==='mc')&&(topic==='all'||GENS.some(g=>g[0]===topic));
  if(!queues[key]||!queues[key].length) queues[key]=shuf(BANK.filter(q=>(topic==='all'||q.topic===topic)&&(fmt==='all'||q.t===fmt)));
  if(canGen&&(Math.random()<.25||!queues[key].length)) return gen(topic==='all'?null:topic);
  return queues[key].pop();
}
const askQuiz=runner($('#qbox'),$('#qstat'),nextQuizQ);
$('#qtopic').onchange=$('#qfmt').onchange=askQuiz; askQuiz();

// query drill
if(HAS_GEN) runner($('#dbox'),$('#dstat'),()=>HAS_FILL&&Math.random()<.4?genFill():gen())();

/* ---------- mock test ---------- */
function mockIntro(){
  const b=$('#mbox'); b.innerHTML='';
  const full=el('button','btn primary','Full length: 50 questions, 60 minutes'), go=el('button','btn','Short: 20 questions, 25 minutes');
  const row=el('div','ctl'); row.append(full,go);
  b.append(el('h2',null,'Timed mock test'),
    el('p',null,KIT.mockNote||'A timed run through the kinds of question on the real paper.'),
    el('p','muted','Nothing is marked until the end. Then you get a score and every question explained.'), row);
  full.hidden=!HAS_GEN&&BANK.length<50;   // a full paper needs 50 questions to draw from
  full.onclick=()=>mockStart(true); go.onclick=()=>mockStart(false);
  if(window.studyKit) b.append(accountBox());
}

/* ---------- leaderboard and score saving. Signing in itself lives in the top bar (theme.js). ---------- */
function accountBox(){
  const box=el('div','wk'), K=window.studyKit;
  (async()=>{
    const r=el('div','ctl');
    if(K.profile) r.append(el('span',null,`Signed in as <b>${esc(K.profile.name)}</b>. Finished mocks are saved to the leaderboard.`));
    else { const b=el('button','btn','Sign in'); b.onclick=()=>K.account(); r.append(el('span','muted','Sign in to save your mock scores and appear on the leaderboard.'),b) }
    box.append(r);
    if(!K.sb) return;
    // ponytail: best-per-name worked out in the browser from the top 500 rows; move to a SQL view if the table outgrows that
    // ponytail: best-per-name worked out in the browser from the top 1000 rows; move to a SQL view if the table outgrows that
    const {data}=await K.sb.from('scores').select('name,score,n,full_len,created_at').eq('kit',KIT.id).order('score',{ascending:false}).limit(1000);
    const monday=new Date(); monday.setHours(0,0,0,0); monday.setDate(monday.getDate()-((monday.getDay()+6)%7));
    const boards=el('div','boards'), range=el('div','ctl'); let week=true;
    const draw=()=>{ boards.innerHTML=''; range.innerHTML='';
      [['This week',true],['All time',false]].forEach(([t,w])=>{const c=el('button','chip',t); c.setAttribute('aria-pressed',w===week); c.onclick=()=>{week=w; draw()}; range.append(c)});
      [[true,'Full length (50)'],[false,'Short (20)']].forEach(([full,title])=>{
        const seen=new Set(), top=(data||[]).filter(r=>r.full_len===full&&(!week||new Date(r.created_at)>=monday)&&!seen.has(r.name)&&seen.add(r.name)).slice(0,10);
        boards.append(el('h3',null,'Leaderboard · '+title), top.length
          ?el('table',null,'<tr><th>#</th><th>Name</th><th>Best</th></tr>'+top.map((r,k)=>`<tr><td>${k+1}</td><td>${esc(r.name)}</td><td>${r.score} / ${r.n}</td></tr>`).join(''))
          :el('p','muted',week?'No scores yet this week. The board resets every Monday.':'No scores yet.'));
      }) };
    box.append(range,boards); draw();
  })();
  return box;
}
addEventListener('sk-auth',()=>{ if($('#mbox h2')?.textContent==='Timed mock test') mockIntro() });
addEventListener('sk-sync',()=>{ for(const k in due) delete due[k]; try{Object.assign(due,JSON.parse(localStorage.getItem(DUE_KEY))||{})}catch{} });
function mockStart(full){
  const take=(t,n)=>shuf(BANK.filter(q=>q.t===t)).slice(0,n), gens=n=>Array.from({length:n},()=>gen()), N=full?50:20, G=full?14:8;
  // A kit can lay out its own paper with KIT.mock; otherwise it is generated questions (if the kit has any) plus a random draw from the bank.
  const qs=shuf(KIT.mock?KIT.mock(full,{take,gens}):HAS_GEN?[...gens(G),...shuf(BANK).slice(0,N-G)]:shuf(BANK).slice(0,N));
  const MOCK_N=qs.length, states=qs.map(()=>undefined); let i=0, w, left=(full?60:25)*60;
  const b=$('#mbox');
  const timer=el('span','timer');
  const tick=()=>{timer.textContent=`${String(left/60|0).padStart(2,'0')}:${String(left%60).padStart(2,'0')} left`; timer.classList.toggle('low',left<180)};
  const clock=setInterval(()=>{left--; tick(); if(left<=0) finish()},1000);
  const save=()=>{ if(w) states[i]=w.state() };
  function paint(){
    b.innerHTML=''; w=widget(qs[i],states[i]);
    const head=el('div','ctl'); head.append(el('span','eyebrow',`Question ${i+1} of ${MOCK_N} · ${FORMATS[qs[i].t]}`),timer);
    const nav=el('div','ctl'), back=el('button','btn','Back'), next=el('button','btn primary',i<MOCK_N-1?'Next':'Finish and mark');
    back.disabled=i===0; back.onclick=()=>{save(); i--; paint()};
    next.onclick=()=>{save(); if(i<MOCK_N-1){i++; paint()} else finish()};
    nav.append(back,next); b.append(head,w.node,nav); window.scrollTo(0,0);
  }
  function finish(){
    clearInterval(clock); save(); b.innerHTML='';
    const ws=qs.map((q,k)=>widget(q,states[k])), total=sum(ws.map(x=>x.score()));
    ws.forEach((x,k)=>record(qs[k],x.score()));
    const again=el('button','btn primary','Take another mock'); again.onclick=mockIntro;
    b.append(el('h2',null,'Result'), el('p','score',`${Math.round(total*10)/10} / ${MOCK_N}`),
      el('p','muted',left<=0?'Time ran out.':`Finished with ${left/60|0} min ${left%60} s to spare.`), again);
    const K=window.studyKit;
    if(K?.sb&&K.profile){ const note=el('p','muted','Saving score…'); b.append(note);
      K.sb.from('scores').insert({kit:KIT.id,name:K.profile.name,full_len:full,score:Math.round(total*10)/10,n:MOCK_N,secs_left:Math.max(left,0),
        wrong:ws.map((x,k)=>x.score()<1?label(qs[k])+' · '+qs[k].q:null).filter(Boolean)})
        .then(({error})=>note.textContent=error?'Score not saved: '+error.message:'Score saved to the leaderboard.') }
    ws.forEach((x,k)=>{x.reveal(); const s=el('div','wk'); s.append(el('span','eyebrow',`Question ${k+1} · ${label(qs[k])}`),x.node); b.append(s)});
    window.scrollTo(0,0);
  }
  tick(); paint();
}
mockIntro();
show(location.hash.slice(1)||'notes');
}
