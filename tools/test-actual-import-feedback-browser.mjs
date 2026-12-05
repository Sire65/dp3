import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const source=await readFile('src/ui/app.js','utf8'),start=source.indexOf('function openActualImportPreview('),handler=source.slice(start,source.indexOf('\nfunction ',start+10));
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
 const page=await browser.newPage({viewport:{width:430,height:800}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.setContent('<div id="modal"></div><div id="layerTabs"></div>');
 await page.evaluate(()=>{window.$=id=>document.getElementById(id);window.openModal=html=>{$('modal').innerHTML=html;};window.closeModal=()=>{};window.esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));window.fmtTime=h=>String(Math.floor(h)).padStart(2,'0')+':'+String(Math.round(h%1*60)).padStart(2,'0');window.day=()=>({date:'2030-12-01'});window.render=()=>{};window.persist=async()=>{};window.msg=()=>{};window.saved=0;window.K={state:{},people:[{personId:'A',name:'Test A',active:true},{personId:'B',name:'Test B',active:true}],person:id=>K.people.find(p=>p.personId===id),actual:{validateActual:r=>r.personId==='B'?[{level:'warn',text:'Überlappt eine weitere Istzeit dieser Person.'}]:[],matchCandidate:()=>({planned:null}),importRows:rows=>{window.imported=rows;return{batch:{accepted:rows.length,rejected:0}};}},persistAll:async()=>{saved++;return{confirmed:true};},cloudPrimary:{enabled:()=>true},timeclockSupabase:{acknowledge:async()=>{}}};});
 await page.addScriptTag({content:handler});
 await page.evaluate(()=>openActualImportPreview({mode:'timeclock',rows:[{_i:0,personId:'A',date:'2030-12-01',start:11,end:15,valid:true},{_i:1,personId:'B',date:'2030-12-01',start:10,end:14,valid:true}]},'Test'));
 assert.equal(await page.locator('#actualImportApply').isDisabled(),true);
 assert.match(await page.locator('#actualImportCheck').innerText(),/Test B.*2030-12-01/);
 assert.match(await page.locator('#actualImportCheck').innerText(),/Überschneidet sich/);
 assert.equal(await page.evaluate(()=>saved),0);
 await page.locator('[data-actual-import-jump]').click();assert.equal(await page.locator('#actualImportApply').isDisabled(),true);
 await page.locator('#actualImportOnlyValid').click();assert.equal(await page.locator('.aiAccept').nth(1).isChecked(),false);assert.equal(await page.locator('#actualImportApply').isEnabled(),true);
 await page.locator('#actualImportApply').click();assert.deepEqual(await page.evaluate(()=>imported.map(r=>[r.personId,r.start,r.end])),[['A',11,15]]);assert.equal(await page.evaluate(()=>saved),1);assert.deepEqual(errors,[]);
 console.log('PASS actual import feedback: visible blocked person/reason, disabled import, explicit safe selection, unchanged selected hours and central save.');
}finally{await browser.close();}
