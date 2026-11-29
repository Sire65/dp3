// Build 332 · DP2-F-PUSH-NIGHT-OFF: Den automatischen Folgetagsplan (Push an jedes Mitglied mit seinen Diensten) übernimmt die Club App.
// DoD: publishPreview sendet nichts an den Server, solange die Club App zuständig ist; mit nightPlanOwner='dp2' bleibt der alte Weg erhalten;
// andere Pushs (send) laufen unverändert über den Server.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';

const root=path.resolve(import.meta.dirname,'..');
const document={readyState:'complete',head:{appendChild:()=>{}},querySelector:()=>null,createElement:()=>({dataset:{}}),addEventListener:()=>{}};
const calls=[];
const context=vm.createContext({window:{},document,console,setTimeout,clearTimeout,setInterval:()=>0,clearInterval:()=>{},navigator:{userAgent:'test'},
  fetch:async(url,opt)=>{calls.push(JSON.parse(opt.body));return {ok:true,status:200,text:async()=>JSON.stringify({sent:1}),json:async()=>({sent:1})};}});
vm.runInContext(await readFile(path.join(root,'src/adapters/push.js'),'utf8'),context,{filename:'push.js'});
const K=context.window.KCDP,P=K.pushAdapter;
// Server-Aufrufe über die Supabase-Verbindung abfangen
K.supabaseConnection={validateConfig:()=>({url:'https://example.invalid',publishableKey:'pk'}),sessionSnapshot:()=>({access_token:'t'}),ensureSession:async()=>{}};
const snapshot={version:7,shifts:[{personId:'P1',date:'2026-12-05',start:15,end:23,area:'Stand vorne'}]};

assert.equal(P.state.nightPlanOwner,'club-app','Standard: Club App ist zuständig');
assert.equal(P.nightPlanByDp2(),false);
const out=await P.publishPreview(snapshot);
assert.equal(out.status,'handed_over');assert.equal(out.owner,'club-app');assert.equal(out.sent,false);
assert.equal(calls.length,0,'keine Nachtversand-Daten an den Server');

// Wieder aktivierbar (Funktion nicht entfernt)
P.state.nightPlanOwner='dp2';
assert.equal(P.nightPlanByDp2(),true);
await P.publishPreview(snapshot).catch(()=>{});
assert.ok(calls.some(c=>c.action==='publishPreview'||JSON.stringify(c).includes('publishPreview')),'alter Weg ruft publishPreview am Server auf');
P.state.nightPlanOwner='club-app';

// Andere Pushs unverändert
assert.equal(typeof P.send,'function');assert.equal(typeof P.sendMany,'function');assert.equal(typeof P.createReplacement,'function');

// UI-Vertrag: Push-Center zeigt die Übergabe und bietet nur Ausschalten an
const ux=await readFile(path.join(root,'src/ui/role-ux.js'),'utf8');
assert.ok(ux.includes('DP2-F-PUSH-NIGHT-OFF'));assert.ok(ux.includes('nightPlanByDp2'));assert.ok(ux.includes('enabled:false'));
const wf=await readFile(path.join(root,'src/core/workflow.js'),'utf8');
assert.ok(wf.includes('K.notifications?.onPlanPublished?.(snapshot,previousPublished)'),'Planveröffentlichungs-Meldung unverändert');
console.log('Folgetagsplan-Übergabe an Club App OK');
