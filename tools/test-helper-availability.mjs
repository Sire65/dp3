import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
const helper={personId:'TEST-HELPER',personType:'helper',active:true,availability:[],maxHours:8};
const date='2030-12-01',day={date,start:8,end:23};
const K={people:[helper],days:[day],wishes:[],shifts:[],standby:[],person:id=>id===helper.personId?helper:null,standbyFor:()=>[]};
K.wishesFor=d=>K.wishes.filter(w=>w.date===d&&w.status!=='deleted');
vm.runInNewContext(await readFile('src/core/planning.js','utf8'),{window:{KCDP:K}});
const wish=(type='available',start=11,end=14,extra={})=>({id:'W',personId:helper.personId,date,start,end,wishType:type,status:'confirmed',...extra});
const available=()=>K.helperAvailable(helper,date,11,14);
assert.equal(available(),false,'no sources');
for(const type of ['available','preferred']){K.wishes=[wish(type)];const before=JSON.stringify([K.wishes,helper]);assert.equal(available(),true,type);assert.equal(JSON.stringify([K.wishes,helper]),before,'read-only');assert(!K.validateShift({personId:helper.personId,date,start:11,end:14,layer:'planned'}).some(i=>/Aushilfe/.test(i.text)),'no false helper warning');}
for(const row of [wish('available',12,14),wish('preferred',11,13),wish('if_needed'),wish('available',11,14,{status:'deleted'}),wish('available',11,14,{date:'2030-12-02'}),wish('available',11,14,{personId:'OTHER'})]){K.wishes=[row];assert.equal(available(),false,'only complete current matching can/preferred qualifies');}
K.wishes=[];helper.availability=[{date,start:10,end:15}];assert.equal(available(),true,'matrix remains valid');
for(const block of [wish('unavailable',8,23,{scope:'day'}),wish('unavailable',12,13),wish('unavailable',13.5,15),wish('unavailable',0,1,{scope:'day'})]){K.wishes=[wish(),block];assert.equal(available(),false,'blocks override both sources');}
K.wishes=[wish(),wish('unavailable',14,16)];assert.equal(available(),true,'touching boundary does not overlap');
K.wishes=[wish(),wish('unavailable',12,13,{status:'deleted'})];assert.equal(available(),true,'deleted block ignored');
assert.equal(K.helperAvailable({personType:'member'},date,11,14),true,'non-helper behavior unchanged');
helper.availability=[];K.wishes=[wish('available',12,14)];assert(K.validateShift({personId:helper.personId,date,start:11,end:14,layer:'planned'}).some(i=>/Aushilfe/.test(i.text)),'genuine incomplete availability still warns');
console.log('PASS helper availability: full can/preferred OR matrix; blocks win; partial/deleted/other/if-needed rejected; validation warning removed only for real coverage; no mutations.');
