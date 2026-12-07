(function(){
'use strict';
const K=window.KCDP=window.KCDP||{};
const state={inFlight:false,lastRunAt:null,lastResult:null,lastError:null};
// Build 308: Abschluss des Istplans je Tag mitschicken, damit die Club App nach Abschluss nicht mehr nach Ist-Zeiten fragt.
// closePlan ist planweit; als abgeschlossen gelten alle Tage bis einschließlich zum Abschlussdatum (Europe/Berlin).
function berlinDate(iso){const d=new Date(iso);if(Number.isNaN(d.getTime()))return null;const p=new Intl.DateTimeFormat('en-CA',{timeZone:K.eventConfig?.timezone||'Europe/Berlin',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(d),v=t=>p.find(x=>x.type===t)?.value;return `${v('year')}-${v('month')}-${v('day')}`;}
function istStatusFor(date){const w=K.actualWorkflow||{};if(w.status!=='closed'||!w.closedAt)return {istStatus:'open',istClosedAt:null};const until=berlinDate(w.closedAt);return until&&date<=until?{istStatus:'closed',istClosedAt:w.closedAt}:{istStatus:'open',istClosedAt:null};}
// Separate publication: readiness never becomes a duty and carries no contact details.
function standbyForPublication(date){return {schema:'KC_DP_STANDBY_V1',rows:(K.standby||[]).filter(s=>s.date===date&&!['cancelled','deleted','absent','failed','rejected'].includes(s.status)).filter(s=>K.personPlanningAllowed?K.personPlanningAllowed(s.personId):true).filter(s=>K.person?.(s.personId)?.active!==false).map(s=>{if(!s.personId||!Number.isFinite(s.start)||!Number.isFinite(s.end)||s.start<0||s.end>27||s.end<=s.start)throw Error('Ungültige Bereitschaft: '+date);return {id:String(s.id),personId:String(s.personId),start:s.start,end:s.end};}).sort((a,b)=>a.personId.localeCompare(b.personId)||a.start-b.start||a.end-b.end)};}
function buildRows(){
 // The configuration applies overrides to the same day objects Twinkey reads.
 K.configuration.applyDaySettings();
 return K.days.map(day=>{
  const context=K.operationalContext?.forDay?.(day)||day;
  const start=Number(day.start),end=Number(day.end);
  if(!Number.isFinite(start)||!Number.isFinite(end)||start<0||end>24||end<=start)throw Error('Ungültiger Tagesrahmen: '+day.date);
  const points=new Set([start,end]);
  for(let h=Math.ceil(start);h<end;h++)points.add(h);
  for(const row of K.configuration.ensureDemand(day.date))for(const t of [row.start,row.end])if(Number(t)>start&&Number(t)<end)points.add(Number(t));
  const edges=[...points].sort((a,b)=>a-b),demand=[];
  for(let i=0;i<edges.length-1;i++){
   const req=K.baseRequirementFor(day,edges[i]),row={start:edges[i],end:edges[i+1],total:Number(req.total||0),front:req.front==null?null:Number(req.front),back:req.back==null?null:Number(req.back)},last=demand.at(-1);
   if(last&&last.end===row.start&&['total','front','back'].every(k=>last[k]===row[k]))last.end=row.end;else demand.push(row);
  }
  return {date:day.date,type:day.type,start,end,open:day.type==='market'?(day.open??null):null,close:day.type==='market'?(day.close??null):null,preOpenMinutes:Number(day.preOpenMinutes||0),demand,program:(context.program||[]).map(p=>({title:p.title,start:p.start,end:p.end,impact:p.impact})),label:day.label||({prep:'Aufbau',market:'Markttag',after:'Nachbereitung'}[day.type]||'Tag'),...istStatusFor(day.date),standby:standbyForPublication(day.date)};
 });
}
async function planningMembership(){
 if(!['admin','planner','duty_manager'].includes(K.currentUser?.role))return null;
 const membership=await K.supabaseConnection.currentMembership();
 return membership?.active!==false&&['admin','planner','duty_manager'].includes(membership?.role)?membership:null;
}
async function publishNow(){
 if(state.inFlight)return {skipped:true,reason:'already_running'};
 state.inFlight=true;
 try{
  if(!await planningMembership())return {skipped:true,reason:'role'};
  const result=await K.supabaseConnection.publishDays({eventId:K.eventConfig?.eventId||'KC-WM-2026',days:buildRows()});
  if(result?.ok!==true)throw Error('Veröffentlichung der Tage wurde nicht bestätigt.');
  state.lastRunAt=new Date().toISOString();state.lastResult=result;state.lastError=null;return result;
 }catch(e){state.lastError=e.message;throw e;}finally{state.inFlight=false;}
}
K.daysPublishBridge={state,buildRows,publishNow,planningMembership,istStatusFor,standbyForPublication};
})();
