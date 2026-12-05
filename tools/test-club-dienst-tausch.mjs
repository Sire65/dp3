// Build 335 · KC-DP-CLUB-TAUSCH: Tauschbörse der Club App im Dienstplan. Bestätigte Übergaben gehen genau einmal in den Sollplan,
// Konflikte und fehlende Dienste bleiben unverändert, Probe-/fremde Angaben werden nie umgeschrieben, ohne Planerrecht nichts.
// Offline: Supabase wird nachgebildet, es gibt keinen Netzaufruf.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';

const root=path.resolve(import.meta.dirname,'..');
const document={readyState:'complete',write:()=>{},addEventListener:()=>{},querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,body:{}};
class MutationObserver{observe(){}}
const noNet=()=>{throw new Error('Kein Netzaufruf im Test erlaubt');};
const context=vm.createContext({window:{},document,MutationObserver,console,setTimeout,clearTimeout,structuredClone,fetch:noNet,CSS:{escape:x=>x},queueMicrotask,CustomEvent:class{},prompt:()=>null});
context.window.addEventListener=()=>{};context.window.dispatchEvent=()=>{};
for(const file of ['src/core/model.js','src/core/auth.js','src/core/configuration.js','src/core/planning.js','src/core/workflow.js','src/core/ist-rueckmeldung.js','src/core/club-dienst-tausch.js']){
  vm.runInContext(await readFile(path.join(root,file),'utf8'),context,{filename:file});
}
const K=context.window.KCDP,T=K.clubDienstTausch;
const audit=[],queue=[];K.recordAudit=(a,m)=>audit.push({action:a,...m});K.sync={enqueue:x=>queue.push(x)};let persisted=0;K.persistAll=async()=>{persisted++;return true;};
assert.equal(K.currentUser.role,'planner');
const [anna,bernd,carla]=K.people.filter(p=>p.active&&p.personType==='member').map(p=>p.personId);
const day='2026-12-09';
K.shifts=[
  {id:'CT-S1',personId:anna,date:day,start:16,end:20,zone:'back',area:'Küche',layer:'planned',breakMinutes:0,status:'published',version:3},
  {id:'CT-S2',personId:anna,date:day,start:11,end:14,zone:'front',area:'Verkauf',layer:'planned',breakMinutes:0,status:'published',version:1},
  {id:'CT-S3',personId:carla,date:day,start:11,end:14,zone:'front',area:'Verkauf',layer:'planned',breakMinutes:0,status:'published',version:1},
  {id:'CT-S4',personId:bernd,date:day,start:18,end:22,zone:'back',area:'Küche',layer:'planned',breakMinutes:0,status:'published',version:1}
];
// 16:00 Berlin (Winterzeit) = 15:00Z
const ts=(h)=>new Date(Date.parse(day+'T00:00:00Z')+(h-1)*3600000).toISOString().replace('.000Z','+00:00');
const row=(id,ref,von,an,status,s,e,extra={})=>({id,event_id:'KC-WM-2026',dienst_ref:ref,von_person:von,an_person:an,status,work_date:day,start_zeit:ts(s),ende_zeit:ts(e),pause_min:0,bereich:'Küche',zone:'back',nachricht:'Termin dazwischen',grund:null,an_am:null,entschieden_am:null,erstellt_am:'2026-12-01T10:00:00Z',geaendert_am:'2026-12-02T10:00:00Z',...extra});
let remote=[
  row('00000000-0000-4000-9335-000000000001','CT-S1',anna,bernd,'bestaetigt',16,20),   // wird umgeschrieben
  row('00000000-0000-4000-9335-000000000002','CT-S2',anna,null,'offen',11,14),         // sucht Ersatz
  row('00000000-0000-4000-9335-000000000003','CT-S3',carla,bernd,'uebernommen',11,14),  // wartet auf Bestätigung
  row('00000000-0000-4000-9335-000000000004','CT-S4',carla,anna,'bestaetigt',18,22),   // Konflikt: Dienst steht bei Bernd
  row('00000000-0000-4000-9335-000000000005','CT-FEHLT',anna,bernd,'bestaetigt',9,10)  // Dienst nicht im Plan
];
const calls=[];K.supabaseConnection={dienstTausch:async(a)=>{calls.push(a);return JSON.parse(JSON.stringify(remote));}};

// 1. Abholen: Zeiten umgerechnet, bestätigte Übergabe umgeschrieben
const r1=await T.pull();
assert.equal(r1.received,5);assert.equal(calls.length,1);assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(calls[0].von)&&/^\d{4}-\d{2}-\d{2}$/.test(calls[0].bis),'Zeitraum als Datum');
const s1=K.shifts.find(s=>s.id==='CT-S1');
assert.equal(s1.personId,bernd,'Dienst geht auf das übernehmende Mitglied');assert.equal(s1.version,4);assert.equal(s1.clubTauschId,'00000000-0000-4000-9335-000000000001');
assert.equal(r1.applied.umgeschrieben,1);assert.equal(r1.applied.konflikt,1);assert.equal(r1.applied.dienst_fehlt,1);
assert.equal(queue.filter(q=>q.entity==='shift'&&q.payload.id==='CT-S1').length,1,'genau eine Synchronisierung');
assert.ok(audit.some(a=>a.action==='swap.club.apply'&&a.entityId==='CT-S1'),'Prüfprotokoll');
assert.ok(persisted>=1,'gespeichert');
const byRef=ref=>K.clubTausch.find(r=>r.dienstRef===ref);
assert.equal(byRef('CT-S1').start,16);assert.equal(byRef('CT-S1').end,20);
// 2. Konflikt und fehlender Dienst bleiben unverändert
assert.equal(K.shifts.find(s=>s.id==='CT-S4').personId,bernd,'Konflikt: nichts ändern');
assert.equal(T.stateOf(byRef('CT-S4')).code,'konflikt');assert.equal(T.stateOf(byRef('CT-FEHLT')).code,'dienst_fehlt');
assert.equal(K.shifts.find(s=>s.id==='CT-S2').personId,anna,'offenes Angebot ändert nichts');
assert.equal(K.shifts.find(s=>s.id==='CT-S3').personId,carla,'übernommen, aber nicht bestätigt ändert nichts');
assert.equal(T.stateOf(byRef('CT-S1')).code,'uebernommen');assert.equal(T.stateOf(byRef('CT-S2')).code,'gesucht');assert.equal(T.stateOf(byRef('CT-S3')).code,'wartet');
// 3. Planer-Liste und Zähler
const n=T.counts();assert.equal(n.wartet,1);assert.equal(n.gesucht,1);assert.equal(n.bestaetigt,3);assert.equal(n.konflikt,2);
assert.deepEqual([...T.list({filter:'wartet'}).map(r=>r.dienstRef)],['CT-S3']);
assert.ok(!T.list().some(r=>r.dienstRef==='CT-S1'),'erledigte Übergabe steht nicht mehr unter „Offen“');
assert.equal(T.forShift(K.shifts.find(s=>s.id==='CT-S2'))?.status,'offen');
// 4. Genau einmal: erneutes Abholen schreibt nichts mehr; ändert der Planer den Dienst zurück, gilt DP2
const q1=queue.length;await T.poll({force:true});assert.equal(queue.length,q1,'kein zweites Umschreiben');
s1.personId=anna;const r2=await T.pull();assert.equal(r2.applied.umgeschrieben,0);assert.equal(s1.personId,anna,'DP2-Änderung des Planers bleibt');
assert.match(T.stateOf(byRef('CT-S1')).text,/zurückgeändert/);
// 5. Neue Bestätigung später (wartet → bestätigt) wird übernommen
remote=remote.map(r=>r.dienst_ref==='CT-S3'?{...r,status:'bestaetigt',geaendert_am:'2026-12-03T10:00:00Z'}:r);
const r3=await T.pull();assert.equal(r3.applied.umgeschrieben,1);assert.equal(K.shifts.find(s=>s.id==='CT-S3').personId,bernd);
// 6. Ohne Planerrecht: nichts umschreiben, kein Abholen im Takt
const has=K.auth.has;K.auth.has=p=>p==='roster.swap.resolve'?false:has(p);
remote=remote.map(r=>r.dienst_ref==='CT-S2'?{...r,status:'bestaetigt',an_person:carla}:r);
assert.equal((await T.poll({force:true})).reason,'role');
assert.equal(T.apply().skipped,'rights');K.auth.has=has;
// 7. Speichern/Wiederherstellen behält den Merker „einmal übernommen“
const snap=T.snapshot();T.restore(snap);assert.ok(byRef('CT-S1').uebernommenAm,'Merker bleibt');
// 8. Unvollständige Zeilen werden ignoriert
assert.equal(T.merge([T.fromRemote({id:'x',status:'offen'})]),0);
// 9. Planer entscheidet in DP2 (KC-DP-CLUB-TAUSCH-ENTSCHEIDEN): bestätigen schreibt sofort um, ablehnen nur Status; Regeln vor dem Aufruf
{
  const entsch=[];K.supabaseConnection.dienstTauschEntscheiden=async(a)=>{entsch.push(a);return {id:a.id,status:a.aktion==='bestaetigen'?'bestaetigt':'abgelehnt',an_person:bernd,entschieden_am:'2026-12-04T12:00:00Z',grund:a.grund};};
  K.shifts.push({id:'CT-S6',personId:carla,date:day,start:9,end:11,zone:'back',area:'Küche',layer:'planned',breakMinutes:0,status:'published',version:1});
  T.merge([T.fromRemote(row('00000000-0000-4000-9335-000000000006','CT-S6',carla,bernd,'uebernommen',9,11)),T.fromRemote(row('00000000-0000-4000-9335-000000000007','CT-S7',anna,null,'offen',8,9))]);
  const r6=T.byId('00000000-0000-4000-9335-000000000006'),r7=T.byId('00000000-0000-4000-9335-000000000007');
  assert.equal(T.canDecide(r6),true);assert.equal(T.canDecide(r7),true);assert.equal(T.canDecide(byRef('CT-S1')),false,'bestätigte nicht mehr');
  await assert.rejects(T.decide(r7.id,'bestaetigen'),/niemand übernommen/);assert.equal(entsch.length,0,'Regel vor dem Aufruf');
  const q0=queue.length,d1=await T.decide(r6.id,'bestaetigen');
  assert.deepEqual({...d1},{status:'bestaetigt',applied:'umgeschrieben'});assert.deepEqual({...entsch[0]},{id:r6.id,aktion:'bestaetigen',grund:null});
  assert.equal(K.shifts.find(s=>s.id==='CT-S6').personId,bernd,'sofort im Sollplan');assert.equal(queue.length,q0+1,'eine Synchronisierung');
  assert.ok(audit.some(a=>a.action==='swap.club.decide'&&a.entityId===r6.id),'Prüfprotokoll Entscheidung');
  const d2=await T.decide(r7.id,'ablehnen',{grund:' Bereich voll '});
  assert.equal(d2.status,'abgelehnt');assert.equal(entsch[1].grund,'Bereich voll');assert.equal(K.shifts.find(s=>s.id==='CT-S2').personId,anna,'Ablehnen ändert den Plan nicht');
  const has2=K.auth.has;K.auth.has=p=>p==='roster.swap.resolve'?false:has2(p);
  T.merge([T.fromRemote(row('00000000-0000-4000-9335-000000000008','CT-S8',anna,bernd,'uebernommen',7,8))]);
  assert.equal(T.canDecide(T.byId('00000000-0000-4000-9335-000000000008')),false);await assert.rejects(T.decide('00000000-0000-4000-9335-000000000008','bestaetigen'),/Planerrecht/);
  K.auth.has=has2;assert.equal(entsch.length,2,'ohne Recht kein Aufruf');
}
// 9b. Teil-Übernahme (KC-DP-CLUB-TAUSCH-TEIL, Club App 4.7.0): Dienst wird geteilt, Pause beim längsten Stück, genau einmal, Rest später ebenso
{
  K.shifts.push({id:'CT-W',personId:anna,date:day,start:13,end:18,zone:'back',area:'Hinten',layer:'planned',breakMinutes:30,status:'published',version:2});
  const t1=T.fromRemote(row('abcdef12-0000-4000-9335-000000000010','CT-W',anna,carla,'bestaetigt',15,18,{teil:true,pause_min:30}));
  assert.equal(t1.teil,true);T.merge([t1]);const r1=T.byId(t1.id);
  const q0=queue.length;assert.equal(T.applyOne(r1),'umgeschrieben');
  const w=K.shifts.find(s=>s.id==='CT-W'),c=K.shifts.find(s=>s.id==='CT-W-Tabcdef12');
  assert.deepEqual([w.personId,w.start,w.end,w.breakMinutes,w.version],[anna,13,15,0,3],'Abgeber behält 13–15 (Pause beim längeren Stück)');
  assert.deepEqual([c.personId,c.start,c.end,c.breakMinutes,c.area],[carla,15,18,30,'Hinten'],'Übernehmer bekommt 15–18 mit Kennung wie die Club App');
  assert.deepEqual(queue.slice(q0).map(x=>x.operation),['update','create']);
  assert.equal(T.applyOne(r1),'schon');assert.equal(T.stateOf(r1).code,'uebernommen');
  // Rest 13–15 (neues Angebot, wieder teil=true) geht ganz an Bernd: Stück wechselt die Person, nichts Neues
  const t2=T.fromRemote(row('99887766-0000-4000-9335-000000000011','CT-W',anna,bernd,'bestaetigt',13,15,{teil:true,teil_von:t1.id}));T.merge([t2]);
  assert.equal(T.applyOne(T.byId(t2.id)),'umgeschrieben');
  assert.deepEqual([w.personId,w.start,w.end],[bernd,13,15]);assert.equal(K.shifts.filter(s=>String(s.id).startsWith('CT-W')).length,2,'kein Doppel');
  // Teil in der Mitte → Abgeber behält zwei Stücke
  K.shifts.push({id:'CT-M',personId:anna,date:day,start:13,end:18,zone:'back',area:'Hinten',layer:'planned',breakMinutes:30,status:'published',version:1});
  const t3=T.fromRemote(row('11223344-0000-4000-9335-000000000012','CT-M',anna,carla,'bestaetigt',14,16,{teil:true,pause_min:0}));T.merge([t3]);
  assert.equal(T.applyOne(T.byId(t3.id)),'umgeschrieben');
  const m=K.shifts.filter(s=>String(s.id).startsWith('CT-M')).map(s=>[s.id,s.personId,s.start,s.end,s.breakMinutes]);
  assert.deepEqual(m,[['CT-M',anna,13,14,0],['CT-M-T11223344',carla,14,16,0],['CT-M-T11223344R',anna,16,18,30]]);
  // Stück steht schon bei einer dritten Person → Konflikt, nichts ändern
  const t4=T.fromRemote(row('55667788-0000-4000-9335-000000000013','CT-M',carla,bernd,'bestaetigt',16,18,{teil:true}));T.merge([t4]);
  assert.equal(T.applyOne(T.byId(t4.id)),'konflikt');
}
// 10. Verdrahtung
const read=f=>readFile(path.join(root,f),'utf8');
const [idx,sync,prov,menu,app]=await Promise.all(['index.html','src/core/auto-sync.js','src/adapters/supabase-provider.js','src/ui/register-actions.js','src/ui/app.js'].map(read));
const release=JSON.parse(await read('release-version.json'));
// Build 340: mindestens Build 339 (Teil-Übernahme) – spätere Builds ohne Änderung an diesen Dateien dürfen die Kennung behalten
const tauschBuild=f=>{const a=`${f}?v=${release.version}-b`,k=idx.indexOf(a);return k<0?NaN:Number((idx.slice(k+a.length).match(/^\d+/)||[])[0]);};
assert.ok(['src/core/club-dienst-tausch.js','src/ui/club-dienst-tausch-ui.js'].every(f=>tauschBuild(f)>=339&&tauschBuild(f)<=release.build),'Skripte mit Buildkennung ab 339 (nicht über dem zentralen Build) eingebunden');
assert.ok(idx.indexOf('src/core/ist-rueckmeldung.js')<idx.indexOf('src/core/club-dienst-tausch.js'),'nach der Ist-Rückmeldung (gemeinsame Zeitrechnung)');
assert.ok(/K\.clubDienstTausch\?\.poll\?\.\(\)/.test(sync),'Auto-Sync-Takt');
assert.ok(/\/rest\/v1\/rpc\/kc_dp_dienst_tausch_liste/.test(prov)&&/dienstTausch\}|,dienstTausch[,}]/.test(prov),'Supabase-Funktion');
assert.ok(/\/rest\/v1\/rpc\/kc_dp_dienst_tausch_entscheiden/.test(prov)&&/,dienstTauschEntscheiden[,}]/.test(prov),'Supabase-Funktion Entscheiden');
const ui=await read('src/ui/club-dienst-tausch-ui.js');assert.ok(ui.includes('data-ct-ok')&&ui.includes('data-ct-nein')&&ui.includes("core().decide(id,aktion,{grund})"),'Knöpfe im Dialog');
assert.ok(menu.includes("['club-tausch','🔁 Tauschbörse der Club App']")&&menu.includes("action==='club-tausch'"),'Menü Soll');
assert.ok(app.includes("['clubTausch',K.clubDienstTausch?.snapshot?.()")&&app.includes("'istRueckmeldungen','clubTausch']")&&app.includes("K.clubDienstTausch?.restore?.(vals[keys.indexOf('clubTausch')])"),'Speichern und Laden');
console.log('Club-Tauschbörse: ok');
