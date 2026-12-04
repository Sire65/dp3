// Build 335 · Dienst-Tausch-Börse der Club App im Dienstplan (KC-DP-CLUB-TAUSCH, Auftrag B2 aus KC-Clubapp docs/CODEX_AUFTRAG_DIENST_TAUSCH.md,
// Freigabe Hansi 04.12.2026 „beide Lücken beheben“).
// Die Club App führt die Tauschbörse (kc_club_dienst_tausch, nur Club-Server schreibt): Mitglied bietet einen veröffentlichten Dienst an
// (dienst_ref = kc_dp_plan_published.source_shift_id = DP2-Dienst-ID) → ein anderes Mitglied übernimmt → der Planer bestätigt in der Club App.
// DP2 liest ausschließlich über kc_dp_dienst_tausch_liste (Probe-Angebote kommen nie an) und
//  1. schreibt bestätigte Übergaben in den Sollplan um (Dienst von von_person auf an_person) – genau einmal je Angebot; der nächste
//     Auto-Sync veröffentlicht den Plan, die Club App sieht den Dienst dann direkt bei an_person (und zählt ihn nicht doppelt),
//  2. zeigt dem Planer offene und übernommene Angebote („sucht Ersatz“, „wartet auf Bestätigung“).
// Regeln:
// - Umschreiben nur mit Planerrecht roster.swap.resolve und nur, wenn der Dienst noch bei von_person steht. Steht er schon bei an_person: erledigt.
//   Steht er bei einer dritten Person (Planer hat inzwischen anders entschieden): Konflikt, nichts ändern.
// - Jedes Angebot wird höchstens einmal umgeschrieben (Merker uebernommenAm). Ändert der Planer den Dienst danach in DP2, gilt DP2.
// - Prüfhinweise (Einsatzregeln, Überschneidungen) verhindern das Umschreiben nicht – der Planer hat in der Club App bestätigt; sie werden angezeigt.
// - kc_club_dienst_tausch nur lesen – einzige Ausnahme: der Planer bestätigt/lehnt ab (decide → kc_dp_dienst_tausch_entscheiden; gleiche Regeln wie
//   die Club App, die Datenbank prüft; der Club-Server schickt danach dieselben Mitteilungen). KC-DP-CLUB-TAUSCH-ENTSCHEIDEN.
(function(){
  'use strict';
  const K=window.KCDP=window.KCDP||{};
  const VERSION='0.2.0';
  const POLL_MS=5*60000;
  const SICHTBAR=['offen','uebernommen','bestaetigt'];
  K.clubTausch=Array.isArray(K.clubTausch)?K.clubTausch:[];
  const clone=v=>JSON.parse(JSON.stringify(v));
  const isoDate=v=>{const s=String(v||'').slice(0,10);return /^\d{4}-\d{2}-\d{2}$/.test(s)?s:null;};
  const inactive=s=>!s||['deleted','cancelled','absent','failed'].includes(String(s.status||''));
  const tz=()=>K.eventConfig?.timezone||'Europe/Berlin';
  let lastPullAt=0,pulling=null;

  // timestamptz → Dezimalstunden am Diensttag: dieselbe Rechnung wie die Ist-Rückmeldung (src/core/ist-rueckmeldung.js), kein zweiter Kern.
  const hoursOn=(iso,date)=>K.istRueckmeldung?.hoursOn?K.istRueckmeldung.hoursOn(iso,date):null;
  const fmt=h=>K.istRueckmeldung?.fmt?K.istRueckmeldung.fmt(h):String(h??'–');

  // Supabase-Zeile (snake_case, kc_dp_dienst_tausch_liste) → DP2-Zeile.
  function fromRemote(r){
    const date=isoDate(r.work_date);
    return {id:String(r.id),eventId:r.event_id||null,dienstRef:r.dienst_ref!=null?String(r.dienst_ref):null,vonPerson:r.von_person||null,anPerson:r.an_person||null,
      status:String(r.status||''),date,start:hoursOn(r.start_zeit,date),end:hoursOn(r.ende_zeit,date),pauseMin:Number(r.pause_min||0)||0,bereich:r.bereich||'',zone:r.zone||null,
      nachricht:r.nachricht||'',grund:r.grund||'',anAm:r.an_am||null,entschiedenAm:r.entschieden_am||null,erstelltAm:r.erstellt_am||null,geaendertAm:r.geaendert_am||null};
  }
  // Neue Lage übernehmen; lokale Merker (uebernommenAm, Ergebnis) bleiben erhalten.
  function merge(rows){
    let changed=0;
    for(const r of rows||[]){
      if(!r?.id||!r.dienstRef||!r.vonPerson||!r.date)continue;
      const i=K.clubTausch.findIndex(x=>x.id===r.id);
      if(i<0){K.clubTausch.push(clone(r));changed++;continue;}
      const old=K.clubTausch[i],next={...old,...r,uebernommenAm:old.uebernommenAm||null,ergebnis:old.ergebnis||null};
      if(JSON.stringify(next)!==JSON.stringify(old)){K.clubTausch[i]=next;changed++;}
    }
    if(changed)notify();
    return changed;
  }
  const byId=id=>K.clubTausch.find(r=>r.id===id)||null;
  const shiftFor=r=>(K.shifts||[]).find(s=>s.layer==='planned'&&!inactive(s)&&String(s.id)===String(r.dienstRef))||null;
  const name=id=>K.person?.(id)?.name||id||'–';
  const canApply=()=>K.auth?.has?K.auth.has('roster.swap.resolve'):true;

  // Anzeigezustand eines Angebots (Planer-Liste).
  function stateOf(r){
    const base={row:r,zeit:`${fmt(r.start)}–${fmt(r.end)}`};
    if(r.status==='offen')return {...base,code:'gesucht',icon:'🙋',text:'sucht Ersatz'};
    if(r.status==='uebernommen')return {...base,code:'wartet',icon:'⏳',text:`übernommen von ${name(r.anPerson)} – wartet auf Bestätigung`};
    if(r.status!=='bestaetigt')return {...base,code:r.status||'unbekannt',icon:'ℹ️',text:r.status==='abgelehnt'?'abgelehnt':r.status==='zurueckgezogen'?'zurückgezogen':'unbekannt'};
    const s=shiftFor(r);
    if(!s)return {...base,code:'dienst_fehlt',icon:'⚠',text:'bestätigt – Dienst nicht mehr im Sollplan (geändert oder gelöscht)'};
    if(s.personId===r.anPerson)return {...base,code:'uebernommen',icon:'✅',text:`bestätigt – steht im Sollplan bei ${name(r.anPerson)}`};
    if(s.personId===r.vonPerson)return {...base,code:'offen',icon:'⏳',text:r.uebernommenAm?'bestätigt – im Sollplan wieder zurückgeändert (DP2 gilt)':'bestätigt – wird in den Sollplan übernommen'};
    return {...base,code:'konflikt',icon:'⚠',text:`bestätigt – Dienst steht inzwischen bei ${name(s.personId)}, nicht übernommen`};
  }

  // Bestätigte Übergaben in den Sollplan umschreiben (genau einmal je Angebot).
  function applyOne(r){
    if(r.status!=='bestaetigt'||!r.anPerson)return 'keine';
    if(r.uebernommenAm)return 'schon';
    const s=shiftFor(r);
    if(!s)return 'dienst_fehlt';
    if(s.personId===r.anPerson){r.uebernommenAm=new Date().toISOString();r.ergebnis='schon_im_plan';return 'schon';}
    if(s.personId!==r.vonPerson){r.ergebnis='konflikt';return 'konflikt';}
    if(!(K.people||[]).some(p=>p.personId===r.anPerson)){r.ergebnis='person_unbekannt';return 'person_unbekannt';}
    const before=clone(s),baseVersion=Number(s.version||0),issues=(K.validateShift?.({...s,personId:r.anPerson})||[]);
    s.personId=r.anPerson;s.version=baseVersion+1;s.updatedAt=new Date().toISOString();s.clubTauschId=r.id;
    r.uebernommenAm=s.updatedAt;r.ergebnis=issues.some(i=>i.level==='error')?'mit_hinweis':'uebernommen';r.hinweise=issues.map(i=>i.text).slice(0,5);
    K.recordAudit?.('swap.club.apply',{entity:'shift',entityId:s.id,before,after:clone(s),reason:`Tauschbörse Club App bestätigt: ${name(r.vonPerson)} → ${name(r.anPerson)}${r.nachricht?' · '+r.nachricht:''}`,meta:{clubTauschId:r.id,issues:r.hinweise}});
    K.sync?.enqueue?.({entity:'shift',operation:'update',payload:clone(s),baseVersion});
    return 'umgeschrieben';
  }
  function apply(){
    const out={umgeschrieben:0,schon:0,konflikt:0,dienst_fehlt:0,person_unbekannt:0,errors:[]};
    if(!canApply())return {...out,skipped:'rights'};
    for(const r of K.clubTausch){try{const res=applyOne(r);if(res in out)out[res]++;}catch(e){out.errors.push({id:r.id,error:e.message||String(e)});}}
    if(out.umgeschrieben){K.refreshWorkflowState?.();notify();}
    return out;
  }

  function range(){
    const today=new Date().toISOString().slice(0,10),dates=(K.days||[]).map(d=>d.date).filter(Boolean).sort();
    const von=dates[0]&&dates[0]<today?dates[0]:new Date(Date.now()-60*86400000).toISOString().slice(0,10);
    const bis=dates.at(-1)&&dates.at(-1)>today?dates.at(-1):new Date(Date.now()+120*86400000).toISOString().slice(0,10);
    return {von,bis};
  }
  async function pull({von,bis}={}){
    if(!K.supabaseConnection?.dienstTausch)throw new Error('Supabase-Verbindung nicht bereit.');
    const r=range(),rows=await K.supabaseConnection.dienstTausch({von:von||r.von,bis:bis||r.bis});
    const changed=merge((rows||[]).map(fromRemote));lastPullAt=Date.now();
    const applied=apply();
    K.recordAudit?.('swap.club.pull',{entity:'club_tausch',after:{received:(rows||[]).length,changed,umgeschrieben:applied.umgeschrieben,konflikt:applied.konflikt}});
    if(changed||applied.umgeschrieben){try{await K.persistAll?.();}catch(_){/* Speicherfehler meldet die App selbst */}}
    return {received:(rows||[]).length,changed,applied};
  }
  // Auto-Sync-Takt (src/core/auto-sync.js): höchstens alle 5 Minuten und nur für Planerrollen.
  async function poll({force=false}={}){
    if(!K.supabaseConnection?.dienstTausch||!canApply())return {skipped:true,reason:'role'};
    if(!force&&Date.now()-lastPullAt<POLL_MS)return {skipped:true,reason:'interval'};
    if(pulling)return pulling;
    pulling=pull().finally(()=>{pulling=null;});return pulling;
  }

  // Planer entscheidet in DP2: bestätigen (nur „übernommen“) oder ablehnen („offen“/„übernommen“). Bei Bestätigung sofort in den Sollplan umschreiben.
  const canDecide=r=>!!r&&canApply()&&!!K.supabaseConnection?.dienstTauschEntscheiden&&(r.status==='uebernommen'||r.status==='offen');
  async function decide(id,aktion,{grund=''}={}){
    const r=byId(id);
    if(!r)throw new Error('Angebot nicht gefunden.');
    if(!canApply())throw new Error('Nur mit Planerrecht.');
    if(!K.supabaseConnection?.dienstTauschEntscheiden)throw new Error('Supabase-Verbindung nicht bereit.');
    if(aktion==='bestaetigen'&&r.status!=='uebernommen')throw new Error('Noch hat niemand übernommen.');
    if(aktion==='ablehnen'&&!['offen','uebernommen'].includes(r.status))throw new Error('Das geht in diesem Stand nicht mehr.');
    if(!['bestaetigen','ablehnen'].includes(aktion))throw new Error('Unbekannte Aktion.');
    const res=await K.supabaseConnection.dienstTauschEntscheiden({id:r.id,aktion,grund:String(grund||'').trim()||null});
    const before=clone(r);
    r.status=res?.status||(aktion==='bestaetigen'?'bestaetigt':'abgelehnt');r.entschiedenAm=res?.entschieden_am||new Date().toISOString();r.grund=res?.grund||'';
    if(res?.an_person)r.anPerson=res.an_person;
    K.recordAudit?.('swap.club.decide',{entity:'club_tausch',entityId:r.id,before,after:clone(r),reason:`${aktion==='bestaetigen'?'Bestätigt':'Abgelehnt'} in DP2: ${name(r.vonPerson)}${r.anPerson?' → '+name(r.anPerson):''}${r.grund?' · '+r.grund:''}`});
    const applied=r.status==='bestaetigt'?applyOne(r):'keine';
    if(applied==='umgeschrieben')K.refreshWorkflowState?.();
    notify();
    try{await K.persistAll?.();}catch(_){/* Speicherfehler meldet die App selbst */}
    return {status:r.status,applied};
  }

  function list({filter='aktiv'}={}){
    const rows=K.clubTausch.filter(r=>filter==='alle'?true:filter==='wartet'?r.status==='uebernommen':filter==='gesucht'?r.status==='offen':filter==='bestaetigt'?r.status==='bestaetigt':SICHTBAR.includes(r.status)&&(r.status!=='bestaetigt'||stateOf(r).code!=='uebernommen'));
    return rows.sort((a,b)=>String(a.date).localeCompare(String(b.date))||Number(a.start)-Number(b.start));
  }
  function counts(){return {wartet:K.clubTausch.filter(r=>r.status==='uebernommen').length,gesucht:K.clubTausch.filter(r=>r.status==='offen').length,bestaetigt:K.clubTausch.filter(r=>r.status==='bestaetigt').length,
    konflikt:K.clubTausch.filter(r=>r.status==='bestaetigt'&&['konflikt','dienst_fehlt'].includes(stateOf(r).code)).length,alle:K.clubTausch.length};}
  // Offenes Angebot zu einem Sollplan-Dienst (für Hinweise im Plan).
  function forShift(s){return K.clubTausch.find(r=>String(r.dienstRef)===String(s?.id)&&['offen','uebernommen'].includes(r.status))||null;}
  function restore(saved){if(Array.isArray(saved))K.clubTausch=saved.filter(r=>r&&r.id&&r.dienstRef);notify();return K.clubTausch.length;}
  function snapshot(){return clone(K.clubTausch);}
  const listeners=new Set();
  function notify(){listeners.forEach(fn=>{try{fn()}catch(_){}});}

  K.clubDienstTausch={VERSION,fromRemote,merge,pull,poll,apply,applyOne,shiftFor,stateOf,decide,canDecide,list,counts,forShift,restore,snapshot,byId,onChange:fn=>{listeners.add(fn);return ()=>listeners.delete(fn);}};
})();
