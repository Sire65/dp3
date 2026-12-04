// Build 335 · „Tauschbörse der Club App“ – Planer-Dialog (Register Soll → Menü). KC-DP-CLUB-TAUSCH.
// Zeigt offene und übernommene Angebote aus der Club App und den Stand bestätigter Übergaben im Sollplan. Bestätigen/Ablehnen hier oder in der Club App
// (Tauschbörse → „Für den Planer“); DP2 übernimmt bestätigte Übergaben selbst. Regeln: src/core/club-dienst-tausch.js.
// Gestaltung wie die Ist-Rückmeldungen (se-/hr-Klassen).
(function(){
  'use strict';
  const K=window.KCDP=window.KCDP||{};
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fmtDate=iso=>{try{return new Intl.DateTimeFormat('de-DE',{weekday:'short',day:'2-digit',month:'2-digit',year:'numeric'}).format(new Date(iso+'T12:00:00'))}catch(_){return iso}};
  const core=()=>K.clubDienstTausch;
  const name=id=>K.person?.(id)?.name||id||'–';
  let view='aktiv',busy=false;

  function close(){document.getElementById('ctBackdrop')?.remove();}
  function status(t,bad=false){const el=document.getElementById('ctStatusLine');if(el){el.textContent=t;el.classList.toggle('bad',!!bad);}}
  const canPull=()=>!!K.supabaseConnection?.dienstTausch;

  function rowHtml(r){
    const st=core().stateOf(r);
    return `<li class="hr-person" data-ct="${esc(r.id)}"><div><b>${esc(fmtDate(r.date))} · ${esc(st.zeit)} Uhr${r.teil?' · ✂️ Teil':''}${r.bereich?' · '+esc(r.bereich):''}</b>`+
      `<small>${esc(name(r.vonPerson))}${r.anPerson?' → '+esc(name(r.anPerson)):''}</small>`+
      `${r.nachricht?`<small>„${esc(r.nachricht)}“</small>`:''}${r.grund?`<small>Grund: ${esc(r.grund)}</small>`:''}`+
      `${(r.hinweise||[]).map(h=>`<small class="hr-warn hr-warn">⚠ ${esc(h)}</small>`).join('')}</div>`+
      `<span class="se-badge">${esc(st.icon+' '+st.text)}</span>`+
      (core().canDecide?.(r)?`<span class="se-row-actions">${r.status==='uebernommen'?`<button type="button" class="ux-btn" data-ct-ok="${esc(r.id)}">✅ Bestätigen</button>`:''}<button type="button" class="ux-btn secondary" data-ct-nein="${esc(r.id)}">✖ Ablehnen</button></span>`:'')+`</li>`;
  }
  function render(){
    const body=document.getElementById('ctBody');if(!body||!core())return;
    const n=core().counts(),list=core().list({filter:view});
    const tab=(id,label)=>`<button type="button" role="tab" class="ux-btn ${view===id?'':'secondary'}" data-ct-view="${id}" aria-selected="${view===id}">${label}</button>`;
    body.innerHTML=`<div class="hr-tabs" role="tablist">${tab('aktiv','Offen')}${tab('wartet',`Wartet auf Bestätigung (${n.wartet})`)}${tab('gesucht',`Sucht Ersatz (${n.gesucht})`)}${tab('bestaetigt',`Bestätigt (${n.bestaetigt})`)}${tab('alle',`Alle (${n.alle})`)}</div>`+
      (n.konflikt?`<p class="hr-closed">⚠ ${n.konflikt} bestätigte Übergabe(n) konnten nicht übernommen werden – siehe „Bestätigt“.</p>`:'')+
      (list.length?`<ul class="se-list"><li class="se-item hr-group"><ul class="hr-people">${list.map(rowHtml).join('')}</ul></li></ul>`:`<p class="se-empty">${view==='wartet'?'Kein Angebot wartet auf Bestätigung.':view==='gesucht'?'Niemand sucht gerade Ersatz.':'Keine Angebote.'}</p>`);
    body.querySelectorAll('[data-ct-view]').forEach(b=>b.onclick=()=>{view=b.dataset.ctView;render();});
    body.querySelectorAll('[data-ct-ok]').forEach(b=>b.onclick=()=>decide(b.dataset.ctOk,'bestaetigen'));
    body.querySelectorAll('[data-ct-nein]').forEach(b=>b.onclick=()=>decide(b.dataset.ctNein,'ablehnen'));
  }
  async function pull(){
    if(busy)return;busy=true;status('Tauschbörse wird abgeholt …');
    try{const r=await core().pull();const a=r.applied||{};status(`${r.received} Angebote abgeholt${a.umgeschrieben?` · ${a.umgeschrieben} Übergabe(n) in den Sollplan übernommen`:''}${a.skipped?' · Übernahme in den Sollplan nur mit Planerrecht':''}.`);}
    catch(e){status(e.message||String(e),true);}
    finally{busy=false;render();K.render?.();}
  }
  // Build 335 · KC-DP-CLUB-TAUSCH-ENTSCHEIDEN: Bestätigen/Ablehnen direkt hier (Club App bekommt es sofort, Mitteilungen schickt der Club-Server)
  async function decide(id,aktion){
    if(busy)return;const r=core().byId(id);if(!r)return;
    const wer=`${name(r.vonPerson)}${r.anPerson?' → '+name(r.anPerson):''}`;
    let grund='';
    if(aktion==='bestaetigen'){if(typeof confirm==='function'&&!confirm(`Tausch bestätigen?\n${wer}\n${fmtDate(r.date)} · ${core().stateOf(r).zeit} Uhr\n\n${r.teil?'Nur dieses Stück geht über – der Dienst wird im Sollplan geteilt.':'Der Dienst wird im Sollplan umgeschrieben'}, alle bekommen einen Hinweis.`))return;}
    else{const g=typeof prompt==='function'?prompt(`Tausch ablehnen?\n${wer}\n\nGrund (optional, sehen die beiden):`,''):'';if(g===null)return;grund=g;}
    busy=true;status(aktion==='bestaetigen'?'Wird bestätigt …':'Wird abgelehnt …');
    try{const res=await core().decide(id,aktion,{grund});status(res.status==='bestaetigt'?`✅ Bestätigt${res.applied==='umgeschrieben'?' – im Sollplan umgeschrieben':''}. Die Club App meldet es allen.`:'✖ Abgelehnt. Die beiden bekommen eine Mitteilung.');}
    catch(e){status(e.message||String(e),true);}
    finally{busy=false;render();K.render?.();}
  }
  function open({fetch=true}={}){
    if(!core())return;close();
    const back=document.createElement('div');back.id='ctBackdrop';back.className='se-backdrop';
    back.innerHTML=`<section class="se-panel" role="dialog" aria-modal="true" aria-labelledby="ctTitle"><header class="se-head"><h2 id="ctTitle">🔁 Tauschbörse der Club App</h2><button type="button" class="se-close" id="ctClose" aria-label="Schließen">×</button></header>`+
      `<p class="se-intro">Mitglieder bieten Dienste an, ein anderes Mitglied übernimmt. <b>Bestätigen oder ablehnen geht hier</b> (bei „Wartet auf Bestätigung“) <b>oder in der Club App</b> (Tauschbörse → „Für den Planer“). Bestätigte Übergaben schreibt DP2 selbst in den Sollplan; der nächste Abgleich veröffentlicht sie, die Club App meldet es allen.</p>`+
      `<div class="se-row-actions"><button type="button" class="ux-btn" id="ctPull" ${canPull()?'':'disabled'}>↻ Abholen</button><span id="ctStatusLine" role="status"></span></div><div id="ctBody"></div></section>`;
    document.body.appendChild(back);
    back.addEventListener('click',e=>{if(e.target===back)close();});back.addEventListener('keydown',e=>{if(e.key==='Escape')close();});
    document.getElementById('ctClose').onclick=close;document.getElementById('ctPull').onclick=pull;
    render();document.getElementById('ctClose').focus();
    if(fetch&&canPull())pull();
  }
  K.clubDienstTauschUi={version:'0.2.0',open,close,decide};
})();
