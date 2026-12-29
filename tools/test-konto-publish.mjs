// Build 326 · DP2-F-KONTO-01 / KICC-F-113 Phase 2: Kontoauszug-Zeilen je Person für „Mein Stundenkonto“ der Club App.
// Gleiche Zählung wie der Kontoauszug (K.personAccountPrint.counted), Art (Stand/Sonder/Erstattung), gelöschte Ist-Zeiten fehlen,
// nur bei Änderung veröffentlichen, nur Planungsrollen, Abschluss je Tag, Prüfsumme stabil.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';

const root=path.resolve(import.meta.dirname,'..');
const document={readyState:'complete',write:()=>{},addEventListener:()=>{},querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,body:{}};
class MutationObserver{observe(){}}
const context=vm.createContext({window:{},document,MutationObserver,console,setTimeout,clearTimeout,structuredClone});
for(const file of ['src/core/model.js','src/core/auth.js','src/core/configuration.js','src/core/planning.js','src/core/actual.js','src/core/special-events.js','src/core/hour-reports.js','src/ui/person-account-print.js','src/core/konto-publish.js']){
  vm.runInContext(await readFile(path.join(root,file),'utf8'),context,{filename:file});
}
const K=context.window.KCDP,KP=K.kontoPublish,P=K.personAccountPrint;
K.recordAudit=()=>{};K.sync={enqueue:()=>{}};K.persistAll=async()=>true;
assert.equal(KP.VERSION,'0.2.0');assert.equal(typeof P.counted,'function');assert.equal(typeof P.active,'function');
const [anna,bernd]=K.people.filter(p=>p.active&&p.personType==='member').map(p=>p.personId);
K.hourReports=[{id:'HR-E1',source:'erstattung',status:'bestaetigt'},{id:'HR-S1',source:'club_app',status:'bestaetigt'}];
K.actualShifts=[
  {id:'A-1',personId:anna,date:'2026-12-04',start:11,end:17.5,breakMinutes:30,source:'timeclock',area:'Stand vorne',status:'recorded'},
  {id:'A-SE-1',personId:anna,date:'2026-11-20',start:14,end:15.5,source:'self_report',zone:'special',area:'Z · Besorgungen & Fahrten',specialEventId:'SE-BF',specialEventTitle:'Besorgungen & Fahrten',hourReportId:'HR-E1',taetigkeit:'transport',status:'recorded'},
  {id:'A-SE-2',personId:bernd,date:'2026-11-10',start:7,end:15.5,source:'self_report',zone:'special',specialEventId:'SE-GK',specialEventTitle:'Grünkohl kochen',hourReportId:'HR-S1',taetigkeit:'kochen',status:'recorded'},
  {id:'A-2',personId:bernd,date:'2026-12-05',start:15,end:23,source:'manual_correction',correctedAt:'2026-12-06T08:00:00Z',status:'recorded'},
  {id:'A-3',personId:bernd,date:'2026-12-06',start:15,end:23,source:'timeclock',status:'deleted'}];
let r=KP.rows();
assert.equal(JSON.stringify(r.map(x=>x.entry_key).sort()),JSON.stringify(['A-1','A-2','A-SE-1','A-SE-2']),'gelöschte Ist-Zeit fehlt');
const z=k=>r.find(x=>x.entry_key===k);
assert.equal(z('A-1').art,'stand');assert.equal(z('A-1').anlass,'Dienst am Stand');assert.equal(z('A-1').taetigkeit,'Stand vorne');
assert.equal(z('A-1').minutes,Math.round(P.counted(K.actualShifts[0])*60),'gleiche Zählung wie der Kontoauszug');
assert.equal(z('A-SE-1').art,'erstattung');assert.equal(z('A-SE-1').anlass,'Besorgungen & Fahrten');assert.equal(z('A-SE-1').hour_report_id,'HR-E1');assert.equal(z('A-SE-1').minutes,90);
assert.equal(z('A-SE-2').art,'sonder');assert.equal(z('A-SE-2').anlass,'Grünkohl kochen');assert.equal(z('A-SE-2').taetigkeit,'Kochen');
assert.equal(z('A-2').korrigiert,true);assert.equal(z('A-1').korrigiert,false);
assert.ok(r.every(x=>/^[0-9a-f]{8}$/.test(x.checksum)));
assert.equal(JSON.stringify(KP.rows()),JSON.stringify(r),'stabil: gleiche Daten → gleiche Zeilen und Prüfsummen');
// Summe je Person = Kontoauszug „Ist geprüft“
const sumKonto=pid=>P.buildRows(pid,'2026-11-01','2026-12-31').reduce((n,x)=>n+x.i,0);
for(const pid of [anna,bernd])assert.equal(r.filter(x=>x.person_id===pid).reduce((n,x)=>n+x.minutes,0),Math.round(sumKonto(pid)*60),'Summe wie im Kontoauszug');
// Abschluss je Tag
K.daysPublishBridge={istStatusFor:d=>({istStatus:d<='2026-12-04'?'closed':'open'}),planningMembership:async()=>({role:'planner'})};
r=KP.rows();assert.equal(z('A-1').abgeschlossen,true);assert.equal(z('A-2').abgeschlossen,false);

// Veröffentlichen: nur Planer, nur bei Änderung, Fehler sichtbar
const gesendet=[];K.supabaseConnection={publishKonto:async x=>{gesendet.push(x);return {ok:true,geschrieben:x.rows.length,entfernt:0};}};
K.currentUser={personId:anna,role:'employee'};
assert.equal((await KP.publishNow()).reason,'role');assert.equal(gesendet.length,0);
K.currentUser={personId:'planer',role:'planner'};
let res=await KP.publishNow();assert.equal(res.ok,true);assert.equal(gesendet.length,1);assert.equal(gesendet[0].eventId,K.eventConfig?.eventId||'KC-WM-2026');assert.equal(gesendet[0].rows.length,4);
assert.equal((await KP.publishNow()).reason,'unchanged','unverändert → keine Server-Anfrage');assert.equal(gesendet.length,1);
assert.equal((await KP.poll()).reason,'interval');
K.actualShifts[0].end=18;res=await KP.publishNow();assert.equal(res.ok,true);assert.equal(gesendet.length,2,'Änderung → neu veröffentlicht');
K.daysPublishBridge.planningMembership=async()=>null;K.actualShifts[0].end=18.5;
assert.equal((await KP.publishNow()).reason,'role','ohne aktive Planungsrolle in Supabase nichts senden');
K.daysPublishBridge.planningMembership=async()=>({role:'planner'});
K.supabaseConnection.publishKonto=async()=>({ok:false});
await assert.rejects(()=>KP.publishNow(),/nicht bestätigt/);assert.match(KP.state.lastError,/nicht bestätigt/);
console.log('✓ Kontoauszug veröffentlichen: gleiche Zählung wie der Kontoauszug, Art Stand/Sonder/Erstattung, gelöschte fehlen, Abschluss je Tag, nur Planer, nur bei Änderung');

// ---------- Build 340 · KICC-F-115: Tageszeilen (Vertrag KC_DP_KONTO_V2) ----------
K.supabaseConnection={publishKonto:async x=>({ok:true,geschrieben:x.rows.length,entfernt:0})};
K.actualShifts[0].end=17.5;
K.wishes=[{id:'W-1',personId:anna,date:'2026-12-04',start:10,end:18,wishType:'preferred',status:'active'}];
K.shifts=[{id:'S-1',personId:anna,date:'2026-12-04',start:11,end:17,layer:'planned',area:'Verkauf',status:'planned'},
  {id:'S-2',personId:anna,date:'2026-12-07',start:11,end:17,layer:'planned',area:'Verkauf',status:'planned'}];
// Ist-Rückmeldung mit Freitext-Grund: darf NIE in die Tageszeilen
K.istRueckmeldung={forPersonDate:(pid,d)=>pid===bernd&&d==='2026-12-05'?[{code:'abgelehnt',row:{grund:'GEHEIM-GRUND',planerGrund:'GEHEIM-PLANER',zufrieden:1},soll:'15:00–23:00',ist:'15:00–22:00'}]:[],fmt:h=>String(h)};
const T=KP.tageRows();
const tag=(pid,d)=>T.find(x=>x.person_id===pid&&x.work_date===d);
const t1=tag(anna,'2026-12-04');
assert.ok(t1,'Tag mit Wunsch/Soll/Ist vorhanden');
assert.deepEqual(JSON.parse(JSON.stringify(t1.wunsch)).map(x=>[x.von,x.bis]),[[10,18]]);
assert.deepEqual(JSON.parse(JSON.stringify(t1.soll)),[{von:11,bis:17,bereich:'Verkauf'}]);
assert.equal(t1.ist.length,1);assert.equal(t1.ist[0].kennz,'ist');assert.equal(t1.ist[0].min,Math.round(P.counted(K.actualShifts[0])*60));
assert.equal(t1.buchungen[0].quelle,'TimeClock');
assert.equal(t1.w_min,480);assert.equal(t1.s_min,360);
assert.ok(tag(anna,'2026-12-07').marker.includes('buchung_fehlt'),'Soll ohne Ist → Buchung fehlt');
assert.ok(tag(bernd,'2026-12-05').marker.includes('korrigiert'));
assert.equal(tag(bernd,'2026-12-05').ist[0].kennz,'korrigiert');
assert.equal(tag(bernd,'2026-11-10').ist[0].kennz,'sonder');assert.equal(tag(bernd,'2026-11-10').ist[0].titel,'Grünkohl kochen');
const h=tag(bernd,'2026-12-05').hinweise;assert.equal(h.length,1);assert.equal(h[0].code,'abgelehnt');assert.equal(h[0].ist,'15:00–22:00');
assert.ok(!JSON.stringify(T).includes('GEHEIM'),'keine Freitext-Gründe');assert.ok(!JSON.stringify(T).includes('zufrieden')&&!JSON.stringify(T).includes('Stimmung'),'keine Stimmung');
assert.ok(!T.some(x=>x.work_date==='2026-12-02'&&x.person_id===anna&&x.ist.some(i=>i.von===8)),'keine Präsentationsbeispiele');
// gleiche Summen wie der Kontoauszug
for(const pid of [anna,bernd]){const sm=P.summary(P.buildRows(pid,'0000-01-01','9999-12-31'));const tt=T.filter(x=>x.person_id===pid);
  assert.equal(tt.reduce((n,x)=>n+x.i_min,0),Math.round(sm.actual*60),'Ist wie Kontoauszug');assert.equal(tt.reduce((n,x)=>n+x.s_min,0),Math.round(sm.planned*60),'Soll wie Kontoauszug');}
assert.ok(T.every(x=>/^[0-9a-f]{8}$/.test(x.checksum)));assert.equal(JSON.stringify(KP.tageRows()),JSON.stringify(T),'stabil');
// Testpersonen und Externe fehlen
const test=K.people.find(p=>p.personId===anna);test.testScenario=true;assert.ok(!KP.tageRows().some(x=>x.person_id===anna));delete test.testScenario;
// Veröffentlichen V2: eigener Takt, Fehler stoppt V1 nicht und bleibt sichtbar
const v1=[],v2=[];KP.state.lastSignature=null;KP.state.lastTageSignature=null;
K.supabaseConnection={publishKonto:async x=>{v1.push(x);return {ok:true,geschrieben:x.rows.length,entfernt:0};},publishKontoTage:async x=>{v2.push(x);return {ok:true,geschrieben:x.rows.length,entfernt:0};}};
res=await KP.publishNow();assert.equal(res.ok,true);assert.equal(v1.length,1);assert.equal(v2.length,1);assert.equal(res.tage.ok,true);assert.equal(v2[0].rows.length,T.length);
assert.equal((await KP.publishNow()).reason,'unchanged');assert.equal(v2.length,1);
K.wishes[0].end=19;res=await KP.publishNow();assert.equal(v1.length,1,'nur Wunsch geändert → V1 nicht neu');assert.equal(v2.length,2,'V2 neu');
K.supabaseConnection.publishKontoTage=async()=>{throw new Error('Funktion fehlt');};K.wishes[0].end=20;
res=await KP.publishNow();assert.equal(res.tage.ok,false);assert.match(KP.state.lastTageError,/Funktion fehlt/);assert.equal(KP.state.lastError,null);
console.log('✓ Kontoauszug-Tage (V2): Wunsch/Soll/Ist/Buchungen/Hinweise/Marker wie im Kontoauszug, gleiche Summen, keine Gründe/Stimmung/Testpersonen, eigener Takt, Fehler sichtbar');

// Missing raw endpoints are not midnight; confirmed working hours remain authoritative.
K.actualShifts=[{id:'A-MISSING',personId:anna,date:'2030-12-11',start:17,end:23,status:'recorded',source:'manual_correction',original:{start:17,end:null,source:'timeclock'}},
{id:'A-OTHER',personId:anna,date:'2030-12-13',start:15,end:20,status:'recorded',source:'manual_correction',original:{start:15.17,source:'timeclock'}}];
K.wishes=[];K.shifts=[];K.istRueckmeldung={forPersonDate:()=>[]};
K.hourReports=[{id:'HR-DUP',personId:anna,date:'2030-12-11',start:17,end:23,status:'gemeldet'},
{id:'HR-REVIEWED',personId:anna,date:'2030-12-13',start:15,end:21,status:'gemeldet'},
{id:'HR-NEW',personId:anna,date:'2030-12-13',start:15,end:22,status:'gemeldet'}];
K.actualInbox={classify:()=>[{type:'hours',row:K.hourReports[1],done:true,resolved:true}]};
let missing=KP.tageRows().filter(x=>x.person_id===anna&&x.work_date.startsWith('2030'));
assert.equal(missing.length,2);
assert.equal(missing[0].buchungen[0].bis,null,'missing end remains null in publication');
assert.equal(missing[1].buchungen[0].bis,null,'absent original end must not use corrected end');
assert.equal(missing.reduce((n,x)=>n+x.i_min,0),660,'confirmed actual total stays 11 hours');
assert.equal(missing[0].hinweise.length,0,'identical pending report is not shown twice');
assert.equal(missing[1].hinweise.length,1,'reviewed old report hidden; new report remains');
assert.equal(missing[1].hinweise[0].bis,22);
const printed=P.buildHtml({personIds:[anna],start:'2030-12-11',end:'2030-12-13',nameMode:'clear',onlyActivity:true,detail:'full',header:'minimal',documentMode:'single',graphPage:false});
assert.match(printed,/17:00–Gehen fehlt/);
assert.match(printed,/15:10–Gehen fehlt/);
assert.doesNotMatch(printed,/–00:00/);
for(const empty of [null,undefined,'','   ']){
 K.actualShifts[0].original.end=empty;
 assert.equal(KP.tageRows().find(x=>x.work_date==='2030-12-11').buchungen[0].bis,null);
 assert.equal(P.counted({start:empty,end:23}),0,'incomplete row cannot create hours');
}
K.actualShifts[0].original.start=0;K.actualShifts[0].original.end=1;
assert.equal(KP.tageRows().find(x=>x.work_date==='2030-12-11').buchungen[0].von,0,'explicit midnight remains valid');
K.actualInbox.classify=()=>[];
assert.equal(KP.tageRows().find(x=>x.work_date==='2030-12-13').hinweise.length,2,'changed review/source state reopens old report');
console.log('✓ Missing raw clock endpoints stay missing, explicit midnight preserved, duplicate/reviewed notes hidden, new reports visible, actual hours unchanged');
