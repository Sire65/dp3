// KC-DP-UPDATE-DOWNLOAD-RETRY (Build 333)
// Prüft: kurze Verbindungsabbrüche werden je Datei wiederholt, ein abgebrochenes Update setzt mit bereits
// geprüften Dateien fort, und ein dauerhafter Abbruch liefert eine verständliche Meldung mit Datei und Position.
import assert from 'node:assert/strict';import http from 'node:http';import {readFile} from 'node:fs/promises';import {createHash} from 'node:crypto';import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const sw=await readFile('service-worker.js','utf8'),updater=(await readFile('src/core/update-manager.js','utf8')).replace('const DOWNLOAD_RETRY_DELAYS_MS=[1000,3000,6000];','const DOWNLOAD_RETRY_DELAYS_MS=[20,20,20];');
const html='<script>window.KC_DP_WORK_MODE=true;window.KC_DP_BUILD=332;</script><script src="marker.js"></script>';
const disk={'index.html':html,'marker.js':'window.updateMarker="old";','service-worker.js':sw};
const remote={'index.html':html.replace('BUILD=332','BUILD=999'),'marker.js':'window.updateMarker="new";'};
for(let i=0;i<40;i++)remote['fixture-'+i+'.js']='/* update file '+i+' */';
const paths=['index.html','marker.js',...Array.from({length:40},(_,i)=>'fixture-'+i+'.js')];
const manifest={version:'0.20.0',build:999,cacheName:'kc-dp-release-retry-fixture-b999',files:paths.map(path=>({path,bytes:Buffer.byteLength(remote[path]),sha256:createHash('sha256').update(remote[path]).digest('hex')}))};
const requests=new Map(),drops=new Map();let permanentDrop=null;
const server=http.createServer((req,res)=>{const url=new URL(req.url,'http://localhost'),path=url.pathname.slice(1)||'index.html';res.setHeader('Content-Type',path.endsWith('.js')?'text/javascript':'text/html');
  if(path==='update-manifest.json')return res.end(JSON.stringify(manifest));
  if(url.searchParams.has('kc_update')&&remote[path]){requests.set(path,(requests.get(path)||0)+1);
    if(permanentDrop===path||(drops.get(path)||0)>0){drops.set(path,(drops.get(path)||0)-1);return req.socket.destroy();}
    return res.end(remote[path]);}
  res.end(disk[path]||'');});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://dp2-retry.localhost:'+server.address().port;
const browser=await chromium.launch({headless:true,args:['--host-resolver-rules=MAP dp2-retry.localhost 127.0.0.1','--unsafely-treat-insecure-origin-as-secure='+origin,'--no-proxy-server']});
try{const page=await browser.newPage();await page.goto(origin+'/index.html');await page.evaluate(async entries=>{const cacheName='kc-dp-release-fixture-existing',cache=await caches.open(cacheName);for(const [path,body] of entries)await cache.put(new URL(path,location.href),new Response(body,{headers:{'Content-Type':path.endsWith('.js')?'text/javascript':'text/html'}}));const meta=await caches.open('kc-dp-release-meta-v1');await meta.put(new URL('__kc_dp_release_meta__',location.href),new Response(JSON.stringify({activeCache:cacheName,activeVersion:'0.20.0',pendingBoot:false})));},Object.entries(disk).filter(([path])=>path!=='service-worker.js'));await page.evaluate(async()=>{await navigator.serviceWorker.register('service-worker.js?engine=stable-v3-b302',{updateViaCache:'none'});await navigator.serviceWorker.ready;});await page.reload();await page.waitForFunction(()=>navigator.serviceWorker.controller);await page.addScriptTag({content:updater});
  const retryEvents=[];await page.exposeFunction('noteRetry',d=>retryEvents.push(d));await page.evaluate(()=>window.addEventListener('KC_DP_UPDATE_PROGRESS',e=>{if(e.detail.phase==='retry')window.noteRetry(e.detail);}));
  // 1) Dauerhafter Abbruch bei Datei 31: klare Meldung, Bericht enthält Datei und Position.
  permanentDrop='fixture-28.js';
  const failed=await page.evaluate(m=>KCDP.updateManager.install(m),manifest);
  assert.equal(failed.ok,false,'dauerhaft fehlende Verbindung darf nicht als Erfolg gelten');
  assert.match(failed.report.message,/Verbindung unterbrochen beim Laden von fixture-28\.js \(Datei 31 von 42\), auch nach 4 Versuchen/);
  assert.notEqual(failed.report.message,'Failed to fetch','keine nackte Browsermeldung mehr');
  assert.equal(failed.report.download.file,'fixture-28.js');assert.equal(failed.report.download.index,31);assert.equal(failed.report.download.attempts,4);
  assert(requests.get('fixture-28.js')>=4,'eine Datei wird mindestens viermal angefragt (Chrome kann intern zusätzlich wiederholen)');
  assert.equal(retryEvents.filter(e=>e.file==='fixture-28.js').length,3,'Oberfläche erfährt von jedem neuen Versuch');
  assert.equal(await page.evaluate(()=>window.updateMarker),'old','alte Version läuft nach Abbruch weiter');
  // 2) Neuer Versuch: geprüfte Dateien werden nicht erneut geladen; kurze Abbrüche werden wiederholt.
  permanentDrop=null;const before=new Map(requests);drops.set('fixture-28.js',1);drops.set('fixture-35.js',4);
  const good=await page.evaluate(m=>KCDP.updateManager.install(m),manifest);
  if(!good.ok)console.log(JSON.stringify(good.report,null,1));
  assert.equal(good.ok,true,'kurze Abbrüche dürfen das Update nicht verhindern');
  for(const p of paths.slice(0,30))assert.equal(requests.get(p),before.get(p),`${p} war bereits geprüft und wird fortgesetzt statt neu geladen`);
  assert(requests.get('fixture-28.js')>before.get('fixture-28.js'),'abgebrochene Datei wird erneut geladen');
  assert(requests.get('fixture-35.js')>=3,'mehrere Abbrüche, dann Erfolg');
  await page.reload();assert.equal(await page.evaluate(()=>window.updateMarker),'new','verifiziertes Update ist aktiv');
  console.log('Update download retry PASS: 4 Versuche je Datei, klare Meldung mit Datei 31 von 42, Fortsetzen ohne erneutes Laden von 30 geprüften Dateien, kurze Abbrüche überstanden, neue Version aktiv.');
}finally{await browser.close();await new Promise(r=>server.close(r));}
