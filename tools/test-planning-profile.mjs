import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
const ctx=vm.createContext({window:{KC_DP_WORK_MODE:true},console,structuredClone});
for(const f of ['src/core/model.js','src/adapters/person-provider.js'])vm.runInContext(await readFile(f,'utf8'),ctx,{filename:f});
const K=ctx.window.KCDP,id='KC-P-002',other='KC-P-M0003';
assert.equal(K.person(id).skills,'Vorne · Hinten','default profile');
K.shifts=[{id:'TEST',personId:id,date:'2030-12-01',start:10,end:15}];K.wishes=[{id:'TEST-W',personId:id,date:'2030-12-01',start:9,end:16}];K.currentUser={personId:id,role:'admin'};const before=JSON.stringify([K.shifts,K.wishes,K.currentUser]);
for(const source of ['local_snapshot','pc_manager']){
 const rows=[{personId:id,name:'Testperson',skills:'Vorne · Hinten · Verantwortung',roles:['admin'],availability:[{date:'2030-12-01',start:9,end:16}],maxHours:8},{personId:other,name:'Andere Testperson',skills:'Vorne · Verantwortung'}];
 K.personAdapter.applySnapshot(rows,{source});const p=K.person(id);assert.equal(p.skills,'Vorne · Hinten',source);assert.equal(p.roles[0],'admin');assert.equal(p.availability[0].start,9);assert.equal(p.maxHours,8);assert.equal(K.person(other).skills,'Vorne · Verantwortung','other profiles unchanged');assert.equal(K.personAdapter.view(id,'roster').skills,'Vorne · Hinten');assert.equal(K.personAdapter.view(id,'manager').skills,'Vorne · Hinten');
}
for(const label of ['Verantwortung','Verantwortlich am Stand','Standverantwortlicher','Standleitung']){const p=K.personAdapter.validateRows([{personId:id,name:'Testperson',skills:['Vorne','Hinten',label,'Vor-/Nachbereitung']}])[0];assert.equal(p.skills,'Vorne · Hinten · Vor-/Nachbereitung',label);}
assert.equal(JSON.stringify([K.shifts,K.wishes,K.currentUser]),before,'no shift, wish or login-role mutation');
console.log('PASS planning profile: default, old local snapshot, manager re-import, views, known legacy labels; other profiles, times, availability and admin role unchanged.');
