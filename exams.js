// Exam countdown on the home page. A calendar file (.ics, as Outlook exports it) is read here in the browser; only the exams
// and tests are kept, in this browser. Nothing is uploaded.
const KIT_FOR={co2101:'co2101-final',co2102:'co2102',co2301:'co2301',co2123:'co2123'};   // module -> the kit to open for it
const NO_DAILY=['co2123'];                                                                // kits without the Daily 5 panel
// ponytail: times are read as this device's local time (Leicester's file is in UK time), and repeating events are not expanded:
// exams do not repeat. Read the TZID if people abroad start using this.
function readExams(text,now=Date.now()){
  const out=new Map(), un=s=>s.replace(/\\n/gi,' ').replace(/\\([,;\\])/g,'$1').trim();
  const time=(s,utc)=>{ const m=/^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d))?/.exec(s||''); if(!m) return NaN; const a=[+m[1],m[2]-1,+m[3],+(m[4]||0),+(m[5]||0)]; return utc?Date.UTC(...a):new Date(...a).getTime() };
  for(const [,e] of text.replace(/\r\n?/g,'\n').replace(/\n[ \t]/g,'').matchAll(/BEGIN:VEVENT\n([\s\S]*?)END:VEVENT/g)){
    const get=k=>new RegExp(`^${k}(?:;[^:\\n]*)?:(.*)$`,'m').exec(e)?.[1]||'', name=un(get('SUMMARY')), start=get('DTSTART'), end=get('DTEND');
    if(/CANCELLED/.test(get('STATUS'))||!(/^exam\b/i.test(name)||/ - (test|exam|assessment)\b/i.test(name)||/\bexam$/i.test(name))) continue;
    const at=time(start,start.endsWith('Z')), to=time(end,end.endsWith('Z')); if(!(at>now-864e5)) continue;
    const code=(/\b([A-Z]{2}\d{4})/.exec(name)||/Module:\s*([A-Z]{2}\d{4})/.exec(un(get('DESCRIPTION')))||[])[1]||'';
    const title=name.replace(/^exam\s*[-:]\s*/i,'').replace(/ - (test|exam|assessment)\b.*$/i,'').slice(0,90);
    out.set(at+title,{at,to:to>at?to:0,timed:start.includes('T'),title,code,test:!/exam/i.test(name),where:un(get('LOCATION')).slice(0,60)}) }
  return [...out.values()].sort((a,b)=>a.at-b.at);
}
const daysTo=(at,now=Date.now())=>{ const d=t=>{ const x=new Date(t); return Date.UTC(x.getFullYear(),x.getMonth(),x.getDate()) }; return Math.round((d(at)-d(now))/864e5) };

function examPanel(box){
  const KEY='sk.exams', load=()=>{ try{ return JSON.parse(localStorage.getItem(KEY))||[] }catch{ return [] } }, el=(t,c,s)=>{ const n=document.createElement(t); if(c) n.className=c; if(s!=null) n.textContent=s; return n };
  const file=el('input'); file.type='file'; file.accept='.ics,text/calendar'; file.hidden=true;
  const btn=(label,quiet)=>{ const b=el('button',quiet?'quiet':'',label); b.type='button'; return b };
  function draw(msg){ const all=load(), up=all.filter(x=>(x.to||x.at+(x.timed?0:864e5))>Date.now()); box.replaceChildren(file);
    if(up.length){ const list=el('div','list exams');
      up.forEach(x=>{ const row=el('div','exam'), n=daysTo(x.at), left=el('b','',n>1?String(n):n===1?'1':'Today'), d=new Date(x.at), hm=t=>new Date(t).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
        if(n>0) left.append(el('small','',n===1?'day':'days'));
        const what=el('div'); what.append(el('strong','',[x.code,x.title].filter(Boolean).join(' ')+(x.test?' (test)':'')),el('small','',d.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})+(x.timed?', '+hm(x.at)+(x.to?' to '+hm(x.to):''):'')+(x.where?' · '+x.where:'')));
        const go=el('div','row'), kit=KIT_FOR[x.code.toLowerCase()];
        if(kit){ const a=el('a','d5','Open the kit'); a.href=kit+'/'; go.append(a); if(!NO_DAILY.includes(kit)){ const q=el('a','d5','Daily 5 ▶'); q.href=kit+'/?daily'; go.append(q) } } else go.append(el('span','none','No kit yet'));
        row.append(left,what,go); list.append(row) });
      box.append(list) }
    const row=el('div','row'), add=btn(up.length?'Update from a new file':'Add my exams',!!up.length); add.onclick=()=>file.click(); row.append(add);
    if(all.length){ const x=btn('Remove',true); x.onclick=()=>{ localStorage.removeItem(KEY); draw('Removed.') }; row.append(x) }
    const say=el('span','',msg||(up.length?'Kept in this browser. If a date changes, add a new file.':'Count down to every exam in your university calendar.')); say.setAttribute('role','status'); row.append(say); box.append(row);
    if(!up.length){ const how=el('details','how'), ol=el('ol'); how.append(el('summary','','How to get the file from Outlook'));
      ['Open outlook.office.com and go to Calendar.','Settings (the cog, or ⋯ at the top right) → Calendar → Shared calendars.','Under Publish a calendar, choose Calendar and Can view all details, then Publish.','Open the ICS link. It downloads calendar.ics: add that file here.','Go back and choose Unpublish. Until you do, anyone with that link can see your calendar.'].forEach(s=>ol.append(el('li','',s)));
      how.append(ol,el('p','none','The file is read on this device and never uploaded. Only exams and tests are kept, not your timetable.')); box.append(how) } }
  file.onchange=async()=>{ const f=file.files[0]; if(!f) return; let found=[];
    if(f.size>8e6) return draw('That file is too big to be a calendar.');
    const text=await f.text(); if(!text.includes('BEGIN:VCALENDAR')) return draw('That is not a calendar file. It should end in .ics.');
    found=readExams(text); if(!found.length) return draw('No exams or tests coming up in that calendar.');
    try{ localStorage.setItem(KEY,JSON.stringify(found)) }catch{ return draw('This browser would not save it.') }
    draw(`Found ${found.length} coming up.`) };
  draw();
}
