// Real test of "My files" against the live Supabase project: two throwaway accounts, real uploads,
// every cross-account attempt, then the same clean-up the site's "Delete my account" does.
// Run from a scratch folder with its own package.json (npm init -y && npm i @supabase/supabase-js), not from the home folder:
//   node test-files-live.mjs <supabase url> <publishable key>
// It creates two accounts, so it can send sign-up emails: run it at a quiet hour. It deletes both accounts and every file after.
import {createClient} from '@supabase/supabase-js';
const [URL_,KEY]=process.argv.slice(2), tag=Math.random().toString(36).slice(2,8);
const log=[]; let failed=0;
const ok=(c,m)=>{ if(!c) failed++; log.push((c?'ok   ':'FAIL ')+m); console.log(log.at(-1)) };
const mk=()=>createClient(URL_,KEY,{auth:{persistSession:false,autoRefreshToken:false}});
const safe=n=>n.normalize('NFKD').replace(/[^\w.\- ()]/g,'_').slice(0,120);          // same as files.html
const PPTX='application/vnd.openxmlformats-officedocument.presentationml.presentation', DOCX='application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const pdf=n=>new Blob([Buffer.concat([Buffer.from('%PDF-1.4\n'),Buffer.alloc(n,32)])],{type:'application/pdf'});

async function person(letter){ const sb=mk(), email=`myfiles-test-${tag}-${letter}@example.com`;
  const r=await sb.auth.signUp({email,password:'T!'+tag+tag+'9x',options:{data:{name:`mft${letter}${tag}`}}});
  if(r.error||!r.data.session) throw new Error('sign-up gave no session: '+(r.error?.message||'email confirmation is switched on'));
  return {sb,id:r.data.user.id,st:sb.storage.from('sources')} }

let A,B;
try{
  A=await person('a'); B=await person('b'); ok(true,'two test accounts created and signed in');
  const base=`${A.id}/co2101`, up=(P,path,body,type)=>P.st.upload(path,body,type?{contentType:type}:undefined);

  // uploads: every accepted kind, awkward names, the limits
  const names=[['lecture/'+safe('Week_7_LEC_DatabasesJPA_v2-1.pdf'),pdf(2000)],
    ['lab/'+safe('CO2301 (Week 18) Lab Activity 7 - Project Scheduling (Part 2).docx'),new Blob([Buffer.alloc(3000,1)],{type:DOCX})],
    ['lecture/'+safe('C02301 - Lecture 9 - Managing Costs (2026-27).pptx'),new Blob([Buffer.alloc(3000,1)],{type:PPTX})],
    ['other/notes.txt',new Blob(['hello'],{type:'text/plain'})],
    ['other/diagram.png',new Blob([Buffer.alloc(500,1)],{type:'image/png'})],
    ['other/photo.jpg',new Blob([Buffer.alloc(500,1)],{type:'image/jpeg'})]];
  for(const [p,b] of names){ const r=await up(A,`${base}/${p}`,b,b.type); ok(!r.error,`upload ${p.split('/').pop()}`+(r.error?': '+r.error.message:'')) }
  let r=await up(A,`${base}/lecture/big.pdf`,pdf(9*1048576),'application/pdf'); ok(!r.error,'a 9 MB PDF is accepted'+(r.error?': '+r.error.message:''));
  r=await up(A,`${base}/lecture/toobig.pdf`,pdf(11*1048576),'application/pdf'); ok(!!r.error,'an 11 MB PDF is refused: '+(r.error?.message||'ACCEPTED'));
  r=await up(A,`${base}/other/archive.zip`,new Blob([Buffer.alloc(100,1)],{type:'application/zip'}),'application/zip'); ok(!!r.error,'a zip is refused: '+(r.error?.message||'ACCEPTED'));
  ok(/mime|type/i.test(r.error?.message||''),'  and the page recognises that message as "that kind of file is not accepted"');
  r=await up(A,`${base}/other/notes.txt`,new Blob(['again'],{type:'text/plain'}),'text/plain'); ok(!!r.error,'the same name twice is refused: '+(r.error?.message||'ACCEPTED'));
  ok(/exists/i.test(r.error?.message||''),'  and the page recognises that message as "you already have a file with that name"');

  // the owner's own view
  r=await A.st.list(`${base}/lecture`,{limit:200,sortBy:{column:'name',order:'asc'}});
  ok(!r.error&&r.data.filter(f=>f.id).length===3,'owner lists the lecture folder: '+(r.data?.filter(f=>f.id).length));
  ok(r.data?.every(f=>f.metadata?.size>0&&f.created_at),'  each entry carries a size and a date (the page shows both)');
  r=await A.st.createSignedUrl(`${base}/lecture/big.pdf`,300); const got=r.error?null:await fetch(r.data.signedUrl);
  ok(got?.status===200&&(await got.arrayBuffer()).byteLength===9*1048576+9,'owner opens a file through a signed link');
  r=await A.st.move(`${base}/other/notes.txt`,`${base}/paper/notes.txt`); ok(!r.error,'owner re-sorts a file (move)'+(r.error?': '+r.error.message:''));
  r=await A.st.list(`${base}/paper`); ok(r.data?.some(f=>f.name==='notes.txt'),'  and it is in the new folder');

  // the other person, and a signed-out visitor
  const target=`${base}/lecture/big.pdf`, anon=mk().storage.from('sources');
  for(const [who,st] of [['another signed-in person',B.st],['a signed-out visitor',anon]]){
    r=await st.list(`${base}/lecture`); ok(!r.data?.length,`${who} sees nothing when listing the owner's folder`);
    r=await st.list(A.id); ok(!r.data?.length,`${who} sees nothing at the owner's top level`);
    r=await st.download(target); ok(!!r.error,`${who} cannot download the owner's file`);
    r=await st.createSignedUrl(target,300); ok(!!r.error,`${who} cannot make a link to the owner's file`);
    r=await st.move(target,target.replace('big','stolen')); ok(!!r.error,`${who} cannot move the owner's file`);
    r=await st.remove([target]); ok(!r.data?.length,`${who} cannot delete the owner's file`);
    r=await st.upload(`${base}/lecture/planted.pdf`,pdf(10),{contentType:'application/pdf'}); ok(!!r.error,`${who} cannot put a file into the owner's space`) }
  r=await B.st.move(`${B.id}/co2101/x.pdf`,`${base}/lecture/x.pdf`); ok(!!r.error,'another person cannot move their own file into the owner\'s space (nothing to move either)');
  r=await fetch(`${URL_}/storage/v1/object/public/sources/${target}`); ok(r.status>=400,'the public address of the file does not work: '+r.status);
  r=await A.st.list(`${base}/lecture`); ok(r.data?.filter(f=>f.id).length===3,'after all that the owner still has all three lecture files');

  // delete one, then the account-deletion sweep from theme.js
  r=await A.st.remove([`${base}/other/photo.jpg`]); ok(r.data?.length===1,'owner deletes one file');
  for(const P of [A,B]){ const under=async p=>(await P.st.list(p,{limit:1000})).data||[], paths=[];
    for(const k of await under(P.id)) for(const t of await under(P.id+'/'+k.name)) for(const f of await under(P.id+'/'+k.name+'/'+t.name)) paths.push(P.id+'/'+k.name+'/'+t.name+'/'+f.name);
    if(P===A) ok(paths.length===6,'the account-deletion sweep finds every file by walking the folders: '+paths.length);
    if(paths.length){ r=await P.st.remove(paths); if(P===A) ok(!r.error&&r.data.length===6,'  and removes them all') } }
}catch(e){ ok(false,'stopped early: '+e.message) }
finally{
  for(const [n,P] of [['a',A],['b',B]]) if(P){ const r=await P.sb.rpc('delete_me'); ok(!r.error,`test account ${n} deleted`+(r.error?': '+r.error.message:'')) }
  console.log(`\n${log.length-failed} passed, ${failed} failed (tag ${tag})`);
}
