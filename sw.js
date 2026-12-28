// Lets the site be installed and opened with no signal. Network first: whoever is online always gets the live page, and the
// saved copy is only used when the network fails or takes too long. So there is no version number to bump on a release.
const CACHE='git-gud', WAIT=4000, KITS=['co2101-final','co2101','co2102','co2123','co2301'];
const SHELL=['./','theme.js','exams.js','calendar.html','engine.js','engine.css','kit.css','favicon.svg',...KITS.map(k=>k+'/'),...KITS.filter(k=>k!=='co2123').map(k=>k+'/kit.js')];
const LIBS=['cdn.jsdelivr.net','fonts.googleapis.com','fonts.gstatic.com'];   // code and fonts. Never Supabase: accounts, scores and files are not saved here
self.addEventListener('install',e=>{ self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c=>Promise.allSettled(SHELL.map(u=>c.add(u))))) });
self.addEventListener('activate',e=>e.waitUntil(Promise.all([self.clients.claim(),caches.open(CACHE).then(async c=>{ for(const r of await c.keys()) if(r.url.includes('/gcse-maths/')) await c.delete(r) })])));
self.addEventListener('fetch',e=>{ const r=e.request, u=new URL(r.url), own=u.origin===location.origin;
  if(r.method!=='GET'||r.headers.has('range')||!(own||LIBS.includes(u.hostname))) return;
  e.respondWith((async()=>{ const c=await caches.open(CACHE), old=()=>c.match(own?u.origin+u.pathname:r.url);
    const net=(own?fetch(r):fetch(r.url,{mode:'cors',credentials:'omit'})).then(res=>{ if(res.ok) e.waitUntil(c.put(own?u.origin+u.pathname:r.url,res.clone())); return res });
    const kept=await old(); if(!kept) return net;
    return Promise.race([net.then(res=>res.status>=500?kept:res).catch(()=>kept), new Promise(ok=>setTimeout(ok,WAIT,kept))]) })()) });
