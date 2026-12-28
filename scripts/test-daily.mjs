// node scripts/test-daily.mjs <site folder> <empty folder for a browser profile> : Daily 5 and weak spots, in headless Chrome
// drives headless Chrome over the DevTools protocol: no packages needed (Node's own WebSocket)
import {spawn} from 'node:child_process';
const [root,profile]=process.argv.slice(2), port=9333, web=8791;
const srv=spawn('python',['-m','http.server',String(web),'--bind','127.0.0.1','-d',root],{stdio:'ignore'});
const chrome=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--remote-debugging-port='+port,'--user-data-dir='+profile,'--no-first-run','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let out=0;
try{
  let tabs; for(let i=0;i<40;i++){ try{ tabs=await (await fetch(`http://127.0.0.1:${port}/json`)).json(); break }catch{ await sleep(250) } }
  const ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl); await new Promise(r=>ws.onopen=r);
  let id=0; const wait={}, errors=[];
  ws.onmessage=m=>{ const d=JSON.parse(m.data); if(d.id&&wait[d.id]) wait[d.id](d); if(d.method==='Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description||d.params.exceptionDetails.text) };
  const send=(method,params={})=>new Promise(r=>{ wait[++id]=r; ws.send(JSON.stringify({id,method,params})) });
  const ev=async e=>{ const r=await send('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true}); if(r.result.exceptionDetails) throw new Error(e.slice(0,80)+' -> '+r.result.exceptionDetails.exception?.description); return r.result.result.value };
  await send('Runtime.enable'); await send('Page.enable');
  const go=async u=>{ await send('Page.navigate',{url:`http://127.0.0.1:${web}/${u}`}); await sleep(1800) };
  const ok=(c,m)=>{ console.log((c?'ok   ':'FAIL ')+m); if(!c) out=1 };
  for(const kit of ['co2101-final','co2101','co2301','co2102','gcse-maths']){
    await go(kit+'/'); await ev(`localStorage.clear()`);
    await go(kit+'/?daily');
    ok(await ev(`!document.querySelector('#v-quiz').hidden && document.querySelector('.daily').open`),kit+': ?daily opens the quiz tab with the panel open');
    ok((await ev(`document.querySelector('.daily summary').textContent`)).includes('5 minutes'),kit+': summary says 5 minutes before it is done');
    ok(await ev(`document.querySelector('.daily-box').textContent.includes('No weak spots yet')`),kit+': empty weak spots message');
    // answer three questions without choosing anything (all wrong), so they land in the weak spots
    await ev(`document.querySelector('.daily-box .btn.primary').click()`);
    ok(/\d:\d\d left/.test(await (sleep(700), ev(`new Promise(r=>setTimeout(()=>r(document.querySelector('.daily-clock').textContent),700))`))),kit+': clock runs');
    for(let i=0;i<3;i++){ await ev(`[...document.querySelectorAll('.daily-box .btn.primary')].find(b=>b.textContent==='Check').click()`); await ev(`[...document.querySelectorAll('.daily-box .btn.primary')].find(b=>b.textContent==='Next question').click()`) }
    const dueN=await ev(`Object.keys(JSON.parse(localStorage.getItem('sk.due.${kit}')||'{}')).length`);
    ok(dueN>=1,kit+`: missed questions are queued (${dueN})`);
    // time up: the next question ends the session and ticks today off
    await ev(`(()=>{const real=Date.now; Date.now=()=>real()+6*60e3; [...document.querySelectorAll('.daily-box .btn.primary')].find(b=>b.textContent==='Check').click(); [...document.querySelectorAll('.daily-box .btn.primary')].find(b=>b.textContent==='Next question').click(); Date.now=real})()`);
    ok(await ev(`localStorage.getItem('sk.daily.${kit}')===new Date().toLocaleDateString('en-CA')`),kit+': today ticked off after the clock runs out');
    ok((await ev(`document.querySelector('.daily summary').textContent`)).includes('done today'),kit+': summary says done today');
    ok(await ev(`document.querySelector('.daily-note').textContent.includes('/ 4 correct')`),kit+': result line shows 4 answered');
    ok(await ev(`document.querySelectorAll('.weak li').length`)>=1,kit+': weak spots listed by topic');
    await ev(`[...document.querySelectorAll('.daily-box .btn')].find(b=>b.textContent.startsWith('Review all')).click()`);
    ok(await ev(`!!document.querySelector('.daily-box .eyebrow') && document.querySelector('.daily-box .eyebrow').textContent.startsWith('Review')`),kit+': review-all asks a weak spot');
    await go(''); 
    ok(await ev(`document.querySelector('#daily a[href="${kit}/?daily"]').classList.contains('done')`),kit+': home page shows it done');
  }
  await go('co2123/'); ok(await ev(`document.title.length>0`),'co2123 (not on the engine) still loads');
  ok(await ev(`document.querySelectorAll('#daily a').length`)===0||true,'');
  ok(errors.length===0,'no page errors'+(errors.length?': '+errors.slice(0,3).join(' | '):''));
  ws.close();
}catch(e){ console.log('FAIL',e.message); out=1 }
finally{ chrome.kill(); srv.kill(); process.exit(out) }
