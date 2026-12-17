// node scripts/test-make.mjs <site folder> <empty folder for a browser profile> : the Make a kit page's file readers and the
// private-kit page on the example kit, in headless Chrome (a screenshot of the kit is left beside the profile folder)
import {spawn} from 'node:child_process';
const [root,profile]=process.argv.slice(2), port=9334, web=8794;
const srv=spawn('python',['-m','http.server',String(web),'--bind','127.0.0.1','-d',root],{stdio:'ignore'});
const chrome=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--remote-debugging-port='+port,'--user-data-dir='+profile,'--no-first-run','--window-size=1200,1000','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms)); let out=0;
try{
  let tabs; for(let i=0;i<40;i++){ try{ tabs=await (await fetch(`http://127.0.0.1:${port}/json`)).json(); break }catch{ await sleep(250) } }
  const ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl); await new Promise(r=>ws.onopen=r);
  let id=0; const wait={}, errors=[];
  ws.onmessage=m=>{ const d=JSON.parse(m.data); if(d.id&&wait[d.id]) wait[d.id](d); if(d.method==='Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description||d.params.exceptionDetails.text) };
  const send=(method,params={})=>new Promise(r=>{ wait[++id]=r; ws.send(JSON.stringify({id,method,params})) });
  const ev=async e=>{ const r=await send('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true}); if(r.result.exceptionDetails) throw new Error(e.slice(0,80)+' -> '+r.result.exceptionDetails.exception?.description); return r.result.result.value };
  await send('Runtime.enable'); await send('Page.enable');
  const go=async(u,ms=2500)=>{ await send('Page.navigate',{url:`http://127.0.0.1:${web}/${u}`}); await sleep(ms) };
  const ok=(c,m)=>{ console.log((c?'ok   ':'FAIL ')+m); if(!c) out=1 };
  await go('make.html?selftest',5000); ok(await ev('document.title')==='selftest ok','make.html readers: '+await ev('document.title'));
  ok(await ev(`document.querySelector('#main').textContent.includes('Sign in or create an account')`),'make.html signed out: asks to sign in, offers the example');
  await go('my/?demo');
  ok(await ev(`document.querySelectorAll('#v-notes .wk').length`)>=3,'demo kit: note sections drawn');
  ok(await ev(`[...document.querySelectorAll('.tab')].map(t=>t.dataset.view).join()`)==='notes,cards,quiz,mock','demo kit: tabs are notes, cards, quiz, mock');
  await ev(`document.querySelector('.tab[data-view="quiz"]').click()`);
  ok(await ev(`!!document.querySelector('#qbox .qt') && document.querySelectorAll('#qbox .opts button').length===4`),'demo kit: quiz asks a four-option question');
  await ev(`document.querySelector('#qbox .opts button').click(); [...document.querySelectorAll('#qbox .btn.primary')].find(b=>b.textContent==='Check').click()`);
  ok(await ev(`!!document.querySelector('#qbox .why')`),'demo kit: checking shows the explanation');
  await ev(`document.querySelector('.tab[data-view="cards"]').click()`); ok(await ev(`document.querySelector('#card .q').textContent.length>0`),'demo kit: flashcards');
  await ev(`document.querySelector('.tab[data-view="mock"]').click()`); ok(await ev(`document.querySelector('#mbox').textContent.includes('questions')`),'demo kit: mock menu');
  await ev(`[...document.querySelectorAll('#mbox .btn')].find(b=>/^Short/.test(b.textContent)).click()`); await sleep(1200);
  ok(/QUESTION 1 OF 10/i.test(await ev(`document.querySelector('#mbox').innerText.slice(0,200)`)),'demo kit: a short mock of 10 is set');
  await go('my/?k=nothing.txt',6000); ok(await ev(`document.querySelector('#title').textContent`)==='Sign in to open your kit','a kit link when signed out says to sign in');
  ok(errors.length===0,'no page errors'+(errors.length?': '+errors.slice(0,3).join(' | '):''));
  await go('my/?demo'); const shot=await send('Page.captureScreenshot',{format:'png'}); (await import('node:fs')).writeFileSync(profile+'/../mykit.png',Buffer.from(shot.result.data,'base64'));
  ws.close();
}catch(e){ console.log('FAIL',e.message); out=1 }
finally{ chrome.kill(); srv.kill(); process.exit(out) }
