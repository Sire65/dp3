(function(){
 const K=window.KCDP=window.KCDP||{};
 const state={running:false,inFlight:false,lastRunAt:null,nextRunAt:null,lastResult:null,lastError:null,online:typeof navigator==='undefined'?true:navigator.onLine!==false};
 let timer=null;
 function cfg(){return K.integrationConfig?.supabase||{};}
 function clear(){if(timer){clearTimeout(timer);timer=null;}state.running=false;state.nextRunAt=null;}
 function schedule(){clear();const c=cfg();if(!c.onlineSyncEnabled||!c.autoSync)return state;const min=Math.max(typeof document!=='undefined'&&document.hidden?5:1,Number(c.syncIntervalMinutes||1));state.running=true;state.nextRunAt=new Date(Date.now()+min*60000).toISOString();timer=setTimeout(()=>runNow({silent:true}).finally(schedule),min*60000);return state;}
 async function runNow({silent=false}={}){
   if(K.planningDataReady===false)return {skipped:true,reason:'planning_data_loading'};
   if(state.inFlight)return {skipped:true,reason:'already_running'};
   const c=cfg();if(!c.onlineSyncEnabled)return {skipped:true,reason:'disabled'};
   if(!state.online){state.lastError='offline';return {skipped:true,reason:'offline'};}
   if(!K.sync?.hasProvider?.())return {skipped:true,reason:'provider_missing'};
   if(K.memberAccess?.configured?.()&&K.memberAccess?.state?.status!=='authenticated'&&K.supabaseConnection?.state?.authStatus!=='authenticated')return {skipped:true,reason:'auth'};
   state.inFlight=true;
   try{await K.supabaseConnection?.ensureSession?.();const result=await K.sync.syncBoth();if(K.cloudPrimary?.active?.()&&!result?.confirmed)return result;state.lastRunAt=new Date().toISOString();state.lastResult=result;state.lastError=null;
     // Sollplan an den Manager veroeffentlichen - NACH dem eigentlichen Sync, bewusst nicht
     // eingebunden in dessen Erfolg/Fehler: ein Problem hierbei darf den normalen Sync nicht
     // ruecktroegen oder als fehlgeschlagen markieren (siehe plan-manager-bridge.js).
     try{await K.planManagerBridge?.publishNow?.();}catch(e){/* naechster Takt versucht es erneut */}
     try{await K.daysPublishBridge?.publishNow?.();}catch(e){/* eigener Status, nächster Takt */}
     try{await K.clubWishInbox?.runNow?.();}catch(e){/* eigener Status, nächster Takt */}
     // Build 307: Ist-Rückmeldungen der Mitglieder (höchstens alle 5 Min., nur Planerrollen) – eigener Status, nächster Takt.
     try{await K.istRueckmeldung?.poll?.();}catch(e){/* nächster Takt */}
     // Build 335 (KC-DP-CLUB-TAUSCH): Tauschbörse der Club App – bestätigte Übergaben in den Sollplan (höchstens alle 5 Min., nur Planerrollen).
     try{await K.clubDienstTausch?.poll?.();}catch(e){/* nächster Takt */}
     // Build 325 (KICC-F-112): Zeit aus Erstattungen automatisch buchen/ausbuchen (höchstens alle 5 Min., nur Planerrollen).
     try{await K.hourReportsCore?.autoPoll?.();}catch(e){/* nächster Takt */}
     // Build 326 (KICC-F-113): Kontoauszug-Zeilen für „Mein Stundenkonto“ der Club App (nur bei Änderung, höchstens alle 5 Min.).
     try{await K.kontoPublish?.poll?.();}catch(e){/* nächster Takt */}
     return result;}
   catch(e){state.lastError=e.message;if(c.offlineAllowed!==false)return {failed:true,offlineFallback:true,error:e.message};throw e;}
   finally{state.inFlight=false;}
 }
 function start(){return schedule();}
 function stop(){clear();}
 if(typeof addEventListener==='function'){
   addEventListener('online',()=>{state.online=true;if(cfg().autoSync)runNow({silent:true}).finally(schedule)});
   addEventListener('offline',()=>{state.online=false;});
   if(typeof document!=='undefined')document.addEventListener('visibilitychange',()=>{
     if(!state.running)return;
     if(document.hidden){schedule();return;}
     const elapsed=state.lastRunAt?Date.now()-Date.parse(state.lastRunAt):Infinity;
     if(elapsed>60000)runNow({silent:true}).finally(schedule);
     else schedule();
   });
 }
 K.autoSync={version:'0.17.5',state,start,stop,runNow,schedule};
})();
