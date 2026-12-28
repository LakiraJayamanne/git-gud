// The calendar: read from a file (.ics, as Outlook exports it) in the browser and kept in this browser. Nothing is uploaded.
// The home page counts down to the exams in it, and calendar.html shows the weeks.
const KIT_FOR={co2101:'co2101-final',co2102:'co2102',co2301:'co2301',co2123:'co2123'};   // module -> the kit to open for it
const NO_DAILY=['co2123'], CAL_KEY='sk.cal';                                              // kits without the Daily 5 panel
const KINDS={lec:'Lecture',tut:'Tutorial',comp:'Computer class'};
// ponytail: times are read as this device's local time (Leicester's file is in UK time), and an event that repeats by rule is
// shown once: the university writes out every session. Read TZID and RRULE if other calendars start being used.
function readCalendar(text,now=Date.now()){
  const out=new Map(), un=s=>s.replace(/\\n/gi,' ').replace(/\\([,;\\])/g,'$1').trim();
  const time=(s,utc)=>{ const m=/^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d))?/.exec(s||''); if(!m) return NaN; const a=[+m[1],m[2]-1,+m[3],+(m[4]||0),+(m[5]||0)]; return utc?Date.UTC(...a):new Date(...a).getTime() };
  for(const [,e] of text.replace(/\r\n?/g,'\n').replace(/\n[ \t]/g,'').matchAll(/BEGIN:VEVENT\n([\s\S]*?)END:VEVENT/g)){
    const get=k=>new RegExp(`^${k}(?:;[^:\\n]*)?:(.*)$`,'m').exec(e)?.[1]||'', raw=get('SUMMARY').replace(/\\([,;\\])/g,'$1'), start=get('DTSTART'), end=get('DTEND');
    const at=time(start,start.endsWith('Z')), to=time(end,end.endsWith('Z')); if(/CANCELLED/.test(get('STATUS'))||!raw.trim()||!(at>now-30*864e5)) continue;
    // "Title - LEC  CO2101_SEM1/LEC1/01 <11-15>" for a session, "Exam - Title" for an exam
    const m=/^(.*) - ([^-]+?)(?: {2,}.*|$)/.exec(raw), uni=/ {2,}[A-Z]{2}/.test(raw), word=m&&(uni||/^(test|exam|assessment)$/i.test(m[2]))?m[2].trim():'', exam=/^exam\b/i.test(raw)||/\bexam$/i.test(raw.trim()), test=!exam&&/^(test|assessment)\b/i.test(word);
    const title=(word?m[1]:raw.replace(/^exam\s*[-:]\s*/i,'')).trim().slice(0,90), code=(/\b([A-Z]{2}\d{4})/.exec(raw)||/Module:\s*([A-Z]{2}\d{4})/.exec(un(get('DESCRIPTION')))||[])[1]||'';
    out.set(at+raw,{at,to:to>at?to:0,timed:start.includes('T'),title,code,kind:exam?'Exam':KINDS[word.toLowerCase()]||word.slice(0,30),exam:exam||test,test,where:un(get('LOCATION')).slice(0,60)}) }
  return [...out.values()].sort((a,b)=>a.at-b.at);
}
const loadCalendar=()=>{ try{ return JSON.parse(localStorage.getItem(CAL_KEY))||[] }catch{ return [] } };
// takes the chosen file, keeps what is in it, and returns the sentence to show
async function addCalendar(f){
  if(f.size>8e6) return 'That file is too big to be a calendar.';
  const text=await f.text(); if(!text.includes('BEGIN:VCALENDAR')) return 'That is not a calendar file. It should end in .ics.';
  const all=readCalendar(text), up=all.filter(x=>x.at>Date.now()), n=up.filter(x=>x.exam).length; if(!up.length) return 'Nothing coming up in that calendar.';
  try{ localStorage.setItem(CAL_KEY,JSON.stringify(all)) }catch{ return 'This browser would not save it.' }
  return `Added: ${n} exam${n===1?'':'s'} or tests and ${up.length-n} other session${up.length-n===1?'':'s'} coming up.`;
}
const HOW=['Open outlook.office.com and go to Calendar.','Settings (the cog, or \u22EF at the top right) \u2192 Calendar \u2192 Shared calendars.','Under Publish a calendar, choose Calendar and Can view all details, then Publish.','Open the ICS link. It downloads calendar.ics: add that file here.','Go back and choose Unpublish. Until you do, anyone with that link can see your calendar.'];
const KEPT='The file is read on this device and never uploaded. Your timetable is kept in this browser only.';
const daysTo=(at,now=Date.now())=>{ const d=t=>{ const x=new Date(t); return Date.UTC(x.getFullYear(),x.getMonth(),x.getDate()) }; return Math.round((d(at)-d(now))/864e5) };

function examPanel(box){
  const load=()=>loadCalendar(), el=(t,c,s)=>{ const n=document.createElement(t); if(c) n.className=c; if(s!=null) n.textContent=s; return n };
  const file=el('input'); file.type='file'; file.accept='.ics,text/calendar'; file.hidden=true;
  const btn=(label,quiet)=>{ const b=el('button',quiet?'quiet':'',label); b.type='button'; return b };
  function draw(msg){ const all=load(), up=all.filter(x=>x.exam&&(x.to||x.at+(x.timed?0:864e5))>Date.now()); box.replaceChildren(file);
    if(up.length){ const list=el('div','list exams');
      up.forEach(x=>{ const row=el('div','exam'), n=daysTo(x.at), left=el('b','',n>1?String(n):n===1?'1':'Today'), d=new Date(x.at), hm=t=>new Date(t).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
        if(n>0) left.append(el('small','',n===1?'day':'days'));
        const what=el('div'); what.append(el('strong','',[x.code,x.title].filter(Boolean).join(' ')+(x.test?' (test)':'')),el('small','',d.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})+(x.timed?', '+hm(x.at)+(x.to?' to '+hm(x.to):''):'')+(x.where?' · '+x.where:'')));
        const go=el('div','row'), kit=KIT_FOR[x.code.toLowerCase()];
        if(kit){ const a=el('a','d5','Open the kit'); a.href=kit+'/'; go.append(a); if(!NO_DAILY.includes(kit)){ const q=el('a','d5','Daily 5 ▶'); q.href=kit+'/?daily'; go.append(q) } } else go.append(el('span','none','No kit yet'));
        row.append(left,what,go); list.append(row) });
      box.append(list) }
    const row=el('div','row'), add=btn(all.length?'Update from a new file':'Add my calendar',!!all.length); add.onclick=()=>file.click(); row.append(add);
    if(all.length){ const a=el('a','d5','Full calendar'); a.href='calendar.html'; row.prepend(a) }
    if(all.length){ const x=btn('Remove',true); x.onclick=()=>{ localStorage.removeItem(CAL_KEY); draw('Removed.') }; row.append(x) }
    const say=el('span','',msg||(up.length?'Kept in this browser. If a date changes, add a new file.':all.length?'No exams coming up.':'See your lectures and labs, and count down to every exam.')); say.setAttribute('role','status'); row.append(say); box.append(row);
    if(!all.length){ const how=el('details','how'), ol=el('ol'); how.append(el('summary','','How to get the file from Outlook'));
      HOW.forEach(s=>ol.append(el('li','',s)));
      how.append(ol,el('p','none',KEPT)); box.append(how) } }
  file.onchange=async()=>{ if(file.files[0]) draw(await addCalendar(file.files[0])) };
  draw();
}
