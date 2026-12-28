import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
for(const activeCache of [null,'kc-dp-release-existing']){
const listeners={},pending=[];let claimed=0,skipped=0,cacheReads=0;
const self={location:new URL('https://dp2.example/dp3/service-worker.js'),registration:{scope:'https://dp2.example/dp3/'},clients:{claim:async()=>{claimed++}},skipWaiting:async()=>{skipped++},addEventListener:(name,fn)=>listeners[name]=fn};
vm.runInNewContext(await readFile(new URL('../service-worker.js',import.meta.url),'utf8'),{self,URL,Set,TextEncoder,fetch:()=>{throw Error('Lifecycle must not fetch')},caches:{open:async()=>{cacheReads++;return {match:async()=>activeCache?{json:async()=>({activeCache})}:undefined};}}});
listeners.install({waitUntil:p=>pending.push(p)});await Promise.all(pending);
listeners.activate({waitUntil:p=>pending.push(p)});await Promise.all(pending);
assert.equal(skipped,1);assert.equal(claimed,1);
assert.equal(cacheReads,0,'cold start and update must not wait for cache initialization or downloads');
}
console.log('PASS worker lifecycle: cold start and upgrade activate without network or cache maintenance; existing data untouched.');
