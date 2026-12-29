// Build 326 · KICC-F-113 Phase 2 / DP2-F-KONTO-01 (Hansi 24./25.11.2026): DP2 veröffentlicht die Ist-Zeilen seines Kontoauszugs je Person,
// damit „⏱️ Mein Stundenkonto“ in der Club App dieselben Zahlen zeigt wie der DP2-Kontoauszug – eine Wahrheit, keine zweite Rechnung.
// Gezählt wird mit dem Kern des Kontoauszugs (K.personAccountPrint.counted/active – AGENTS 3: kein Parallel-Core).
// Ziel: kc_dp_konto_published über kc_dp_konto_publish (nur Planungsrollen; Migration im Club-App-Repo 20261125_kc_dp_konto_published.sql).
// Gesamtstand je Veranstaltung; der Server schreibt nur geänderte Zeilen (Prüfsumme). Takt: Auto-Sync, höchstens alle 5 Minuten und nur,
// wenn sich der Stand seit der letzten erfolgreichen Veröffentlichung geändert hat.
// Build 340 · KICC-F-115 / DP2-F-KONTO-02 (Hansi 05.12.2026, KICC docs/KONZEPT-CLUB-KONTOAUSZUG.md): zusätzlich die fertigen TAGESZEILEN des
// Kontoauszugs je Person (Wunsch, Soll, Ist geprüft, Ist aus Buchungen, Hinweise, Marker, Minuten) – Vertrag KC_DP_KONTO_V2, Ziel
// kc_dp_konto_tage_published über kc_dp_konto_tage_publish. Damit zeigt der „🧾 Kontoauszug“ der Club App denselben Aufbau und dieselben Zahlen
// wie hier. Erzeugt mit K.personAccountPrint.buildRows (keine zweite Rechnung). NICHT veröffentlicht: Stimmung, Gründe als Freitext,
// Präsentationsbeispiele, Testpersonen, externe Personen. V1 (Ist-Zeilen) bleibt unverändert.
(function(){
'use strict';
const K=window.KCDP=window.KCDP||{};
const VERSION='0.2.0',POLL_MS=5*60*1000;
const state={inFlight:null,lastRunAt:null,lastSignature:null,lastResult:null,lastError:null,lastTageSignature:null,lastTageResult:null,lastTageError:null};
const text=(v,max)=>{const s=String(v??'').trim();return s?s.slice(0,max):null;};
// kleine, stabile Prüfsumme (FNV-1a, 32 Bit) – nur zum Erkennen von Änderungen, kein Schutz
function hash(s){let h=0x811c9dc5;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0;}return h.toString(16).padStart(8,'0');}
const round2=v=>Math.round(Number(v)*100)/100;

function artOf(a){
  if(a.hourReportId){const r=(K.hourReports||[]).find(x=>x.id===a.hourReportId);if(r?.source==='erstattung'||a.erstattungId)return 'erstattung';return 'sonder';}
  if(a.specialEventId||a.source==='self_report'||a.zone==='special')return 'sonder';
  return 'stand';
}
function anlassOf(a,art){
  if(art==='stand')return 'Dienst am Stand';
  return text(a.specialEventTitle||K.specialEventsCore?.get?.(a.specialEventId)?.titel||String(a.area||'').replace(/^Z\s*·\s*/,'')||'Sondereinsatz',120);
}
// Zeilen für kc_dp_konto_publish – nur Ist-Zeiten, die der Kontoauszug zählt
function rows(){
  const P=K.personAccountPrint;if(!P?.counted||!P?.active)throw new Error('Kontoauszug-Kern nicht geladen.');
  const closed=d=>K.daysPublishBridge?.istStatusFor?.(d)?.istStatus==='closed';
  const out=[];
  for(const a of K.actualShifts||[]){
    if(!a?.id||!a.personId||!/^\d{4}-\d{2}-\d{2}$/.test(String(a.date||''))||!P.active(a))continue;
    const art=artOf(a),start=hm(a.start),end=hm(a.end);
    const row={entry_key:String(a.id).slice(0,120),person_id:String(a.personId).slice(0,80),work_date:a.date,
      start_h:Number.isFinite(start)?round2(start):null,end_h:Number.isFinite(end)?round2(end):null,break_minutes:Math.max(0,Math.round(P.breakMinutes?P.breakMinutes(a):Number(a.breakMinutes||0))),
      minutes:Math.max(0,Math.round(P.counted(a)*60)),art,anlass:anlassOf(a,art),taetigkeit:text(art==='stand'?a.area:(K.hourReportsCore?.activityLabel?.(a.taetigkeit)||a.taetigkeit),40),
      special_event_id:text(a.specialEventId,80),hour_report_id:text(a.hourReportId,80),quelle:text(a.source,40),
      korrigiert:!!(a.correctedAt||(a.original&&(Math.abs(Number(a.original.start)-start)>.001||Math.abs(Number(a.original.end)-end)>.001))),abgeschlossen:closed(a.date)};
    row.checksum=hash(JSON.stringify(row));
    out.push(row);
  }
  return out.sort((x,y)=>x.work_date.localeCompare(y.work_date)||x.entry_key.localeCompare(y.entry_key));
}
const signature=list=>hash(list.map(r=>(r.entry_key||r.person_id+'@'+r.work_date)+':'+r.checksum).join('|'));

// ---------- V2: Tageszeilen des Kontoauszugs (KICC-F-115) ----------
const hm=v=>v!==null&&v!==undefined&&String(v).trim()!==''&&Number.isFinite(Number(v))?round2(Number(v)):null;
const mins=h=>Math.max(0,Math.round(Number(h||0)*60));
const HINWEIS_CODES=new Set(['wartet','nicht_da','abgelehnt','keine_antwort','ueberlagert','korrektur_offen','nicht_gebucht']);
function istKennz(P,x){
  if(P.isSpecial?.(x))return 'sonder';
  if(x.source==='self_confirm')return 'selbst_bestaetigt';
  if(x.source==='self_change')return 'selbst_geaendert';
  if(x.istRueckmeldungKorrektur)return 'korrigiert_rueckmeldung';
  if(x.correctedAt)return 'korrigiert';
  return 'ist';
}
function markerOf(r){
  const m=[];
  if(r.corrected)m.push('korrigiert');
  if(r.missingBooking)m.push('buchung_fehlt');
  if(r.reportPending)m.push('meldung_ausstehend');
  if((r.pending||[]).length&&!r.actual.length)m.push('meldung_offen');
  if(r.absent&&!r.actual.length)m.push('nicht_da');
  if(r.irWaiting&&!r.actual.length)m.push('rueckmeldung_offen');
  if(r.irNoAnswer&&!r.actual.length)m.push('keine_antwort');
  return m;
}
// Personen wie im Kontoauszug (ohne Testpersonen und Externe)
const tagePersonen=()=>(K.people||[]).filter(p=>p&&p.personId&&p.active&&!p.testScenario&&p.personType!=='external');
function tageRows(){
  const P=K.personAccountPrint;if(!P?.buildRows||!P?.counted)throw new Error('Kontoauszug-Kern nicht geladen.');
  const out=[];
  for(const person of tagePersonen()){
    for(const r of P.buildRows(person.personId,'0000-01-01','9999-12-31',{onlyActivity:true,presentation:false})){
      if(r.presentation||!/^\d{4}-\d{2}-\d{2}$/.test(String(r.date||'')))continue;
      const row={person_id:String(person.personId).slice(0,80),work_date:r.date,
        wunsch:r.wishes.map(x=>({von:hm(x.start),bis:hm(x.end),art:text(K.wishTypeLabel?.(x.wishType)||x.wishType||'Wunsch',40)})),
        soll:r.planned.map(x=>({von:hm(x.start),bis:hm(x.end),bereich:text(x.area,40)})),
        ist:r.actual.map(x=>({von:hm(x.start),bis:hm(x.end),kennz:istKennz(P,x),titel:P.isSpecial?.(x)?text(P.seTitle?.(x)||'Sondereinsatz',80):null,min:mins(P.counted(x))})),
        buchungen:(r.raw||[]).map(x=>({von:hm(x.start),bis:hm(x.end),quelle:text(P.sourceLabel?P.sourceLabel(x):x.source,40)})),
        // Hinweise nur als Code + Zeiten – keine Freitext-Gründe, keine Stimmung
        hinweise:[...(r.pending||[]).map(x=>({code:'gemeldet',von:hm(x.start),bis:hm(x.end),titel:text(P.seTitle?.(x)||null,80)})),
          ...(r.ir||[]).filter(st=>HINWEIS_CODES.has(st.code)).map(st=>({code:st.code==='wartet'&&st.row?.ergebnis==='nicht_da'?'wartet_nicht_da':st.code,soll:text(st.soll,20),ist:text(st.ist,20)}))],
        marker:markerOf(r),
        w_min:mins(r.w),s_min:mins(r.s),i_min:mins(r.i),b_min:mins(r.b),sp_min:mins(r.sp),p_min:mins(r.p),rp_min:mins(r.rp),self_min:mins(r.self)};
      row.checksum=hash(JSON.stringify(row));
      out.push(row);
    }
  }
  return out.sort((x,y)=>x.person_id.localeCompare(y.person_id)||x.work_date.localeCompare(y.work_date));
}

async function publishNow({force=false}={}){
  if(!K.supabaseConnection?.publishKonto)return {skipped:true,reason:'provider'};
  if(state.inFlight)return state.inFlight;
  state.inFlight=(async()=>{
    try{
      if(!['admin','planner','duty_manager'].includes(K.currentUser?.role))return {skipped:true,reason:'role'};
      const list=rows(),sig=signature(list),mitTagen=typeof K.supabaseConnection.publishKontoTage==='function';
      const tage=mitTagen?tageRows():[],tsig=mitTagen?signature(tage):null;
      const v1=force||sig!==state.lastSignature,v2=mitTagen&&(force||tsig!==state.lastTageSignature);
      if(!v1&&!v2)return {skipped:true,reason:'unchanged'}; // nichts geändert → keine Server-Anfrage
      if(!await K.daysPublishBridge?.planningMembership?.())return {skipped:true,reason:'role'};
      const eventId=K.eventConfig?.eventId||'KC-WM-2026';
      let res={ok:true,unveraendert:true};
      if(v1){
        res=await K.supabaseConnection.publishKonto({eventId,rows:list});
        if(res?.ok!==true)throw new Error('Veröffentlichung des Kontoauszugs wurde nicht bestätigt.');
        Object.assign(state,{lastSignature:sig,lastResult:res,lastError:null});
        K.recordAudit?.('konto.publish',{entity:'konto',after:{zeilen:list.length,geschrieben:res.geschrieben,entfernt:res.entfernt}});
      }
      // V2 (KICC-F-115): eigener Status – ein Fehler hier stoppt V1 nicht (z. B. Migration noch nicht eingespielt), bleibt aber sichtbar.
      if(v2){
        try{
          const t=await K.supabaseConnection.publishKontoTage({eventId,rows:tage});
          if(t?.ok!==true)throw new Error('Veröffentlichung der Kontoauszug-Tage wurde nicht bestätigt.');
          Object.assign(state,{lastTageSignature:tsig,lastTageResult:t,lastTageError:null});
          K.recordAudit?.('konto.tage.publish',{entity:'konto',after:{tage:tage.length,geschrieben:t.geschrieben,entfernt:t.entfernt}});
          res={...res,tage:t};
        }catch(e){state.lastTageError=e.message||String(e);res={...res,tage:{ok:false,error:state.lastTageError}};}
      }
      state.lastRunAt=new Date().toISOString();
      return res;
    }catch(e){state.lastError=e.message||String(e);throw e;}
  })().finally(()=>{state.inFlight=null;}); // erst nach dem Setzen freigeben (auch wenn der Lauf ohne await endet)
  return state.inFlight;
}
// Auto-Sync-Takt (src/core/auto-sync.js): höchstens alle 5 Minuten.
async function poll({force=false}={}){
  if(!force&&state.lastRunAt&&Date.now()-Date.parse(state.lastRunAt)<POLL_MS)return {skipped:true,reason:'interval'};
  return publishNow({force});
}
K.kontoPublish={VERSION,state,rows,tageRows,publishNow,poll,_test:{hash,artOf,signature,markerOf,istKennz}};
})();
