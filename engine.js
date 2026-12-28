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

/* ---------- shared with the marking server (supabase/functions/mock): nothing in this block may touch the page ---------- */
const bankKey=q=>q.q+'|'+(q.sql||q.code||'');
// one answer marked from 0 to 1. `st` is what a question widget's state() returns.
function mark(q,st){
  if(!st) return 0;
  // Partial marks, as the real tests give them: a share for each blank, pair or right option.
  if(q.t==='mc') return st.sel?.length===1&&st.sel[0]===q.a?1:0;
  // Multiple answer: each right tick earns a share and each wrong tick loses one, never below zero, so ticking everything scores nothing.
  if(q.t==='multi'){ const right=new Set(q.a), sel=[...new Set(st.sel||[])], hit=sel.filter(x=>right.has(x)).length; return Math.max(0,hit-(sel.length-hit))/right.size }
  if(q.t==='fill') return q.a.filter((ok,i)=>ok.includes(norm(String(st.vals?.[i]??'')))).length/q.a.length;
  return q.pairs.filter((p,i)=>st.vals?.[i]===p[1]).length/q.pairs.length;
}
// A mock paper. A kit can lay out its own with KIT.mock; otherwise it is generated questions (if the kit has any) plus a random draw from the bank.
const mockSize=()=>KIT.mockSize||[50,60,20,25];   // [full questions, full minutes, short questions, short minutes]
function buildPaper(full){
  const take=(t,n)=>shuf(BANK.filter(q=>q.t===t)).slice(0,n), gens=n=>Array.from({length:n},()=>gen()), N=mockSize()[full?0:2], G=full?14:8;
  const paper=KIT.mock?KIT.mock(full,{take,gens}):typeof gen==='function'?[...gens(G),...shuf(BANK).slice(0,N-G)]:shuf(BANK).slice(0,N);
  return KIT.mockOrdered?paper:shuf(paper);   // mockOrdered: the kit lays its paper out in sections, like the real one
}
// the same question with its answer removed, for sending to someone who is about to sit it
function strip(q){ const {a,why,key,show,...rest}=q; if(q.t==='match'){rest.rights=q.rights||shuf(q.pairs.map(p=>p[1])); rest.pairs=q.pairs.map(p=>[p[0]])} return rest }

/* ---------- difficulty ---------- */
// One setting, kept in this browser, used by the quiz, the drill and practice mocks. harden() returns an adjusted
// copy of a question and never changes the original:
//   easy       fill-ins get a word bank; multiple choice loses one wrong option; multiple answer says how many are right
//   normal     the question as written
//   hard       fill-ins lose two more keywords; "what does this return" has no options, you type the result;
//              matching gains two decoys; the quiz leans towards the harder formats
//   nightmare  fill-ins only, with every structural keyword of the query blanked
const LEVELS={easy:'Easy',normal:'Normal',hard:'Hard',nightmare:'Nightmare'};
let level=(()=>{try{const v=localStorage.getItem('sk.level'); return LEVELS[v]?v:'normal'}catch{return 'normal'}})();
const tough=()=>level==='hard'||level==='nightmare';
// Keywords whose place in a query is fixed by SQL's grammar, so a blank there has exactly one right answer.
// (Not AND/OR, ASC/DESC, LEFT/INNER or the aggregates: the question would have to say which, and it was not written to.)
const STRUCTURAL=['GROUP BY','ORDER BY','INSERT INTO','DELETE FROM','ALTER TABLE','CREATE TRIGGER','FOR EACH ROW','FOREIGN KEY','REFERENCES','SELECT','FROM','WHERE','HAVING','JOIN','ON','VALUES','SET'];
const STRUCT_RE=new RegExp('\\b('+STRUCTURAL.map(k=>k.replace(/ /g,'\\s+')).join('|')+')\\b','g');
const WORD_BANK=['WHERE','HAVING','GROUP BY','ORDER BY','DISTINCT','LIKE','IN','BETWEEN','JOIN','ON','ASC','DESC','SET','VALUES','INTO','FROM','AND','OR'];
function hardenFill(q){
  if(level==='easy'){ const right=q.show||q.a.map(x=>x[0].toUpperCase()), decoys=shuf((KIT.wordBank||WORD_BANK).filter(w=>!right.includes(w))).slice(0,3);   // a kit that is not SQL brings its own words
    return {...q,bank:shuf([...new Set(right),...decoys])} }
  // the query as pieces of text and blanks, then cut more blanks out of the text
  const parts=q.code.split('___'), pieces=[]; parts.forEach((t,i)=>{pieces.push({t}); if(i<parts.length-1) pieces.push({a:q.a[i]})});
  const found=[]; pieces.forEach((p,pi)=>{ if(p.t==null) return; let m; STRUCT_RE.lastIndex=0; while((m=STRUCT_RE.exec(p.t))) found.push({pi,at:m.index,len:m[0].length,kw:m[0].replace(/\s+/g,' ')}) });
  const cut=level==='nightmare'?found:shuf(found).slice(0,2); if(!cut.length) return q;
  let code='', a=[];
  pieces.forEach((p,pi)=>{ if(p.t==null){code+='___'; a.push(p.a); return}
    let pos=0; cut.filter(c=>c.pi===pi).sort((x,y)=>x.at-y.at).forEach(c=>{code+=p.t.slice(pos,c.at)+'___'; a.push([c.kw.toLowerCase()]); pos=c.at+c.len}); code+=p.t.slice(pos) });
  return {...q,code,a,hint:`${a.length} keywords are missing. Write them in capitals; the spelling has to be exact.`};
}
function harden(q){
  if(level==='normal'||!q) return q;
  if(q.t==='fill') return hardenFill(q);
  if(q.t==='mc'){
    if(level==='easy'){ const drop=pick(q.opts.map((_,i)=>i).filter(i=>i!==q.a)); return {...q,opts:q.opts.filter((_,i)=>i!==drop),a:q.a-(drop<q.a?1:0)} }
    // a calculation that carries its accepted typed answers: take the options away
    if(q.typed) return {...q,t:'fill',code:'Answer: ___',a:[q.typed.map(norm)],show:[q.typed[0]],hint:KIT.typeHint||'No options this time: work it out and type the answer.'};
    // a query with a short, plain result: take the options away and have it typed
    const ans=String(q.opts[q.a]);
    if(q.sql&&!q.pickOnly&&/^[\w .,'-]{1,40}$/.test(ans)&&!/^(no rows|null|none|an error)/i.test(ans))   // pickOnly: an answer that only makes sense as a choice
      return {...q,t:'fill',code:'Result: ___',a:[[norm(ans)]],show:[ans],hint:KIT.typeHint||'No options this time: type the result exactly as the query would return it.'};
    return q;
  }
  if(q.t==='multi') return level==='easy'?{...q,hint:`${q.a.length} of these are correct.`}:q;
  if(q.t==='match'&&tough()&&!q.rights){ const own=q.pairs.map(p=>p[1]);
    // two extra wrong answers, from the same topic when it has them: a decoy from another topic gives itself away
    const from=same=>shuf(BANK.filter(b=>b.t==='match'&&b!==q&&(b.topic===q.topic)===same).flatMap(b=>b.pairs.map(p=>p[1])).filter(r=>!own.includes(r)));
    const decoys=[...new Set([...from(true),...from(false)])].slice(0,2);
    return {...q,rights:shuf([...own,...decoys])} }
  return q;
}
// A whole mock paper at a given difficulty; Nightmare is fill-ins only. Shared with the marking server, which
// rebuilds the same paper from a seed, so it must not touch the page.
function paperAt(full,lvl){
  const was=level; level=LEVELS[lvl]?lvl:'normal';
  try{ const fills=level==='nightmare'&&typeof genFill==='function';
    return (fills?shuf([...BANK.filter(q=>q.t==='fill'),...shuf(FILLGENS).map(f=>genFill(f))]).slice(0,mockSize()[full?0:2]):buildPaper(full)).map(harden) }
  finally{ level=was }
}
// the four-way switch shown on the quiz, the drill and the mock; `again` re-asks that tab's question
function levelPicker(again){
  const row=el('div','levels'); row.setAttribute('role','group'); row.setAttribute('aria-label','Difficulty');
  const paint=()=>{ row.innerHTML='<span>Difficulty</span>'; Object.entries(LEVELS).forEach(([k,name])=>{ const b=el('button','chip',name); b.type='button'; b.setAttribute('aria-pressed',k===level);
    b.onclick=()=>{ if(k===level) return; level=k; try{localStorage.setItem('sk.level',k)}catch{} dispatchEvent(new Event('sk-level')); again?.() }; row.append(b) }) };
  addEventListener('sk-level',paint); paint(); return row;
}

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
document.body.prepend(el('div','bar',`<div class="bar-in"><span class="brand"><a class="home" href="../" aria-label="git gud home" title="git gud home"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/></svg></a>${esc(KIT.title)}</span>${views.map((v,i)=>`<button class="tab" data-view="${v}" aria-selected="${i===0}">${TAB_NAME[v]}</button>`).join('')}</div>`));
$('#v-notes').insertAdjacentHTML('afterend',TABS_HTML);
$('#v-drill p').textContent=KIT.drillIntro||'Every question here is freshly generated, so no two are the same.';

/* ---------- one question on screen ---------- */
// Wraps the selected text in <mark class="hl">, one text node at a time so a selection can cross table cells.
function highlightSelection(box){
  const sel=getSelection(); if(!sel.rangeCount||sel.isCollapsed) return;
  const range=sel.getRangeAt(0); if(!box.contains(range.commonAncestorContainer)) return;
  const walker=document.createTreeWalker(box,NodeFilter.SHOW_TEXT,{acceptNode:n=>range.intersectsNode(n)&&n.parentElement.closest('.qt,pre,.tbls')&&!n.parentElement.closest('mark.hl')?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT});
  const nodes=[]; while(walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(n=>{ const from=n===range.startContainer?range.startOffset:0, to=n===range.endContainer?range.endOffset:n.length;
    if(to<=from||!n.data.slice(from,to).trim()) return;
    const part=n.splitText(from); part.splitText(to-from); const m=el('mark','hl'); part.replaceWith(m); m.append(part) });
  sel.removeAllRanges();
}
function widget(q,st){
  const box=el('div','qw'); let done=false, api;
  if(q.tables&&typeof tablesNode==='function') box.append(tablesNode(q.tables));
  box.append(el('p','qt',q.q));
  if(q.sql) box.append(el('pre',null,esc(q.sql)));
  // highlighter: select words in the question, the query or the tables and they stay marked; click a mark to clear it
  const hlParts=()=>[...box.querySelectorAll(':scope>.qt,:scope>pre,:scope>.tbls')];
  if(st?.hl) hlParts().forEach((n,i)=>{ if(st.hl[i]!=null) n.innerHTML=st.hl[i] });
  const hlState=()=>box.querySelector('mark.hl')?{hl:hlParts().map(n=>n.innerHTML)}:{};
  box.addEventListener('mouseup',()=>highlightSelection(box));
  box.addEventListener('click',e=>{const m=e.target.closest('mark.hl'); if(m&&getSelection().isCollapsed) m.replaceWith(...m.childNodes)});
  if(q.t==='mc'||q.t==='multi'){
    const order=st?.order||(q.fixed?q.opts.map((_,i)=>i):shuf(q.opts.map((_,i)=>i)));
    const sel=new Set(st?.sel||[]), correct=new Set(q.t==='mc'?[q.a]:q.a);
    if(q.t==='multi') box.append(el('p','muted small','Select all that apply.'+(q.hint?' '+q.hint:'')));
    const wrap=el('div','opts');
    const btns=order.map((oi,k)=>{
      const b=el('button','opt',`<span class="l">${'ABCDEF'[k]}</span><span>${q.opts[oi]}</span>`);
      b.setAttribute('aria-pressed',sel.has(oi));
      b.onclick=()=>{ if(done) return;
        if(q.t==='mc'){sel.clear();sel.add(oi)} else sel.has(oi)?sel.delete(oi):sel.add(oi);
        btns.forEach((x,i)=>x.setAttribute('aria-pressed',sel.has(order[i]))) };
      wrap.append(b); return b });
    box.append(wrap);
    api={state:()=>({order,sel:[...sel],...hlState()}),
      score:()=>mark(q,api.state()),
      reveal(){btns.forEach((b,i)=>{const oi=order[i]; if(correct.has(oi)) b.classList.add('right'); else if(sel.has(oi)) b.classList.add('wrong')});
        if(q.t==='multi'){ // say which options were judged right, so a part mark can be traced
          const L=i=>'ABCDEF'[i], missed=order.map((oi,i)=>correct.has(oi)&&!sel.has(oi)?L(i):'').filter(Boolean), extra=order.map((oi,i)=>!correct.has(oi)&&sel.has(oi)?L(i):'').filter(Boolean);
          box.append(el('p','small',`You judged ${order.length-missed.length-extra.length} of ${order.length} options correctly.`+(missed.length?` Missed: ${missed.join(', ')}.`:'')+(extra.length?` Ticked wrongly: ${extra.join(', ')}.`:''))) }}};
  } else if(q.t==='fill'){
    const line=el('div','fillc'), inputs=[];
    q.code.split('___').forEach((part,i,arr)=>{ line.append(document.createTextNode(part));
      if(i<arr.length-1){const inp=el('input'); inp.autocomplete='off'; inp.spellcheck=false; inp.setAttribute('aria-label','Blank '+(i+1)); inp.value=st?.vals?.[i]||''; inputs.push(inp); line.append(inp)} });
    box.append(line, el('p','muted small',q.hint||'Type the missing keyword. Write SQL keywords in capitals, as you would in the test; the spelling has to be exact.'));
    if(q.bank) box.append(el('p','small bank','Word bank: '+q.bank.map(w=>`<code>${esc(w)}</code>`).join(' ')));
    const ok=i=>q.a[i].includes(norm(inputs[i].value));
    api={state:()=>({vals:inputs.map(i=>i.value),...hlState()}),
      score:()=>mark(q,api.state()),
      reveal(){inputs.forEach((inp,i)=>{inp.classList.add(ok(i)?'right':'wrong'); inp.readOnly=true});
        box.append(el('p','small','Answer: <code>'+(q.show||q.a.map(x=>x[0].toUpperCase())).map(esc).join('</code>, <code>')+'</code>'))}};
  } else {
    const rights=st?.rights||q.rights||shuf(q.pairs.map(p=>p[1])), sels=[];
    const wrap=el('div');
    q.pairs.forEach((p,i)=>{ const row=el('div','mrow'); row.append(el('b',null,esc(p[0])));
      const s=el('select'); s.setAttribute('aria-label','Match for '+p[0]); s.append(new Option('Choose…',''));
      rights.forEach(r=>s.append(new Option(r,r))); s.value=st?.vals?.[i]||''; sels.push(s); row.append(s); wrap.append(row) });
    box.append(wrap);
    api={state:()=>({rights,vals:sels.map(s=>s.value),...hlState()}),
      score:()=>mark(q,api.state()),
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
document.querySelectorAll('#v-notes .wk').forEach(s=>{const c=el('button','chip',s.querySelector('h2').textContent); c.onclick=()=>s._show?s._show():s.scrollIntoView({behavior:'smooth'}); $('#toc').append(c)});

// notes: each numbered section ends with a button that opens the quiz on that section's topic
if(typeof SECTION_TOPIC!=='undefined') document.querySelectorAll('#v-notes .wk').forEach(s=>{const t=SECTION_TOPIC[parseInt(s.querySelector('h2')?.textContent)]; if(!t) return;
  const b=el('button','btn selftest','Quiz yourself on this section'); b.onclick=()=>{$('#qtopic').value=t; show('quiz'); askQuiz()}; s.append(b)});

// notes: the first time through a section, three questions on it stand between you and the next one.
// A question answered right is done; one answered wrong comes back until it is right. Passing is remembered on this device.
const PASS_KEY='sk.pass.'+KIT.id, passed=(()=>{try{return JSON.parse(localStorage.getItem(PASS_KEY))||{}}catch{return {}}})();
if(typeof SECTION_TOPIC!=='undefined'){
  const secs=[...document.querySelectorAll('#v-notes .wk')].map(s=>[s,SECTION_TOPIC[parseInt(s.querySelector('h2')?.textContent)]]).filter(([,t])=>t&&BANK.some(q=>q.topic===t));
  const bar=el('progress'), barText=el('span','muted small'), row=el('div','ctl'); row.append(bar,barText); bar.max=secs.length;
  const paintBar=()=>{ const n=secs.filter(([,t])=>passed[t]).length; bar.value=n; barText.textContent=`${n} of ${secs.length} sections passed` };
  $('#v-notes header')?.append(row); paintBar();
  secs.forEach(([s,t])=>{ s._passed=()=>!!passed[t];
    s._gate=then=>{ const queue=shuf(BANK.filter(q=>q.topic===t)).slice(0,3), N=queue.length; let got=0;
      const d=el('dialog','gate'), prog=el('progress'), stat=el('span','muted small'), top=el('div','ctl'), body=el('div'), quit=el('button','chip','Back to the notes');
      prog.max=N; top.append(prog,stat,quit); d.append(el('span','eyebrow','Checkpoint · '+TOPICS[t]),top,body); document.body.append(d);
      quit.onclick=()=>d.close(); d.onclose=()=>d.remove();
      const ask=()=>{ prog.value=got; stat.textContent=`${got} of ${N} correct`; body.innerHTML='';
        if(!queue.length){ passed[t]=1; try{localStorage.setItem(PASS_KEY,JSON.stringify(passed))}catch{}; paintBar(); d.remove(); then(); return }
        const q=queue[0], w=widget(q), check=el('button','btn primary','Check'), next=el('button','btn primary');
        body.append(w.node,check);
        check.onclick=()=>{ w.reveal(); const s=w.score(); record(q,s); queue.shift(); if(s===1) got++; else queue.push(q);   // only a missed question comes back
          prog.value=got; stat.textContent=`${got} of ${N} correct`;
          next.textContent=queue.length?(s===1?'Next question':'Next question (this one comes back)'):'Passed: continue'; check.replaceWith(next); next.focus() };
        next.onclick=ask };
      ask(); d.showModal() } });
}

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
BANK.forEach(q=>q.key=bankKey(q));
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
    const q=harden(nextQ()); box.innerHTML='';
    if(!q){box.append(el('p','muted',level==='nightmare'?'Nightmare is fill-ins only, and this topic has none. Try another topic.':'No questions for that combination. Try another topic or question type.')); return}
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
  const topic=$('#qtopic').value, fmt=level==='nightmare'?'fill':$('#qfmt').value, key=topic+'|'+fmt;   // Nightmare is fill-ins only
  const rv=dueNow().filter(q=>(topic==='all'||q.topic===topic)&&(fmt==='all'||q.t===fmt));
  if(rv.length) return {...pick(rv),review:true};
  if(level==='nightmare'&&HAS_FILL&&Math.random()<.65) for(let k=0;k<12;k++){ const g=genFill(); if(topic==='all'||g.topic===topic) return g }
  const canGen=HAS_GEN&&(fmt==='all'||fmt==='mc')&&(topic==='all'||GENS.some(g=>g[0]===topic));
  if(!queues[key]||!queues[key].length) queues[key]=shuf(BANK.filter(q=>(topic==='all'||q.topic===topic)&&(fmt==='all'||q.t===fmt)));
  if(canGen&&(Math.random()<.25||!queues[key].length)) return gen(topic==='all'?null:topic);
  // on the harder levels, an "all types" quiz reaches for multiple answer, matching and fill-ins before plain multiple choice
  if(fmt==='all'&&tough()&&Math.random()<.6){ const k=queues[key].findLastIndex(q=>q.t!=='mc'); if(k>=0) return queues[key].splice(k,1)[0] }
  return queues[key].pop();
}
const askQuiz=runner($('#qbox'),$('#qstat'),nextQuizQ);
let inRoom=false;                                   // while in a room, the quiz box belongs to the room
const soloAsk=()=>{ if(!inRoom) askQuiz() };
$('#qtopic').onchange=$('#qfmt').onchange=soloAsk; askQuiz();
$('#v-quiz').prepend(levelPicker(soloAsk));
const lockType=()=>{ $('#qfmt').disabled=level==='nightmare'; $('#qfmt').title=level==='nightmare'?'Nightmare is fill-ins only':'' };
addEventListener('sk-level',lockType); lockType();

/* ---------- daily five and weak spots ---------- */
// One panel at the top of the Quiz tab. Daily 5: five minutes on the clock, questions due for review first, then
// everything else you have missed, then your weakest topics. Weak spots: every missed question still in the
// review queue, by topic, and a button to go through them all now. Kept in this browser, like the rest.
const DAILY_KEY='sk.daily.'+KIT.id, DAILY_MS=5*60e3, dayToday=()=>new Date().toLocaleDateString('en-CA');
function dailyQueue(){
  const T=window.studyKit?.act.topics||{}, seen=new Set(), out=[], add=q=>{ if(!seen.has(q.key)){seen.add(q.key); out.push(q)} };
  shuf(dueNow()).forEach(q=>add({...q,review:true}));
  shuf(BANK.filter(q=>due[q.key])).forEach(q=>add({...q,review:true}));
  // weakest topic first; a topic never tried counts as nearly perfect, so real misses come before guesses
  Object.keys(TOPICS).map(t=>{const r=T[KIT.id+':'+t]; return [t,r&&r.n?r.c/r.n:.999]}).sort((a,b)=>a[1]-b[1])
    .forEach(([t])=>shuf(BANK.filter(q=>q.topic===t)).slice(0,6).forEach(add));
  return out;
}
// asks `queue` in order inside `box`; with `ms` it stops handing out questions when the time is up (the one in hand is finished)
function session(box,queue,ms,finish){
  let right=0, seen=0; const end=ms?Date.now()+ms:0, clock=el('p','small daily-clock');
  const tick=end&&setInterval(()=>{ const left=Math.max(0,end-Date.now()); clock.textContent=`${Math.floor(left/6e4)}:${String(Math.floor(left/1e3)%60).padStart(2,'0')} left`+(left?'':' · finish this one') },500);
  function ask(){
    let q; while(queue.length&&!(q=harden(queue.shift())));
    if(!q||(end&&Date.now()>=end)){ clearInterval(tick); return finish(right,seen) }
    const w=widget(q), check=el('button','btn primary','Check'), next=el('button','btn primary','Next question');
    box.innerHTML=''; box.append(clock, el('span','eyebrow',label(q)), w.node, check);
    check.onclick=()=>{ w.reveal(); const s=w.score(); record(q,s); seen++; right+=s; check.replaceWith(next); next.focus() };
    next.onclick=ask;
  }
  ask();
}
(()=>{
  const panel=el('details','room daily'), sum=el('summary'), box=el('div','daily-box'); panel.append(sum,box); $('#v-quiz .ctl').before(panel);
  const r1=n=>Math.round(n*10)/10, doneToday=()=>{try{return localStorage.getItem(DAILY_KEY)===dayToday()}catch{return false}};
  const paintSum=()=>{ const n=Object.keys(due).length;
    sum.textContent=`Daily 5 · ${doneToday()?'done today ✓':'5 minutes'} · ${window.studyKit?.streak()||0} day streak`+(n?` · ${n} weak spot${n===1?'':'s'}`:'') };
  function menu(note){
    box.innerHTML=''; paintSum(); if(note) box.append(el('p','daily-note',note));
    const go=el('button','btn primary',doneToday()?'Do another five minutes':'Start today’s five minutes');
    go.onclick=()=>session(box,dailyQueue(),DAILY_MS,(right,seen)=>{ if(seen) try{localStorage.setItem(DAILY_KEY,dayToday())}catch{}
      menu(seen?`${r1(right)} / ${seen} correct in five minutes. ${window.studyKit?.streak()||1} day streak. Anything you missed comes back in ten minutes, then after 1, 3 and 7 days.`:'No questions answered, so today is not ticked off yet.') });
    box.append(go);
    const weak=BANK.filter(q=>due[q.key]); if(!weak.length){ box.append(el('p','small','No weak spots yet: a question you get wrong anywhere on this kit lands here until you have got it right four times, spaced out.')); return }
    const all=el('button','btn',`Review all ${weak.length} weak spot${weak.length===1?'':'s'} now`);
    all.onclick=()=>session(box,shuf(weak).map(q=>({...q,review:true})),0,(right,seen)=>menu(`${r1(right)} / ${seen} of your weak spots correct.`));
    box.append(all);
    const list=el('div','weak'), by={}; weak.forEach(q=>(by[q.topic]??=[]).push(q));
    Object.entries(by).sort((a,b)=>b[1].length-a[1].length).forEach(([t,qs])=>{
      const d=el('details'); d.append(el('summary',null,`${esc(TOPICS[t])} · ${qs.length}`));
      const ul=el('ul'); qs.forEach(q=>{ const li=el('li'); li.textContent=q.q; ul.append(li) }); d.append(ul); list.append(d) });
    box.append(list);
  }
  panel.addEventListener('toggle',()=>{ if(panel.open) menu() }); addEventListener('sk-sync',paintSum); paintSum();
  // a link from the home page: kit/?daily opens straight on it
  if(new URLSearchParams(location.search).has('daily')) setTimeout(()=>{ show('quiz'); panel.open=true },0);
})();

/* ---------- rooms: play the quiz or sit a mock with friends ---------- */
// Both run over a Supabase Realtime channel named after a four-letter code; nothing is stored. The person who
// creates a room is the host. Everything received from other players is treated as untrusted text.
const myId=Math.random().toString(36).slice(2,10);
// the "name, create, code, join" form shared by both kinds of room; `extra` is an optional control beside Create
function joinForm(panel,summary,blurb,enter,extra){
  panel.innerHTML=`<summary>${summary}</summary>`;
  const K=window.studyKit, name=el('input'), room=el('input'), join=el('button','btn','Join'), make=el('button','btn primary','Create a room'), form=el('div','ctl'), note=el('p','muted small',blurb);
  name.placeholder='Your name'; name.maxLength=20; name.setAttribute('aria-label','Your name'); name.value=K.profile?.name||localStorage.getItem('sk.nick')||'';
  room.placeholder='Room code'; room.maxLength=4; room.setAttribute('aria-label','Room code'); room.style.textTransform='uppercase';
  const go=host=>{ const nm=name.value.trim(), c=host?Array.from({length:4},()=>pick('ABCDEFGHJKLMNPQRSTUVWXYZ')).join(''):room.value.trim().toUpperCase();
    if(!nm){note.textContent='Type a name first.'; return} if(!host&&!/^[A-Z]{4}$/.test(c)){note.textContent='A room code is four letters.'; return}
    try{localStorage.setItem('sk.nick',nm)}catch{} enter(c,nm,host) };
  join.onclick=()=>go(false); make.onclick=()=>go(true); form.append(name,make,...(extra?[extra]:[]),room,join); panel.append(note,form);
}

// Quiz room: everyone gets the same question at the same moment and it is revealed together. The host's browser
// picks each question (their topic, type and difficulty) and can set how many questions the game lasts.
// ponytail: if the host leaves, the room ends; hand-over to another player if rooms get used a lot.
(()=>{
  const K=window.studyKit; if(!K?.sb) return;
  const panel=el('details','room'); $('#qbox').before(panel);
  let ch=null, isHost=false, code='', n=0, of=0, cur=null, w=null, locked=false, revealed=false, over=false, people={}, answers={}, totals={};
  const send=(event,payload)=>ch?.send({type:'broadcast',event,payload});
  const everyone=()=>Object.values(people), r1=v=>Math.round((Number(v)||0)*10)/10;
  function lobby(msg){
    const len=el('select'); len.setAttribute('aria-label','Number of questions'); [[10,'10 questions'],[20,'20 questions'],[30,'30 questions'],[0,'No limit']].forEach(([v,t])=>len.append(new Option(t,v)));
    joinForm(panel,'Play with friends',msg||'Everyone in a room gets the same question at the same time, then the answer is revealed together. One person creates a room, picks how many questions, and shares the four-letter code.',
      (c,name,host)=>enter(c,name,host,+len.value),len);
  }
  function enter(c,name,host,limit){
    code=c; isHost=host; of=host?limit:0; n=0; cur=w=null; over=false; people={}; answers={}; totals={}; inRoom=true;
    ch=K.sb.channel('room-'+KIT.id+'-'+c,{config:{broadcast:{self:true}}});
    ch.on('broadcast',{event:'q'},({payload})=>{ n=payload.n; of=payload.of||0; cur=payload.q; w=widget(cur); locked=revealed=over=false; answers={}; if(n===1) totals={}; paint() })
      .on('broadcast',{event:'a'},({payload})=>{ if(payload.n!==n||revealed) return; answers[payload.id]=payload.s; paint();
        if(isHost&&everyone().every(p=>p.id in answers)) send('reveal',{n}) })
      .on('broadcast',{event:'reveal'},({payload})=>{ if(payload.n!==n||revealed||!w) return; revealed=true; w.node.classList.remove('locked'); w.reveal(); record(cur,w.score());
        everyone().forEach(p=>totals[p.id]=(totals[p.id]||0)+(Number(answers[p.id])||0)); paint() })
      .on('broadcast',{event:'end'},()=>{ over=true; paint() })
      .on('broadcast',{event:'state'},({payload})=>{ if(isHost||payload.to!==myId) return; totals=payload.totals||{}; n=payload.n; of=payload.of||0; answers=payload.answers||{}; revealed=payload.revealed; over=payload.over;
        if(payload.q&&!w){ cur=payload.q; w=widget(cur); if(revealed){locked=true; w.reveal()} } paint() })
      .on('presence',{event:'sync'},()=>{ const st=ch.presenceState(), was=people; people={}; Object.values(st).flat().forEach(p=>people[p.id]=p);
        if(isHost) everyone().filter(p=>!was[p.id]&&p.id!==myId).forEach(p=>send('state',{to:p.id,n,of,q:cur,revealed,over,answers,totals}));   // catch a newcomer up
        paint() })
      .subscribe(async status=>{ if(status!=='SUBSCRIBED') return; await ch.track({id:myId,name,host});
        if(!host) setTimeout(()=>{ if(inRoom&&!everyone().some(p=>p.host)) leave('There is no room with that code right now.') },2500) });
    panel.open=true; paint();
  }
  function leave(msg){ ch?.unsubscribe(); ch=null; inRoom=false; lobby(msg); askQuiz() }
  function paint(){
    if(!inRoom) return;
    panel.innerHTML=`<summary>Room ${esc(code)}</summary>`;
    const ranked=everyone().sort((a,b)=>(totals[b.id]||0)-(totals[a.id]||0)), who=el('div','ctl players');
    ranked.forEach(p=>who.append(el('span','chip'+(p.id in answers&&!revealed?' in':''),`${esc(p.name)}${p.host?' (host)':''} · ${r1(totals[p.id])}`)));
    const out=el('button','btn','Leave'); out.onclick=()=>leave();
    panel.append(el('p',null,`Room code <b class="code">${esc(code)}</b>. Friends open the Quiz tab, choose "Play with friends" and join with it.`),who,out);
    const box=$('#qbox'); box.innerHTML='';
    const next=()=>{ const q=harden(nextQuizQ()); if(q) send('q',{n:over?1:n+1,of,q}) };
    if(!everyone().some(p=>p.host)&&everyone().length){ box.append(el('p',null,'The host has left, so this room is over.')); return }
    if(over){ // the game reached its question limit: final table
      box.append(el('h2',null,ranked.length>1&&(totals[ranked[0].id]||0)>(totals[ranked[1].id]||0)?`${esc(ranked[0].name)} wins`:'Final scores'),
        el('table',null,'<tr><th>#</th><th>Name</th><th>Score</th></tr>'+ranked.map((p,k)=>`<tr><td>${k+1}</td><td>${esc(p.name)}</td><td>${r1(totals[p.id])} / ${n}</td></tr>`).join('')));
      if(isHost){ const again=el('button','btn primary','Play again'); again.onclick=next; box.append(again) } else box.append(el('p','muted','The host can start another game.'));
      return }
    if(!cur){ box.append(el('p','muted',isHost?`Share the code. Start when everyone is in. ${of?of+' questions':'No question limit'}, following your topic, type and difficulty settings above.`:'You are in. Waiting for the host to start.'));
      if(isHost){ const go=el('button','btn primary','Start'); go.onclick=next; box.append(go) } return }
    box.append(el('span','eyebrow',`Question ${n}${of?' of '+of:''} · ${label(cur)}`),w.node);
    if(!revealed){
      if(!locked){ const lock=el('button','btn primary','Lock in'); lock.onclick=()=>{ locked=true; w.node.classList.add('locked'); send('a',{n,id:myId,s:w.score()}); paint() }; box.append(lock) }
      else box.append(el('p','muted',`Locked in. ${Object.keys(answers).length} of ${everyone().length} have answered.`));
      if(isHost){ const rv=el('button','btn','Reveal now'); rv.onclick=()=>send('reveal',{n}); box.append(rv) }
    } else {
      const got=everyone().filter(p=>answers[p.id]===1).length, all=everyone().length, last=of&&n>=of;
      box.append(el('p','verdict '+(got===all?'ok':'no'),got===all?'Everyone got it.':`${got} of ${all} got it.`));
      if(isHost){ const nx=el('button','btn primary',last?'Show final scores':'Next question'); nx.onclick=last?()=>send('end',{}):next; box.append(nx) }
      else box.append(el('p','muted',last?'That was the last question. Waiting for the host to show the scores.':'Waiting for the host to move on.'));
    }
  }
  lobby();
})();

// Mock room: the host sets one paper and everyone sits that same paper at their own pace, each with their own
// timer. Nothing is shown to anyone until the whole room has finished; then scores and week-by-week graphs are
// compared and each person sees their own answers. Room mocks are never ranked.
const mockRoom=(()=>{
  const K=window.studyKit; if(!K?.sb) return null;
  const panel=el('details','room');
  let ch=null, active=false, isHost=false, code='', myName='', people={}, results={}, paper=null, startedAt=0, sitting=false, settle=null, waitBox=null;
  const send=(event,payload)=>ch?.send({type:'broadcast',event,payload});
  const everyone=()=>Object.values(people), running=()=>!!paper&&!everyone().every(p=>results[p.id]);
  const lobby=msg=>joinForm(panel,'Mock with friends',msg||'Everyone in the room sits the same paper at their own pace. Nobody sees scores or answers until everyone has finished; then you compare scores and graphs. One person creates a room and shares the code.',enter);
  function enter(c,name,host){
    code=c; isHost=host; myName=name; people={}; results={}; paper=null; sitting=false; active=true;
    ch=K.sb.channel('mock-'+KIT.id+'-'+c,{config:{broadcast:{self:true}}});
    ch.on('broadcast',{event:'paper'},({payload})=>{ if(sitting||(payload.to&&payload.to!==myId)||!Array.isArray(payload.qs)) return;
        // a latecomer is also told who has already finished
        results=payload.results||{}; paper={qs:payload.qs,full:!!payload.full}; sitting=true; const limit=mockSize()[paper.full?1:3]*60;
        show('mock'); mockStart(paper.full,{qs:paper.qs,left:Math.max(30,limit-(Number(payload.elapsed)||0)),waiting,done}); paint() })
      .on('broadcast',{event:'done'},({payload})=>{ if(payload?.id){ results[payload.id]=payload; check() } })
      .on('presence',{event:'sync'},()=>{ const st=ch.presenceState(), was=people; people={}; Object.values(st).flat().forEach(p=>people[p.id]=p);
        if(isHost&&running()) everyone().filter(p=>!was[p.id]&&p.id!==myId).forEach(p=>send('paper',{...paper,to:p.id,results,elapsed:Math.round((Date.now()-startedAt)/1000)}));   // a latecomer joins the paper in progress
        check() })
      .subscribe(async status=>{ if(status!=='SUBSCRIBED') return; await ch.track({id:myId,name,host});
        if(!host) setTimeout(()=>{ if(active&&!everyone().some(p=>p.host)&&!paper) leave('There is no room with that code right now.') },2500) });
    panel.open=true; paint(); if($('#mbox h2')?.textContent==='Timed mock test') mockIntro();
  }
  function leave(msg){ ch?.unsubscribe(); ch=null; active=false; paper=null; lobby(msg); if($('#mbox h2')?.textContent==='Timed mock test') mockIntro() }
  // called by the mock when this person finishes: resolves, with the comparison, once everyone has
  function done(summary){ sitting=false; results[myId]={id:myId,name:myName,...summary}; send('done',results[myId]); return new Promise(res=>{settle=res; check()}) }
  function waiting(){ waitBox=el('div','ctl players'); check(); return waitBox }
  function check(){
    if(waitBox){ waitBox.innerHTML=''; everyone().forEach(p=>waitBox.append(el('span','chip'+(results[p.id]?' in':''),`${esc(p.name)} · ${results[p.id]?'finished':'still going'}`))) }
    if(settle&&everyone().every(p=>results[p.id])){ const r=settle; settle=null; waitBox=null; r(compareChart(Object.values(results))) }
    paint();
  }
  function paint(){
    if(!active) return;
    panel.innerHTML=`<summary>Room ${esc(code)}</summary>`;
    const who=el('div','ctl players'); everyone().forEach(p=>who.append(el('span','chip'+(results[p.id]?' in':''),`${esc(p.name)}${p.host?' (host)':''}${running()?(results[p.id]?' · finished':' · sitting it'):''}`)));
    panel.append(el('p',null,`Room code <b class="code">${esc(code)}</b>. Friends open the Mock test tab, choose "Mock with friends" and join with it.`),who);
    if(isHost&&!running()){ const row=el('div','ctl'), go=full=>()=>{ paper={qs:localPaper(full),full}; startedAt=Date.now(); send('paper',{...paper,elapsed:0}) };
      const f=el('button','btn primary','Start the full paper for everyone'), sh=el('button','btn','Start the short paper for everyone'); f.hidden=!HAS_GEN&&BANK.length<50; f.onclick=go(true); sh.onclick=go(false); row.append(f,sh);
      panel.append(row,el('p','muted small','The paper is set at your difficulty level and is not ranked.')) }
    else if(!running()) panel.append(el('p','muted',everyone().some(p=>p.host)?'Waiting for the host to start the paper.':'The host has left. Leave and make a new room to sit another.'));
    const out=el('button','btn','Leave'); out.onclick=()=>leave(); panel.append(out);
  }
  lobby();
  return {panel,active:()=>active};
})();

// query drill
const askDrill=HAS_GEN?runner($('#dbox'),$('#dstat'),()=>HAS_FILL&&(level==='nightmare'||Math.random()<.4)?genFill():gen()):null;
if(askDrill){ askDrill(); $('#v-drill p').after(levelPicker(askDrill)) }

/* ---------- mock test ---------- */
function mockIntro(){
  const b=$('#mbox'); b.innerHTML=''; b.classList.remove('only-wrong');
  const full=el('button','btn primary',`Full length: ${mockSize()[0]} questions, ${mockSize()[1]} minutes`), go=el('button','btn',`Short: ${mockSize()[2]} questions, ${mockSize()[3]} minutes`);
  const row=el('div','ctl'); row.append(full,go); row.hidden=!!mockRoom?.active();   // in a room, the host starts the paper for everyone
  b.append(el('h2',null,'Timed mock test'),
    el('p',null,KIT.mockNote||'A timed run through the kinds of question on the real paper.'),
    el('p','muted','Nothing is marked until the end. Then you get a score and every question explained.'),
    el('p','muted','You can jump to any question by its number and flag ones to come back to. Select words in a question or its tables to highlight them; click a highlight to clear it.'), row);
  full.hidden=!HAS_GEN&&BANK.length<mockSize()[0];   // a full paper needs 50 questions to draw from
  full.onclick=()=>mockStart(true); go.onclick=()=>mockStart(false);
  b.append(levelPicker(), el('p','muted small','The leaderboard shows the difficulty each score was set at.'));
  const live=liveMock();
  if(live&&!mockRoom?.active()){ const box=el('div','wk'), go=el('button','btn primary','Resume it'), drop=el('button','btn','Discard it'), acts=el('div','ctl');
    const secs=Math.round((live.endsAt-Date.now())/1000), done=live.states.filter(hasAnswer).length;
    box.append(el('h3',null,'You have a mock in progress'), el('p',null,secs>0
      ?`${done} of ${live.qs.length} answered, ${secs/60|0} min ${secs%60} s left. The clock kept running while you were away.`
      :`${done} of ${live.qs.length} answered. Its time ran out while you were away: resume it to have what you answered marked.`));
    go.onclick=()=>mockStart(live.full,null,live); drop.onclick=()=>{dropLive(); mockIntro()}; acts.append(go,drop); box.append(acts);
    b.querySelector('h2').after(box) }
  const past=historyBox(); if(past) b.append(past);
  if(mockRoom) b.append(mockRoom.panel);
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
    const {data}=await K.sb.from('scores').select('name,score,n,full_len,level,created_at').eq('kit',KIT.id).order('score',{ascending:false}).limit(1000);
    const monday=new Date(); monday.setHours(0,0,0,0); monday.setDate(monday.getDate()-((monday.getDay()+6)%7));
    const boards=el('div','boards'), range=el('div','ctl'); let week=true;
    const draw=()=>{ boards.innerHTML=''; range.innerHTML='';
      [['This week',true],['All time',false]].forEach(([t,w])=>{const c=el('button','chip',t); c.setAttribute('aria-pressed',w===week); c.onclick=()=>{week=w; draw()}; range.append(c)});
      [[true,'Full length (50)'],[false,'Short (20)']].forEach(([full,title])=>{
        const seen=new Set(), top=(data||[]).filter(r=>r.full_len===full&&(!week||new Date(r.created_at)>=monday)&&!seen.has(r.name)&&seen.add(r.name)).slice(0,10);
        boards.append(el('h3',null,'Leaderboard · '+title), top.length
          ?el('table',null,'<tr><th>#</th><th>Name</th><th>Best</th><th>Difficulty</th></tr>'+top.map((r,k)=>`<tr><td>${k+1}</td><td>${esc(r.name)}</td><td>${r.score} / ${r.n}</td><td>${esc(LEVELS[r.level]||'Normal')}</td></tr>`).join(''))
          :el('p','muted',week?'No scores yet this week. The board resets every Monday.':'No scores yet.'));
      }) };
    box.append(range,boards); draw();
  })();
  return box;
}
addEventListener('sk-auth',()=>{ if($('#mbox h2')?.textContent==='Timed mock test') mockIntro() });
addEventListener('sk-sync',()=>{ for(const k in due) delete due[k]; try{Object.assign(due,JSON.parse(localStorage.getItem(DUE_KEY))||{})}catch{} });
// After a mock: how much of each week's content was answered right. One bar per week (or per topic when the
// kit has no KIT.weeks), this mock only, with the all-time figure from the activity log in the label.
function weekGroups(qs,marks){
  return (KIT.weeks||Object.entries(TOPICS).map(([k,name])=>[name,[k]])).map(([name,topics])=>{
    let got=0,of=0; qs.forEach((q,k)=>{ if(topics.includes(q.topic)){of++; got+=marks[k]} });
    const all=topics.map(t=>window.studyKit?.act.topics[KIT.id+':'+t]).filter(Boolean), an=sum(all.map(x=>x.n)), ac=sum(all.map(x=>x.c));
    return {name,got,of,ever:an?Math.round(100*ac/an):null} }).filter(g=>g.of);
}
const splitBar=(got,of)=>(got>0?`<i class="g" style="flex:${got}"></i>`:'')+(of-got>0?`<i class="r" style="flex:${of-got}"></i>`:'');
// After a room mock: everyone's score, then each week with one bar per person. Everything here came from other
// people's browsers, so names are escaped and numbers are forced to be numbers.
function compareChart(list){
  const r1=n=>Math.round(n*10)/10, num=v=>Number(v)||0;
  list=[...list].sort((a,b)=>num(b.total)-num(a.total)||num(b.left)-num(a.left));
  const box=el('div','mastery compare'); box.append(el('h3',null,'The room'),
    el('table',null,'<tr><th>#</th><th>Name</th><th>Score</th><th>Time left</th></tr>'+list.map((r,k)=>`<tr><td>${k+1}</td><td>${esc(r.name)}</td><td>${num(r.total)} / ${num(r.n)}</td><td>${num(r.left)/60|0} min ${num(r.left)%60} s</td></tr>`).join('')),
    el('p','mkey','<i class="g"></i>right <i class="r"></i>wrong or left blank'));
  [...new Set(list.flatMap(r=>(r.groups||[]).map(g=>String(g.name))))].forEach(week=>{ const rows=el('div','mrows');
    list.forEach(r=>{ const g=(r.groups||[]).find(x=>String(x.name)===week); if(!g) return; const got=num(g.got), of=num(g.of), row=el('div','mbar');
      row.title=`${r.name}, ${week}: ${r1(got)} right and ${r1(of-got)} wrong out of ${of}`;
      row.append(el('span','mname',esc(r.name)), el('span','mtrack',splitBar(got,of)), el('span','mval',`${r1(got)} right, ${r1(of-got)} wrong`)); rows.append(row) });
    box.append(el('h4',null,esc(week)),rows) });
  return box;
}
function masteryChart(qs,marks){
  const groups=weekGroups(qs,marks);
  // One full-width bar per week, split in two: what was answered right (green, from the left) against what was not
  // (red, the rest). The counts are written beside every bar, so the colours are never the only way to read it.
  const box=el('div','mastery'), r1=n=>Math.round(n*10)/10;
  box.append(el('h3',null,KIT.weeks?'How this mock went, week by week':'How this mock went, topic by topic'),
    el('p','mkey','<i class="g"></i>right <i class="r"></i>wrong or left blank'));
  const list=el('div','mrows'); list.setAttribute('role','list');
  groups.forEach(g=>{ const pct=Math.round(100*g.got/g.of), lost=r1(g.of-g.got), row=el('div','mbar'); row.setAttribute('role','listitem');
    row.title=`${g.name}: ${r1(g.got)} right and ${lost} wrong out of ${g.of} in this mock (${pct}%)`+(g.ever!=null?`. All time: ${g.ever}%.`:'');
    row.append(el('span','mname',esc(g.name)),
      el('span','mtrack',splitBar(g.got,g.of)),
      el('span','mval',`${r1(g.got)} right, ${lost} wrong`+(g.ever!=null?` <small>all time ${g.ever}%</small>`:'')));
    list.append(row) });
  box.append(list); return box;
}
/* ---------- mock history: each finished mock is kept in this browser, so a result survives a refresh and can be set against the one before ---------- */
// ponytail: this browser only, newest 15. The server already keeps each signed-in score with its missed questions; sync from there if people ask.
const rnd1=n=>Math.round(n*10)/10, HIST_KEY='sk.mocks.'+KIT.id, when=t=>new Date(t).toLocaleString(undefined,{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
const pastMocks=()=>{try{const h=JSON.parse(localStorage.getItem(HIST_KEY)); return Array.isArray(h)?h:[]}catch{return []}};
function remember(rec){ const h=[rec,...pastMocks()].slice(0,15);
  while(h.length){ try{localStorage.setItem(HIST_KEY,JSON.stringify(h)); return}catch{h.pop()} } }   // storage full: drop the oldest until it fits
const marksOf=rec=>rec.qs.map((q,k)=>mark(q,rec.states[k]));   // marked afresh each time, so old mocks follow the current marking rules
// what changed since the mock before it of the same length and difficulty
function versusLast(rec){
  const N=rec.qs.length, prev=pastMocks().find(h=>h.at<rec.at&&h.qs.length===N&&h.level===rec.level); if(!prev) return null;
  const now=marksOf(rec), then=marksOf(prev), diff=rnd1(sum(now)-sum(then)), lostThen=new Set(prev.qs.filter((q,k)=>then[k]<1).map(q=>q.q));
  const again=[...new Set(rec.qs.filter((q,k)=>now[k]<1&&lostThen.has(q.q)).map(q=>q.q))];
  const box=el('div','wk'); box.append(el('h3',null,'Against your last one'),
    el('p',null,`${when(prev.at)}: ${rnd1(sum(then))} / ${N}. `+(diff>0?`<b>Up ${diff}.</b>`:diff<0?`<b>Down ${-diff}.</b>`:'<b>The same score.</b>')));
  if(again.length) box.append(el('p',null,`Missed both times (${again.length}):`), el('ul',null,again.map(t=>`<li>${esc(t)}</li>`).join('')));
  else if(lostThen.size) box.append(el('p','muted','Nothing you missed last time was missed again.'));
  return box;
}
// the result page, for a mock just finished or one opened from the history
function showResult(rec,{note,compare,past}={}){
  const b=$('#mbox'), N=rec.qs.length; b.innerHTML='';
  const ws=rec.qs.map((q,k)=>widget(q,rec.states[k])), total=sum(ws.map(x=>x.score()));
  const again=el('button','btn primary',past?'Back to the mock menu':'Take another mock'); again.onclick=()=>{b.classList.remove('only-wrong'); mockIntro()};
  b.append(el('h2',null,(rec.level!=='normal'?`Result · ${LEVELS[rec.level]}`:'Result')+(past?' · '+when(rec.at):'')), el('p','score',`${rnd1(total)} / ${N}`),
    el('p','muted',rec.left<=0?'Time ran out.':`Finished with ${rec.left/60|0} min ${rec.left%60} s to spare.`), again);
  if(note) b.append(el('p','muted',note));
  if(compare) b.append(compare);
  const vs=versusLast(rec); if(vs) b.append(vs);
  b.append(masteryChart(rec.qs,ws.map(x=>x.score())));
  const missed=ws.filter(x=>x.score()<1).length, only=el('button','chip',`Only show the ${missed} I got wrong`); only.setAttribute('aria-pressed',missed>0);
  only.onclick=()=>{const on=only.getAttribute('aria-pressed')!=='true'; only.setAttribute('aria-pressed',on); b.classList.toggle('only-wrong',on)};
  b.classList.toggle('only-wrong',missed>0); if(missed) b.append(only);
  ws.forEach((x,k)=>{x.reveal(); const s=el('div','wk res'+(x.score()===1?' ok':'')); s.append(el('span','eyebrow',`Question ${k+1} · ${label(rec.qs[k])}`),x.node); b.append(s)});
  window.scrollTo(0,0);
}
function historyBox(){
  const h=pastMocks(), box=el('div','wk'); if(!h.length) return null;
  const t=el('table',null,'<tr><th>When</th><th>Paper</th><th>Score</th><th></th></tr>');
  h.forEach(rec=>{ const tr=el('tr',null,`<td>${when(rec.at)}</td><td>${rec.qs.length} questions · ${esc(LEVELS[rec.level]||'Normal')}</td><td>${rnd1(sum(marksOf(rec)))} / ${rec.qs.length}</td>`),
    td=el('td'), open=el('button','chip','Review'); open.onclick=()=>showResult(rec,{past:true}); td.append(open); tr.append(td); t.append(tr) });
  box.append(el('h3',null,'Your past mocks'),t,el('p','muted small','Kept in this browser: the newest 15, with every question and your answers.'));
  return box;
}
const localPaper=full=>paperAt(full,level);   // a paper set on this device at the current difficulty
// `shared` is set for a room mock: {qs, left, waiting(), done(summary)}, see mockRoom
// A mock in progress is kept in this browser as it is sat, so a refresh or a closed tab does not lose it.
// The clock is a finishing time, not a countdown: it keeps running while the page is away.
const LIVE_KEY='sk.mock.live.'+KIT.id;
const liveMock=()=>{try{const m=JSON.parse(localStorage.getItem(LIVE_KEY)); return m&&Array.isArray(m.qs)&&Array.isArray(m.states)&&m.endsAt?m:null}catch{return null}};
const dropLive=()=>{try{localStorage.removeItem(LIVE_KEY)}catch{}};
const hasAnswer=s=>!!s&&((s.sel&&s.sel.length>0)||(s.vals&&s.vals.some(v=>v&&String(v).trim())));
// `resume` is what liveMock() returned, when a paper is being picked up again
async function mockStart(full,shared,resume){
  const b=$('#mbox'), K=window.studyKit, lvl=resume?.lvl||level, ranked=resume?!!resume.ticket:!shared&&!!(K?.sb&&K.profile);
  // Signed in: the server sets the paper and marks it, so a leaderboard score cannot be posted by hand.
  // Guests, or anyone whose connection to the server fails, sit a paper set on their own device, unranked.
  let qs=resume?.qs||shared?.qs||null, ticket=resume?.ticket||null;
  if(ranked&&!resume){ b.innerHTML=''; b.append(el('p','muted','Setting your paper…'));
    const r=await K.sb.functions.invoke('mock',{body:{action:'start',kit:KIT.id,full,level:lvl}}).catch(()=>({}));
    if(r.data?.qs){ qs=r.data.qs; ticket=r.data.ticket } }
  if(!qs) qs=localPaper(full);
  const MOCK_N=qs.length, states=resume?.states||qs.map(()=>undefined), flags=new Set(resume?.flags||[]);
  let i=Math.min(resume?.i||0,MOCK_N-1), w, ended=false;
  const endsAt=resume?.endsAt||Date.now()+(shared?.left??mockSize()[full?1:3]*60)*1000, timeLeft=()=>Math.round((endsAt-Date.now())/1000); let left=timeLeft();
  const answered=hasAnswer;
  const keep=()=>{ if(shared||ended) return; try{localStorage.setItem(LIVE_KEY,JSON.stringify({full,lvl,ticket,qs,states,flags:[...flags],i,endsAt}))}catch{} };   // a room mock is not kept: the room would be gone
  const timer=el('span','timer');
  const tick=()=>{timer.textContent=`${String(left/60|0).padStart(2,'0')}:${String(left%60).padStart(2,'0')} left`; timer.classList.toggle('low',left<180)};
  const save=()=>{ if(w) states[i]=w.state() };
  const clock=setInterval(()=>{left=timeLeft(); tick(); if(left%5===0){save(); keep()} if(left<=0) finish()},1000);   // every 5 s, so typing is kept too
  function paint(){
    b.innerHTML=''; w=widget(qs[i],states[i]);
    const head=el('div','ctl'); head.append(el('span','eyebrow',`Question ${i+1} of ${MOCK_N} · ${FORMATS[qs[i].t]}`),timer);
    const nav=el('div','ctl'), back=el('button','btn','Back'), next=el('button','btn primary',i<MOCK_N-1?'Next':'Finish and mark');
    back.disabled=i===0; back.onclick=()=>{save(); i--; paint()};
    next.onclick=()=>{save(); if(i<MOCK_N-1){i++; paint()} else finish()};
    const flag=el('button','btn',flags.has(i)?'Remove flag':'Flag for later'); flag.onclick=()=>{flags.has(i)?flags.delete(i):flags.add(i); save(); paint()};
    // every question by number: filled = answered, ringed = flagged
    const grid=el('div','qnav'); grid.setAttribute('aria-label','Jump to a question');
    qs.forEach((_,k)=>{ const done=answered(states[k]), g=el('button','qn'+(k===i?' cur':'')+(done?' done':'')+(flags.has(k)?' flag':''),k+1);
      g.setAttribute('aria-label',`Question ${k+1}${done?', answered':', not answered'}${flags.has(k)?', flagged':''}`); if(k===i) g.setAttribute('aria-current','true');
      g.onclick=()=>{save(); i=k; paint()}; grid.append(g) });
    nav.append(back,next,flag); b.append(head,w.node,nav,grid); window.scrollTo(0,0); keep();
  }
  async function finish(){
    if(ended) return; save(); keep(); ended=true; clearInterval(clock); w=null; b.innerHTML='';   // kept once more, in case marking cannot be reached
    let compare=null;
    if(shared){ // a room mock: nothing is shown until everyone has finished, so nobody can pass answers on
      const m=qs.map((q,k)=>mark(q,states[k]));
      b.append(el('h2',null,'Finished'),el('p',null,'Your answers are in. Scores, graphs and the answers appear for everyone once the whole room has finished.'),shared.waiting());
      compare=await shared.done({total:Math.round(sum(m)*10)/10,n:MOCK_N,left:Math.max(left,0),groups:weekGroups(qs,m).map(g=>({name:g.name,got:g.got,of:g.of}))});
      b.innerHTML=''; }
    let note=shared?'A room mock: these are not ranked.':ranked?'This paper was set on your device because the marking server could not be reached, so it is not on the leaderboard.':'Sign in from the top bar to put your mock scores on the leaderboard.';
    if(ticket){ // the paper on this device has no answers in it: the server marks it and sends the answers back
      b.append(el('p','muted','Marking…'));
      const r=await K.sb.functions.invoke('mock',{body:{action:'submit',ticket,states:states.map(s=>{if(!s) return s; const {hl,...answer}=s; return answer})}}).catch(()=>({}));
      b.innerHTML='';
      if(!r.data?.qs){ const again=el('button','btn primary','Try marking again'); again.onclick=()=>{ended=false; finish()};
        b.append(el('h2',null,'Not marked yet'),el('p',null,'The marking server could not be reached. Your answers are still here.'),again); return }
      qs=r.data.qs; note=r.data.saved?`Score saved to the leaderboard${lvl!=='normal'?' as '+LEVELS[lvl]:''}.`:'Score not saved: '+r.data.reason+'.';
    }
    qs.forEach((q,k)=>record(q,mark(q,states[k])));
    const rec={at:Date.now(),level:lvl,left:Math.max(left,0),qs,states:states.map(st=>{if(!st) return null; const {hl,...answer}=st; return answer})};
    dropLive(); remember(rec); showResult(rec,{note,compare});
  }
  tick(); left<=0?finish():paint();   // a paper picked up after its time ran out is marked as it stood
}
mockIntro();
show(location.hash.slice(1)||'notes');
}
