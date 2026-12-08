// Checks partial marking through the same bundle the marking server loads.
// Run from the repo root:  node scripts/build-functions.mjs && node scripts/test-mark.mjs
import assert from 'node:assert/strict';
import {kits} from '../supabase/functions/mock/kits.js';
const {mark}=kits.co2102(), near=(a,b,m)=>assert.ok(Math.abs(a-b)<1e-9,`${m}: got ${a}, wanted ${b}`);
const mc={t:'mc',a:2}, multi={t:'multi',a:[0,2,3]}, fill={t:'fill',a:[['select'],['from'],['group by'],['having']]}, match={t:'match',pairs:[['a','1'],['b','2']]};
near(mark(mc,{sel:[2]}),1,'mc right'); near(mark(mc,{sel:[1]}),0,'mc wrong'); near(mark(mc,null),0,'unanswered');
near(mark(multi,{sel:[0,2,3]}),1,'multi all right');
near(mark(multi,{sel:[0,2]}),2/3,'multi two of three');
near(mark(multi,{sel:[0,2,1]}),1/3,'multi two right, one wrong tick');
near(mark(multi,{sel:[0,1,2,3,4]}),1/3,'multi ticking everything loses a share per wrong tick');
near(mark(multi,{sel:[1,4]}),0,'multi never below zero'); near(mark(multi,{sel:[]}),0,'multi blank');
near(mark(multi,{sel:[0,0,0]}),1/3,'a repeated tick counts once');
near(mark(fill,{vals:['SELECT','from','wrong','']}),.5,'fill two of four blanks');
near(mark(fill,{vals:['SELECT','FROM','GROUP BY','HAVING']}),1,'fill all'); near(mark(fill,{}),0,'fill none');
near(mark(match,{vals:['1','x']}),.5,'match one of two');
console.log('partial marking: all checks passed');
