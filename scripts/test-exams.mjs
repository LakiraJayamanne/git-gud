// node scripts/test-exams.mjs [a real .ics] : what the exam countdown takes from a calendar file
import assert from 'node:assert/strict'; import {readFileSync} from 'node:fs';
const {readExams,daysTo}=new Function(readFileSync('exams.js','utf8')+'\nreturn {readExams,daysTo}')();
const ev=(s,sum,x='')=>`BEGIN:VEVENT\r\nDESCRIPTION:${x}\r\nSUMMARY:${sum}\r\nDTSTART;TZID=GMT Standard Time:${s}\r\nDTEND;TZID=GMT Standard Time:${s.slice(0,9)}2359\r\nLOCATION:Room 1\\; Room 2\r\nEND:VEVENT\r\n`;
const now=new Date(2027,0,1).getTime(), r=readExams('BEGIN:VCALENDAR\r\n'+ev('20270210T093000','Exam - Biology\\, part 1','Exam:\\nBiology\\n\\nModule:\\nBI10\r\n 0126\\n')
  +ev('20270120T110000','Data Things - Test  CO9999_SEM1/TEST/01')+ev('20270121T110000','Software Testing - LEC  CO8888_SEM1/LEC/01')+ev('20270121T120000','Test Driven Design - LEC  CO8887_SEM1/LEC/01')
  +ev('20260101T110000','Exam - Long Gone')+ev('20270210T093000','Exam - Biology\\, part 1','Module:\\nBI100126')+ev('20270301T090000','Exam - <img src=x onerror=alert(1)>')+'END:VCALENDAR',now);
assert.deepEqual(r.map(x=>[x.code,x.title,x.test]),[['CO9999','Data Things',true],['BI1001','Biology, part 1',false],['','<img src=x onerror=alert(1)>',false]]);
assert.equal(r[0].where,'Room 1; Room 2'); assert.equal(new Date(r[0].at).getHours(),11);
assert.equal(daysTo(new Date(2027,2,29,9).getTime(),new Date(2027,2,27,23).getTime()),2,'across the clock change');
assert.equal(daysTo(new Date(2027,0,2,0,5).getTime(),new Date(2027,0,1,23,55).getTime()),1);
if(process.argv[2]) console.log(readExams(readFileSync(process.argv[2],'utf8')).map(x=>`${new Date(x.at).toString().slice(0,21)} | ${x.code} ${x.title}${x.test?' (test)':''} | ${x.where} | in ${daysTo(x.at)} days`).join('\n'));
console.log('exams: all checks passed');
