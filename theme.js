// Shared by every page of the site: saved appearance settings and their dialog, the activity log that
// feeds the streak and heatmap, and recall mode for notes. Everything is stored in this browser only.
(()=>{
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const root=document.documentElement;

/* ---------- installable, and works offline (sw.js) ---------- */
{ const base=new URL('.',document.currentScript.src), tag=(rel,file)=>{ const l=document.createElement('link'); l.rel=rel; l.href=new URL(file,base); document.head.append(l) };
  tag('manifest','manifest.webmanifest'); tag('apple-touch-icon','icon-192.png');
  if('serviceWorker' in navigator&&base.origin===location.origin) addEventListener('load',()=>navigator.serviceWorker.register(new URL('sw.js',base)).catch(()=>{})) }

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
const DEFAULTS={theme:'system',accent:'amber',font:'atkinson',size:'medium',glow:false,motion:true};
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
    d.n++; d.c+=score; t.n++; t.c+=score; act.last={kit:kitId,topic,at:Date.now()}; save('sk.act',act); touch();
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

/* ---------- accounts: optional sign-in that carries settings, activity and the review queue between devices ---------- */
// Guests lose nothing: everything above works from localStorage. Signing in merges this browser with the account.
const SB_URL='https://mcfqkyifphesuggfzohy.supabase.co', SB_KEY='sb_publishable_8r2ajOFbQt7j4tFpnckWWw_19r3EERt';   // public by design; the rules are in supabase.sql
let sb=null, user=null, profile=null, canSync=false, pushTimer=0;
const allDue=()=>Object.fromEntries(Object.keys(localStorage).filter(k=>k.startsWith('sk.due.')).map(k=>[k.slice(7),load(k,{})]));
const busier=(a,b)=>!a?b:!b?a:(b.n>a.n?b:a);
function mergeIn(remote,withPrefs=true){
  for(const part of ['days','topics']) for(const [k,v] of Object.entries(remote.activity?.[part]||{})) act[part][k]=busier(act[part][k],v);
  const rl=remote.activity?.last; if(rl&&(!act.last||rl.at>act.last.at)) act.last=rl;   // the most recent work, whichever device it was on
  save('sk.act',act);
  for(const [kitId,items] of Object.entries(remote.due||{})){ const mine=load('sk.due.'+kitId,{});
    // ponytail: a question cleared on one device can come back from another. Harmless for a review queue; needs tombstones to fix.
    for(const [k,v] of Object.entries(items)) if(!mine[k]||v.at>mine[k].at) mine[k]=v;
    save('sk.due.'+kitId,mine) }
  if(withPrefs&&Object.keys(remote.prefs||{}).length){Object.assign(prefs,remote.prefs); save('sk.prefs',prefs); apply()}
}
async function push(){ clearTimeout(pushTimer); pushTimer=0; if(!canSync||!user) return;
  // Read before writing, so a second device left open cannot overwrite newer counts with its stale copy.
  const cur=await sb.from('user_state').select('activity,due').eq('id',user.id).maybeSingle(); if(cur.data) mergeIn(cur.data,false);
  await sb.from('user_state').upsert({id:user.id,prefs,activity:act,due:allDue(),updated_at:new Date().toISOString()}) }
function touch(){ if(canSync){clearTimeout(pushTimer); pushTimer=setTimeout(push,4000)} }
async function loadAccount(){
  profile=null; canSync=false; if(!user){ dispatchEvent(new Event('sk-sync')); return }   // pages repaint on sign-out too
  const p=await sb.from('profiles').select('name').eq('id',user.id).maybeSingle();
  if(p.error){ profile={name:user.user_metadata?.name||'Student'}; return }       // database not upgraded yet: sign-in still works, nothing syncs
  profile=p.data;
  if(!profile&&user.user_metadata?.name){ const r=await sb.from('profiles').insert({id:user.id,name:user.user_metadata.name}); if(!r.error) profile={name:user.user_metadata.name} }
  if(!profile) return;                                                            // no name yet, or it was taken: the account dialog asks for one
  const st=await sb.from('user_state').select('prefs,activity,due,share').eq('id',user.id).maybeSingle();
  if(st.error) return;
  canSync=true; kit.share=!!st.data?.share;
  if(st.data) mergeIn(st.data);
  await push(); dispatchEvent(new Event('sk-sync'));
}
// Visitor counting: at most one record per browser, per page, per day. It holds a random id made in this browser,
// the page and the date: no account, no address, nothing about the device. Off when the browser asks not to be tracked.
function countVisit(){
  if(!/\.github\.io$/.test(location.hostname)||navigator.doNotTrack==='1'||navigator.webdriver) return;
  const page=(location.pathname.split('/').filter(Boolean).slice(1).join('/').replace(/\/?index\.html$|\.html$|\/$/g,'')||'home').slice(0,20);
  const today=dayKey(new Date()), seen=load('sk.seen',{}); if(seen[page]===today) return;
  let visitor=load('sk.visitor',null); if(!visitor){visitor=crypto.randomUUID(); save('sk.visitor',visitor)}
  // a second visit the same day is refused as a duplicate (23505), which is the count working, not a failure
  sb.from('visits').insert({visitor,page}).then(({error})=>{ if(!error||error.code==='23505'){seen[page]=today; save('sk.seen',seen)} });
}
function initAuth(){
  sb=window.supabase.createClient(SB_URL,SB_KEY);
  countVisit();
  // The callback must not call back into the client directly, hence the timeout.
  sb.auth.onAuthStateChange((ev,session)=>setTimeout(async()=>{
    const was=user?.id; user=session?.user||null;
    if(user?.id!==was) await loadAccount();
    paintAccount(); dispatchEvent(new Event('sk-auth'));
    if(ev==='PASSWORD_RECOVERY') account('recover'); else if(user&&!profile&&user.id!==was) account();
  },0));
}
// The dialog's sign-in and sign-up, for a page that draws its own form. Each resolves to an error message, or '' when it worked.
kit.signIn=async(email,password)=>{ if(!sb) return 'Still loading. Try again in a second.';
  const {error}=await sb.auth.signInWithPassword({email,password});
  return error?(error.message==='Invalid login credentials'?'Wrong email or password. New here? Fill in name as well and run signup().':error.message):'' };
kit.signUp=async(email,password,name)=>{ if(!sb) return 'Still loading. Try again in a second.';
  if(name.length<2||name.length>24) return 'name has to be 2 to 24 characters.';
  const r=await sb.from('profiles').select('name').ilike('name',name.replace(/[%_\\]/g,'\\$&')); if(!r.error&&r.data.length) return 'That name is taken. Try another.';
  const {error}=await sb.auth.signUp({email,password,options:{data:{name}}}); return error?error.message:'' };
Object.defineProperties(kit,{sb:{get:()=>sb},user:{get:()=>user},profile:{get:()=>profile},account:{value:m=>account(m)}});
kit.touch=touch; kit.account=m=>account(m);
kit.report=async(kitId,question,note)=>{ if(!sb) return false;
  const {error}=await sb.from('reports').insert({kit:kitId,question:question.slice(0,600),note:(note||'').slice(0,500)}); return !error };
if(window.supabase) initAuth();
else document.head.append(Object.assign(document.createElement('script'),{src:'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2',onload:initAuth}));
addEventListener('visibilitychange',()=>{ if(document.visibilityState==='hidden'&&pushTimer) push() });

let accountBtn=null;
function paintAccount(){ if(accountBtn) accountBtn.textContent=profile?profile.name:user?'Finish account':'Sign in' }
function account(mode){
  document.querySelector('.sk-dlg')?.remove();
  const d=document.createElement('dialog'); d.className='sk-dlg'; d.setAttribute('aria-labelledby','sk-t');
  const field=(name,label,type,extra='')=>`<label>${label}<input name="${name}" type="${type}" ${extra}></label>`;
  const end=inner=>`<p class="msg" role="status"></p><div class="end">${inner}</div>`;
  if(mode==='recover') d.innerHTML=`<h2 id="sk-t">Choose a new password</h2><p>You followed a password reset link.</p>
    <form>${field('password','New password','password','minlength="6" required autocomplete="new-password"')}${end('<span></span><button class="go">Save password</button>')}</form>`;
  else if(!user) d.innerHTML=`<h2 id="sk-t">Account</h2><p>Optional. Revising needs no account. Signing in keeps your streak, review queue and settings on every device, and puts your mock scores on the leaderboard.</p>
    <form>${field('email','Email','email','required autocomplete="email"')}${field('password','Password','password','minlength="6" required autocomplete="current-password"')}
    ${field('name','Display name <small>(new accounts only)</small>','text','maxlength="24" autocomplete="nickname"')}
    ${end('<button type="button" data-do="create">Create account</button><button class="go">Sign in</button>')}</form>
    <p class="foot"><button type="button" class="link" data-do="forgot">Forgot password</button> · <a href="${new URL('privacy.html',scriptBase)}">What is stored</a></p>`;
  else if(!profile) d.innerHTML=`<h2 id="sk-t">Choose a display name</h2><p>This is what others see on leaderboards. It has to be unique.</p>
    <form>${field('name','Display name','text','minlength="2" maxlength="24" required')}${end('<button type="button" data-do="out">Sign out</button><button class="go">Save name</button>')}</form>`;
  else d.innerHTML=`<h2 id="sk-t">${esc(profile.name)}</h2><p>${esc(user.email||'')}<br>${canSync?'Your settings, streak and review queue are synced to this account.':'Signed in. Syncing is not available yet.'}</p>
    ${canSync?`<label>Share my progress<input type="checkbox" name="share"${kit.share?' checked':''}></label><p>Lets anyone who knows your display name see your activity and wrong answers, for a tutor or study partner.</p>`:''}
    ${end('<button type="button" data-do="delete">Delete my account</button><button type="button" class="go" data-do="out">Sign out</button>')}
    <p class="foot"><a href="${new URL('privacy.html',scriptBase)}">What is stored</a> · <button type="button" class="link" data-do="close">Close</button></p>`;
  const say=t=>d.querySelector('.msg').textContent=t, val=n=>d.querySelector(`[name=${n}]`)?.value.trim()||'';
  const nameTaken=async n=>{const r=await sb.from('profiles').select('name').ilike('name',n.replace(/[%_\\]/g,'\\$&')); return !r.error&&r.data.length>0};
  const form=d.querySelector('form');
  if(form) form.onsubmit=async e=>{ e.preventDefault(); say('Working…');
    if(mode==='recover'){ const {error}=await sb.auth.updateUser({password:val('password')}); return error?say(error.message):d.close() }
    if(!user){ const {error}=await sb.auth.signInWithPassword({email:val('email'),password:val('password')}); return error?say(error.message==='Invalid login credentials'?'Wrong email or password. New here? Add a display name and choose Create account.':error.message):d.close() }
    const n=val('name'); if(await nameTaken(n)) return say('That name is taken. Try another.');
    const {error}=await sb.from('profiles').insert({id:user.id,name:n}); if(error) return say(error.code==='23505'?'That name is taken. Try another.':error.message);
    await loadAccount(); paintAccount(); dispatchEvent(new Event('sk-auth')); d.close() };
  d.onchange=async e=>{ if(e.target.name==='share'){ kit.share=e.target.checked; await sb.from('user_state').update({share:kit.share}).eq('id',user.id) } };
  d.onclick=async e=>{ const act=e.target.dataset?.do; if(e.target===d||act==='close') return d.close(); if(!act) return;
    if(act==='create'){ const n=val('name');
      if(!form.reportValidity()) return; if(n.length<2) return say('Add a display name of 2 to 24 characters to create an account.');
      say('Working…'); if(await nameTaken(n)) return say('That name is taken. Try another.');
      const {error}=await sb.auth.signUp({email:val('email'),password:val('password'),options:{data:{name:n}}}); return error?say(error.message):d.close() }
    if(act==='forgot'){ const em=val('email'); if(!em) return say('Type your email above first, then choose Forgot password.');
      const {error}=await sb.auth.resetPasswordForEmail(em,{redirectTo:location.origin+location.pathname});
      return say(error?error.message:'If that email has an account, a reset link is on its way. It can take a few minutes.') }
    if(act==='out'){ await push(); await sb.auth.signOut(); return d.close() }
    if(act==='delete'){ if(!confirm('Delete your account, your name, your scores, your synced progress and your files? This cannot be undone.')) return;
      // files first: once the login is gone nothing is allowed to remove them. Layout: <user id>/<kit>/<type>/<name> (see files.html)
      const st=sb.storage.from('sources'), under=async p=>(await st.list(p,{limit:1000})).data||[], paths=[];
      for(const k of await under(user.id)) for(const t of await under(user.id+'/'+k.name)) for(const f of await under(user.id+'/'+k.name+'/'+t.name)) paths.push(user.id+'/'+k.name+'/'+t.name+'/'+f.name);
      if(paths.length){ const r=await st.remove(paths); if(r.error) return say('Could not delete your files, so the account was kept: '+r.error.message) }
      const {error}=await sb.rpc('delete_me'); if(error) return say('Could not delete the account: '+error.message);
      await sb.auth.signOut(); return d.close() } };
  d.onclose=()=>d.remove();
  document.body.append(d); d.showModal();
}
const scriptBase=document.currentScript.src, esc=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

/* ---------- styles for what this file adds ---------- */
document.head.append(Object.assign(document.createElement('style'),{textContent:`
html.calm *,html.calm *::before,html.calm *::after{animation:none!important;transition:none!important}
.sk-open{position:fixed;right:16px;bottom:16px;z-index:20;font:600 .82rem var(--mono,monospace);padding:9px 14px;border-radius:999px;border:1px solid var(--line);background:var(--surface);color:var(--fg);cursor:pointer;box-shadow:0 10px 30px -14px rgb(0 0 0/.6)}
.sk-open:hover{border-color:var(--accent)}
.bar .bar-in .brand{margin-right:18px}
.sk-util{display:flex;align-items:center;gap:2px;margin-left:auto;padding-left:14px;border-left:1px solid var(--line)}
.sk-open.in{position:static;box-shadow:none;background:none;border:0;border-radius:8px;padding:6px 9px;color:var(--muted);font-weight:500}
.sk-open.in:hover{color:var(--fg);background:color-mix(in srgb,var(--fg) 8%,transparent)}
.sk-util .sk-open:last-child{color:var(--fg);font-weight:700}
.sk-util .sk-open:last-child::before{content:'';display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--accent);margin-right:7px}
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
.sk-dlg input:not([type=checkbox]){font:inherit;font-size:.95rem;padding:7px 9px;border-radius:10px;border:1px solid var(--line);background:var(--sunk);color:var(--fg);width:100%;box-sizing:border-box}
.sk-dlg small{color:var(--muted)}
.sk-dlg .msg{min-height:1.4em;margin:10px 0 0;color:var(--fg)}
.sk-dlg .foot{margin:16px 0 0;font-size:.88rem}
.sk-dlg .foot a,.sk-dlg .link{color:var(--link,var(--accent));background:none;border:0;padding:0;font:inherit;cursor:pointer;text-decoration:underline}
.sk-dlg :focus-visible,.sk-open:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.sk-heat{display:grid;grid-auto-flow:column;grid-template-rows:repeat(7,1fr);grid-auto-columns:1fr;gap:3px;max-width:calc(var(--weeks)*17px)}
.sk-heat i{aspect-ratio:1;border-radius:3px;background:color-mix(in srgb,var(--fg) 9%,transparent)}
.sk-heat i.off{visibility:hidden}
.sk-heat i[data-l="1"]{background:color-mix(in srgb,var(--accent) 35%,var(--sunk))}
.sk-heat i[data-l="2"]{background:color-mix(in srgb,var(--accent) 58%,var(--sunk))}
.sk-heat i[data-l="3"]{background:color-mix(in srgb,var(--accent) 80%,var(--sunk))}
.sk-heat i[data-l="4"]{background:var(--accent)}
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
  <label>Background tint<input type="checkbox" name="glow"${prefs.glow?' checked':''}></label>
  <label>Animations<input type="checkbox" name="motion"${prefs.motion?' checked':''}></label>
  <div class="end"><button type="button" data-reset>Reset to defaults</button><button type="button" class="go" data-close>Done</button></div>`;
  const commit=()=>{save('sk.prefs',prefs); apply(); touch()};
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
  accountBtn=Object.assign(document.createElement('button'),{className:'sk-open',onclick:()=>account()}); paintAccount();
  // site controls sit apart from a page's own tabs: pushed to the far end, behind a divider, as plain text buttons
  if(bar){ const util=document.createElement('span'); util.className='sk-util'; b.classList.add('in'); accountBtn.classList.add('in'); util.append(b,accountBtn); bar.append(util) }
  else {accountBtn.style.right='110px'; document.body.append(b,accountBtn)}

  /* ---------- the standard notes layout (see kit.css): contents rail, tools rail, recall mode ---------- */
  const notes=document.querySelector('#v-notes'); if(!notes) return;
  const mk=(t,c,h)=>{const e=document.createElement(t); if(c) e.className=c; if(h!=null) e.innerHTML=h; return e};
  const kitId=location.pathname.split('/').filter(Boolean).pop()?.replace(/\.html$/,'')||'kit';
  const head=notes.querySelector(':scope>header'), secs=[...notes.querySelectorAll(':scope>.wk')];
  const body=secs.filter(s=>!s.hasAttribute('data-ref')), refs=secs.filter(s=>s.hasAttribute('data-ref'));
  const main=mk('div','nk-main'), toc=mk('nav','nk-toc'), side=mk('aside','nk-side');
  toc.setAttribute('aria-label','Sections of these notes'); toc.append(mk('b',null,'On this page'));
  side.setAttribute('aria-label','Study tools');
  const tabTo=v=>document.querySelector(`.tab[data-view="${v}"]`);

  // today
  const today=mk('div','nk-card'); side.append(today);
  const paintToday=()=>{const t=kit.totals(); today.innerHTML=`<h3>Today</h3><div class="nk-today"><div><b>${kit.streak()}</b><span>day streak</span></div><div><b>${t.today}</b><span>answered today</span></div></div>`};
  paintToday(); addEventListener('sk-sync',paintToday);

  // tools: test the section you are reading, review what is due, recall mode
  const tools=mk('div','nk-card','<h3>Study tools</h3>'), where=mk('p'), quizBtn=mk('button','btn'), dueBtn=mk('button','btn'), recallBtn=mk('button','btn');
  [quizBtn,dueBtn,recallBtn].forEach(b=>b.type='button');
  let current=body[0];
  const paintTools=()=>{ const name=current?.dataset.title||current?.querySelector('h2')?.textContent||'';
    where.textContent=name?'Reading: '+name:''; const own=current?.querySelector('.selftest');
    quizBtn.textContent=own?'Quiz yourself on this section':'Go to the quiz'; quizBtn.hidden=!own&&!tabTo('quiz');
    const n=Object.values(load('sk.due.'+kitId,{})).filter(d=>d.at<=Date.now()).length;
    dueBtn.hidden=!n||!tabTo('quiz'); dueBtn.textContent=`Review ${n} missed question${n===1?'':'s'}` };
  quizBtn.onclick=()=>(current?.querySelector('.selftest')||tabTo('quiz'))?.click();
  dueBtn.onclick=()=>tabTo('quiz')?.click();
  tools.append(where,quizBtn,dueBtn); side.append(tools);

  // recall mode: the kit's <mark> terms, or its bold terms when it has no marks
  const marks=body.flatMap(s=>[...s.querySelectorAll('mark')]);
  const terms=marks.length?marks:body.flatMap(s=>[...s.querySelectorAll(':is(p,li,td)>:is(b,strong)')]);
  if(terms.length){
    terms.forEach(m=>m.classList.add('rc'));
    const paint=on=>{recallBtn.textContent=on?'Recall mode is on: click a blank to check it':'Recall mode: hide the key terms'; recallBtn.setAttribute('aria-pressed',on);
      terms.forEach(m=>{m.classList.remove('shown'); on?m.setAttribute('tabindex',0):m.removeAttribute('tabindex')})};
    recallBtn.onclick=()=>paint(notes.classList.toggle('recall'));
    const reveal=e=>{const m=e.target.closest?.('.rc'); if(m&&notes.classList.contains('recall')&&(e.type==='click'||e.key==='Enter'||e.key===' ')){e.preventDefault(); m.classList.add('shown')}};
    notes.addEventListener('click',reveal); notes.addEventListener('keydown',reveal);
    tools.append(recallBtn); paint(false);
  }

  // one section on screen at a time: the contents rail, the chips and the two buttons under the section switch between them
  const nav=mk('div','ctl'), prev=mk('button','btn'), next=mk('button','btn'), nameOf=s=>s?.dataset.title||s?.querySelector('h2')?.textContent||'Section';
  prev.type=next.type='button'; nav.append(prev,next);
  const go=(s,scroll)=>{ const i=body.indexOf(s), last=i===body.length-1, gated=!!s._gate&&!s._passed();   // engine.js adds the 3-question checkpoint
    current=s; body.forEach(x=>{x.hidden=x!==s; x._link.setAttribute('aria-current',x===s); x._link.classList.toggle('done',!!x._passed?.())});
    prev.hidden=!i; next.hidden=last&&!gated; prev.textContent='← '+nameOf(body[i-1]);
    next.textContent=gated?(last?'Finish: 3 questions':'3 questions, then '+nameOf(body[i+1])+' →'):nameOf(body[i+1])+' →';
    prev.onclick=()=>go(body[i-1],1); next.onclick=()=>{ const on=()=>go(body[i+1]||s,1); gated?s._gate(on):on() };
    try{localStorage.setItem('sk.sec.'+kitId,i)}catch{}; paintTools(); if(scroll) notes.scrollIntoView() };
  body.forEach(s=>{ const b=mk('button','nk-link'); b.type='button'; b.textContent=nameOf(s); b.onclick=()=>go(s,1); s._link=b; s._show=b.onclick; toc.append(b) });

  // Every diagram points at one shared arrowhead (url(#ah)). The browser uses the first one in the page, and that one
  // sits in a section that is now usually hidden, so keep a copy at the top of the page that is always rendered.
  const ah=notes.querySelector('.dg marker');
  if(ah){ const sv=document.createElementNS('http://www.w3.org/2000/svg','svg'); sv.setAttribute('class','dg'); sv.setAttribute('aria-hidden','true');
    sv.setAttribute('width',0); sv.setAttribute('height',0); sv.style.position='absolute'; sv.innerHTML='<defs>'+ah.outerHTML+'</defs>'; document.body.prepend(sv) }
  head?.classList.add('nk-head'); main.append(...body); side.append(...refs);
  main.append(nav); notes.classList.add('nk'); notes.append(toc,side,main);
  let saved=0; try{saved=+localStorage.getItem('sk.sec.'+kitId)||0}catch{}; if(body.length) go(body[saved]||body[0]);
});
})();
