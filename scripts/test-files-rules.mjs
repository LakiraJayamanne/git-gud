// Checks the "My files" storage rules in supabase.sql against a throwaway in-process Postgres (no Supabase, no Docker).
// Run from a folder that has the package:  npm i @electric-sql/pglite  &&  node test-files-rules.mjs <path to supabase.sql>
// It stubs what Supabase provides (auth.uid, the two roles, the storage tables), so it proves the rules,
// not the storage service itself.
import {PGlite} from '@electric-sql/pglite';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';

const db=new PGlite();
await db.exec(`
create schema auth; create table auth.users (id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true),'')::uuid $$;
create role anon; create role authenticated;
create schema storage;
create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text, owner_id text default auth.uid()::text);
alter table storage.objects enable row level security;
create function storage.foldername(name text) returns text[] language sql immutable
  as $$ select (string_to_array(name,'/'))[1:array_length(string_to_array(name,'/'),1)-1] $$;
grant usage on schema public, auth, storage to anon, authenticated;
grant all on storage.objects to anon, authenticated;
alter default privileges in schema public grant all on tables to anon, authenticated;
`);
const sql=readFileSync(process.argv[2],'utf8');
await db.exec(sql); await db.exec(sql);                       // the file promises it can be run twice

const A='00000000-0000-0000-0000-00000000000a', B='00000000-0000-0000-0000-00000000000b';
// run one statement as a signed-in person (or as a signed-out visitor when who is null)
async function as(who,q,params=[]){
  await db.exec(`set role ${who?'authenticated':'anon'}; set request.jwt.claim.sub = '${who||''}';`);
  try{ return await db.query(q,params) } finally{ await db.exec('reset role') }
}
const rows=async(...a)=>(await as(...a)).rows.length, changed=async(...a)=>(await as(...a)).affectedRows;
const refused=(...a)=>assert.rejects(as(...a));
const add=`insert into storage.objects (bucket_id,name) values ($1,$2)`;

await as(A,add,['sources',A+'/co2101/lecture/week7.pdf']);
await as(B,add,['sources',B+'/co2101/lab/lab4.pdf']);
await refused(B,add,['sources',A+'/co2101/lecture/planted.pdf']);          // not into someone else's space
await refused(A,add,['sources','co2101/lecture/loose.pdf']);              // not outside a personal folder
await refused(A,add,['other',A+'/x.pdf']);                                // not into another bucket
await refused(null,add,['sources',A+'/co2101/lecture/anon.pdf']);         // not signed out

assert.equal(await rows(A,'select * from storage.objects'),1,'a person sees only their own files');
assert.equal(await rows(B,'select * from storage.objects'),1,'and so does the next person');
assert.equal(await rows(null,'select * from storage.objects'),0,'a visitor sees none');

assert.equal(await changed(A,`update storage.objects set name=$1`,[A+'/co2101/paper/week7.pdf']),1,'re-sorting your own file works');
await refused(A,`update storage.objects set name=$1`,[B+'/co2101/lecture/week7.pdf']);   // cannot move a file into someone else's space
assert.equal(await changed(B,`update storage.objects set name=$1 where name like $2`,[B+'/x.pdf',A+'/%']),0,'cannot move someone else\'s file');

assert.equal(await changed(B,'delete from storage.objects where name like $1',[A+'/%']),0,'cannot delete someone else\'s file');
assert.equal(await changed(null,'delete from storage.objects'),0,'a visitor cannot delete');
assert.equal(await changed(A,'delete from storage.objects'),1,'deleting removes only your own');
assert.equal((await db.query('select * from storage.objects')).rows.length,1,'the other person\'s file is untouched');
console.log('my files rules: all checks passed');
