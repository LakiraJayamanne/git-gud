// Shared by every page of the site: saved appearance settings and their dialog, the activity log that
// feeds the streak and heatmap, and recall mode for notes. Everything is stored in this browser only.
(()=>{
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const root=document.documentElement;

/* ---------- appearance ---------- */
const THEMES={
  light:   {dark:false,bg:'#f7f3f9',surface:'#ffffff',sunk:'#efe9f5',fg:'#262033',muted:'#6b6480',line:'#e2dbec',hdr:'#e9e2f2'},
  paper:   {dark:false,bg:'#f6f1e7',surface:'#fffdf8',sunk:'#eee7da',fg:'#2b2620',muted:'#6e6557',line:'#e0d6c4',hdr:'#e9e0cf'},
  dusk:    {dark:true, bg:'#1d1a2b',surface:'#28243a',sunk:'#221f33',fg:'#f2edf7',muted:'#aaa2c0',line:'#3a3552',hdr:'#322d47'},
  midnight:{dark:true, bg:'#1a1a1a',surface:'#282828',sunk:'#212121',fg:'#eff1f6',muted:'#a3a3a3',line:'#3e3e3e',hdr:'#333333'},
  ocean:   {dark:true, bg:'#0f1b26',surface:'#192a38',sunk:'#14222e',fg:'#e9f1f7',muted:'#96aabb',line:'#2a4052',hdr:'#22384a'},
};
const SEMANTIC={false:{pk:'#0f8f76',fk:'#c2551b',good:'#1f8a4c',bad:'#c23b3b',warn:'#b07a00'},
                true: {pk:'#6fd6bd',fk:'#f0904f',good:'#4cc47f',bad:'#f07070',warn:'#e3b341'}};
const ACCENTS={amber:['#f0a030','#ffbd69'],teal:['#2bb596','#6fd6bd'],rose:['#f0708a','#ff9db0'],violet:['#8f7dff','#b3a6ff'],blue:['#4f8ff7','#8ab4ff']}; // [light, dark]
const FONTS={atkinson:'"Atkinson Hyperlegible Next","Atkinson Hyperlegible",system-ui,sans-serif',system:'system-ui,sans-serif',
  mono:'"JetBrains Mono",ui-monospace,Consolas,monospace',serif:'Georgia,"Times New Roman",serif'};
const SIZES={small:'15px',medium:'17px',large:'19px',larger:'21px'};
const DEFAULTS={theme:'system',accent:'amber',font:'atkinson',size:'medium',glow:true,motion:true};
const prefs={...DEFAULTS,...load('sk.prefs',{})};
const sysDark=matchMedia('(prefers-color-scheme:dark)');

function apply(){
  const t=THEMES[prefs.theme]||THEMES[sysDark.matches?'dusk':'light'], set=(k,v)=>root.style.setProperty('--'+k,v);
  Object.entries({...t,...SEMANTIC[t.dark]}).forEach(([k,v])=>k!=='dark'&&set(k,v));
  const a=(ACCENTS[prefs.accent]||ACCENTS.amber)[t.dark?1:0];
  set('accent',a); set('amber',a); set('link',t.dark?a:`color-mix(in srgb,${a} 60%,#000)`);
  set('sans',FONTS[prefs.font]||FONTS.atkinson); set('fs',SIZES[prefs.size]||SIZES.medium);
  prefs.glow?root.style.removeProperty('--glow'):set('glow',0);
  root.style.colorScheme=t.dark?'dark':'light'; root.dataset.theme=t.dark?'dark':'light';
  root.classList.toggle('calm',!prefs.motion);
}
apply(); sysDark.addEventListener('change',apply);

/* ---------- activity log: streak, heatmap, per-topic accuracy ---------- */
const act=load('sk.act',{days:{},topics:{}});
const dayKey=d=>d.toLocaleDateString('en-CA');           // YYYY-MM-DD in local time
const shift=(d,n)=>{const x=new Date(d); x.setDate(x.getDate()+n); return x};
const kit={
  act,
  log(kitId,topic,score){                                 // call once per answered question, score 0..1
    const d=act.days[dayKey(new Date())]??={n:0,c:0}, t=act.topics[kitId+':'+topic]??={n:0,c:0};
    d.n++; d.c+=score; t.n++; t.c+=score; save('sk.act',act);
  },
  streak(){ let d=new Date(), n=0; if(!act.days[dayKey(d)]) d=shift(d,-1);    // today not started yet does not break it
    while(act.days[dayKey(d)]){n++; d=shift(d,-1)} return n },
  totals(){ const v=Object.values(act.days); return {n:v.reduce((a,x)=>a+x.n,0),c:v.reduce((a,x)=>a+x.c,0),today:act.days[dayKey(new Date())]?.n||0,days:v.length} },
  heatmap(node,weeks=20){                                 // GitHub and LeetCode style: one column per week, Monday at the top
    const today=new Date(), start=shift(today,-((today.getDay()+6)%7)-7*(weeks-1));
    let html='';
    for(let i=0;i<weeks*7;i++){ const d=shift(start,i); if(d>today){html+='<i class="off"></i>'; continue}
      const n=act.days[dayKey(d)]?.n||0, lvl=n===0?0:n<10?1:n<25?2:n<50?3:4;
      html+=`<i data-l="${lvl}" title="${n} question${n===1?'':'s'} on ${d.toLocaleDateString(undefined,{day:'numeric',month:'short'})}"></i>` }
    node.className='sk-heat'; node.style.setProperty('--weeks',weeks); node.innerHTML=html;
    node.setAttribute('role','img'); node.setAttribute('aria-label',`Activity over the last ${weeks} weeks: ${kit.totals().n} questions on ${kit.totals().days} days`);
  },
};
window.studyKit=kit;

/* ---------- styles for what this file adds ---------- */
document.head.append(Object.assign(document.createElement('style'),{textContent:`
html.calm *,html.calm *::before,html.calm *::after{animation:none!important;transition:none!important}
.sk-open{position:fixed;right:16px;bottom:16px;z-index:20;font:600 .82rem var(--mono,monospace);padding:9px 14px;border-radius:999px;border:1px solid var(--line);background:var(--surface);color:var(--fg);cursor:pointer;box-shadow:0 10px 30px -14px rgb(0 0 0/.6)}
.sk-open:hover{border-color:var(--accent)}
.sk-open.in{position:static;box-shadow:none;padding:6px 12px;background:none}
.sk-dlg{border:1px solid var(--line);border-radius:22px;background:var(--surface);color:var(--fg);padding:24px;width:min(440px,calc(100vw - 32px));font:400 1rem/1.5 var(--sans)}
.sk-dlg::backdrop{background:rgb(0 0 0/.5);backdrop-filter:blur(3px)}
.sk-dlg h2{font:800 1.2rem var(--mono,monospace);margin:0 0 4px}
.sk-dlg p{margin:0 0 16px;color:var(--muted);font-size:.9rem}
.sk-dlg label{display:grid;grid-template-columns:1fr 1.3fr;gap:12px;align-items:center;padding:7px 0;font-size:.95rem}
.sk-dlg select{font:inherit;font-size:.95rem;padding:7px 9px;border-radius:10px;border:1px solid var(--line);background:var(--sunk);color:var(--fg);width:100%}
.sk-dlg input[type=checkbox]{width:20px;height:20px;accent-color:var(--accent);justify-self:start}
.sk-dlg .sw{display:flex;gap:8px}
.sk-dlg .sw button{width:30px;height:30px;border-radius:50%;border:2px solid transparent;cursor:pointer;padding:0}
.sk-dlg .sw button[aria-pressed=true]{border-color:var(--fg);outline:2px solid var(--surface);outline-offset:-4px}
.sk-dlg .end{display:flex;justify-content:space-between;gap:10px;margin-top:18px}
.sk-dlg .end button{font:600 .9rem var(--mono,monospace);padding:9px 16px;border-radius:999px;border:1px solid var(--line);background:none;color:var(--fg);cursor:pointer}
.sk-dlg .end button.go{background:var(--accent);border-color:var(--accent);color:#1d1a2b}
.sk-dlg :focus-visible,.sk-open:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.sk-heat{display:grid;grid-auto-flow:column;grid-template-rows:repeat(7,1fr);grid-auto-columns:1fr;gap:3px;max-width:calc(var(--weeks)*17px)}
.sk-heat i{aspect-ratio:1;border-radius:3px;background:color-mix(in srgb,var(--fg) 9%,transparent)}
.sk-heat i.off{visibility:hidden}
.sk-heat i[data-l="1"]{background:color-mix(in srgb,var(--accent) 35%,var(--sunk))}
.sk-heat i[data-l="2"]{background:color-mix(in srgb,var(--accent) 58%,var(--sunk))}
.sk-heat i[data-l="3"]{background:color-mix(in srgb,var(--accent) 80%,var(--sunk))}
.sk-heat i[data-l="4"]{background:var(--accent)}
.recall .wk~.wk mark{color:transparent;cursor:pointer;user-select:none}
.recall .wk~.wk mark.shown{color:inherit;cursor:default}
.recall .wk~.wk mark:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
`}));

/* ---------- settings dialog ---------- */
const opt=(o,cur)=>Object.entries(o).map(([v,l])=>`<option value="${v}"${v===cur?' selected':''}>${l}</option>`).join('');
function settings(){
  const d=document.createElement('dialog'); d.className='sk-dlg'; d.setAttribute('aria-labelledby','sk-t');
  d.innerHTML=`<h2 id="sk-t">Settings</h2><p>Saved in this browser and used on every kit.</p>
  <label>Theme<select name="theme">${opt({system:'Match my device',light:'Light',paper:'Paper',dusk:'Dusk',midnight:'Midnight',ocean:'Ocean'},prefs.theme)}</select></label>
  <label>Accent colour<span class="sw">${Object.entries(ACCENTS).map(([k,c])=>`<button type="button" data-a="${k}" style="background:${c[1]}" aria-label="${k}" aria-pressed="${k===prefs.accent}"></button>`).join('')}</span></label>
  <label>Reading font<select name="font">${opt({atkinson:'Atkinson Hyperlegible',system:'System default',serif:'Serif',mono:'JetBrains Mono'},prefs.font)}</select></label>
  <label>Text size<select name="size">${opt({small:'Small',medium:'Medium',large:'Large',larger:'Larger'},prefs.size)}</select></label>
  <label>Background glow<input type="checkbox" name="glow"${prefs.glow?' checked':''}></label>
  <label>Animations<input type="checkbox" name="motion"${prefs.motion?' checked':''}></label>
  <div class="end"><button type="button" data-reset>Reset to defaults</button><button type="button" class="go" data-close>Done</button></div>`;
  const commit=()=>{save('sk.prefs',prefs); apply()};
  d.onchange=e=>{const t=e.target; if(!t.name) return; prefs[t.name]=t.type==='checkbox'?t.checked:t.value; commit()};
  d.onclick=e=>{const t=e.target;
    if(t.dataset.a){prefs.accent=t.dataset.a; d.querySelectorAll('[data-a]').forEach(b=>b.setAttribute('aria-pressed',b===t)); commit()}
    else if('reset' in t.dataset){Object.assign(prefs,DEFAULTS); commit(); d.close(); d.remove(); settings()}
    else if('close' in t.dataset||t===d) d.close()};
  d.onclose=()=>d.remove();
  document.body.append(d); d.showModal();
}
addEventListener('DOMContentLoaded',()=>{
  const b=Object.assign(document.createElement('button'),{className:'sk-open',textContent:'Settings',onclick:settings});
  const bar=document.querySelector('.bar-in, header.top');     // in the page's own top bar when it has one, floating otherwise
  if(bar){b.classList.add('in'); bar.append(b)} else document.body.append(b);

  /* ---------- recall mode: hide the highlighted terms in notes until they are clicked ---------- */
  const notes=document.querySelector('#v-notes');
  if(notes&&notes.querySelector('.wk~.wk mark')){
    const t=Object.assign(document.createElement('button'),{className:'btn',type:'button'}), marks=()=>notes.querySelectorAll('.wk~.wk mark');
    const paint=on=>{t.textContent=on?'Recall mode is on: click a blank to check it':'Recall mode: hide the highlighted terms'; t.setAttribute('aria-pressed',on);
      marks().forEach(m=>{m.classList.remove('shown'); on?m.setAttribute('tabindex',0):m.removeAttribute('tabindex')})};
    t.style.justifySelf='start'; t.onclick=()=>paint(notes.classList.toggle('recall'));
    const show=e=>{const m=e.target.closest?.('mark'); if(m&&notes.classList.contains('recall')&&(e.type==='click'||e.key==='Enter'||e.key===' ')){e.preventDefault(); m.classList.add('shown')}};
    notes.addEventListener('click',show); notes.addEventListener('keydown',show);
    (notes.querySelector('header')||notes).append(t); paint(false);
  }
});
})();
