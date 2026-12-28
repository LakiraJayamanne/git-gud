// node scripts/test-offline.mjs <site folder> <empty folder for a browser profile> : visit once, stop the server, everything still opens
import {spawn} from 'node:child_process';
import http from 'node:http'; import {readFile} from 'node:fs/promises'; import {extname,join} from 'node:path';
const [root,profile]=process.argv.slice(2), port=9345, web=8799, TYPE={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json','.json':'application/json'};
let stamp='', down=false;
const srv=http.createServer(async(q,s)=>{ if(down) return q.socket.destroy(); let p=decodeURIComponent(q.url.split('?')[0]); if(p.endsWith('/')) p+='index.html';
  try{ let b=await readFile(join(root,p)); if(p==='/theme.js') b=b+`\nwindow.STAMP='${stamp}';`; s.writeHead(200,{'content-type':TYPE[extname(p)]||'text/plain','cache-control':'no-store'}); s.end(b) }catch{ s.writeHead(404); s.end() } }).listen(web,'127.0.0.1');
const chrome=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--remote-debugging-port='+port,'--user-data-dir='+profile,'--no-first-run','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms)); let bad=0; const ok=(c,m)=>{ console.log((c?'ok   ':'FAIL ')+m); if(!c) bad=1 };
try{
  let tabs; for(let i=0;i<40;i++){ try{ tabs=await (await fetch(`http://127.0.0.1:${port}/json`)).json(); break }catch{ await sleep(250) } }
  const ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl); await new Promise(r=>ws.onopen=r);
  let id=0; const wait={}, errors=[];
  ws.onmessage=m=>{ const d=JSON.parse(m.data); if(d.id&&wait[d.id]) wait[d.id](d); if(d.method==='Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description) };
  const send=(method,params={})=>new Promise(r=>{ wait[++id]=r; ws.send(JSON.stringify({id,method,params})) });
  const ev=async e=>{ const r=await send('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true}); if(r.result.exceptionDetails) throw new Error(e.slice(0,90)+' -> '+r.result.exceptionDetails.exception?.description); return r.result.result.value };
  const go=async u=>{ await send('Page.navigate',{url:`http://127.0.0.1:${web}/${u}`}); await sleep(2500) };
  await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable');
  stamp='one'; await go(''); await ev('navigator.serviceWorker.ready.then(()=>1)'); await sleep(2500);
  const man=await send('Page.getAppManifest'); ok(!man.result.errors.length&&/git gud/.test(man.result.data),'manifest reads cleanly');
  const inst=(await send('Page.getInstallabilityErrors')).result.installabilityErrors.map(e=>e.errorId).filter(e=>e!=='in-incognito'); ok(!inst.length,'installable '+inst);
  stamp='two'; await go(''); ok(await ev('window.STAMP')==='two','online: a change on the server shows on the next visit');
  await go('co2101-final/'); ok(!(await ev(`caches.open('git-gud').then(c=>c.keys()).then(k=>k.map(r=>r.url).filter(u=>u.includes('supabase.co')).length)`)),'nothing from the accounts server is saved');
  down=true; await send('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:-1,uploadThroughput:-1}); errors.length=0;
  await go(''); ok(await ev(`document.querySelectorAll('#kits .kit').length`)>=5,'offline: home page opens');
  await go('calendar.html'); ok(await ev(`!!document.querySelector('#cal .empty button')`),'offline: calendar opens');
  for(const k of ['co2101-final','co2101','co2102','co2301','gcse-maths','co2123']){ await go(k+'/?x=1'); ok(await ev(`!!document.querySelector('main')&&document.body.innerText.length>800`),`offline: ${k} opens`) }
  await go('co2101-final/'); await ev(`[...document.querySelectorAll('.bar button')].find(b=>b.textContent.includes('Mock')).click()`); await sleep(500);
  await ev(`[...document.querySelectorAll('#mbox .btn')].find(b=>b.textContent.startsWith('Full length')).click()`); await sleep(4000);
  ok(/Question 1 of 40/.test(await ev(`document.querySelector('#mbox .eyebrow').textContent`)),'offline: a full mock starts');
  ok(!errors.length,'offline: no page errors '+errors.map(e=>String(e).slice(0,160)).join(' // '));
  ws.close();
}catch(e){ console.log('FAIL',e.message); bad=1 } finally{ chrome.kill(); srv.close(); process.exit(bad) }
