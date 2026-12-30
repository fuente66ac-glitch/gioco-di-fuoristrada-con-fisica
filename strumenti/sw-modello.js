// Tiene il gioco sul telefono e lo aggiorna. File creato da strumenti/prepara.js: non modificarlo a mano.
'use strict';
const VERSIONE='@@VERSIONE@@', FILE=@@FILE@@, NOME='fuoristrada-'+VERSIONE, QUI=new URL('./',self.location).href;
const impronta=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,16);
// Prende un file dalla versione già sul telefono se è uguale, altrimenti lo scarica. Controlla sempre che sia quello giusto.
async function prendi(f,h,vecchie){
  for(const c of vecchie){ const r=await c.match(QUI+f); if(r&&r.headers.get('x-impronta')===h) return r; }
  for(const [u,cache] of [[QUI+f,'default'],[QUI+f+'?v='+h,'reload']]){ const r=await fetch(u,{cache}); if(!r.ok) continue; const b=await r.arrayBuffer(); if(await impronta(b)===h) return new Response(b,{headers:{'content-type':r.headers.get('content-type')||'application/octet-stream','x-impronta':h}}); }
  throw Error('File non scaricato: '+f);
}
self.addEventListener('install',e=>e.waitUntil((async()=>{ const vecchie=await Promise.all((await caches.keys()).filter(k=>k.startsWith('fuoristrada-')).map(k=>caches.open(k))), c=await caches.open(NOME); for(const [f,h] of Object.entries(FILE)) await c.put(QUI+f,await prendi(f,h,vecchie)); })()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{ for(const k of await caches.keys()) if(k.startsWith('fuoristrada-')&&k!==NOME) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('message',e=>{ if(e.data==='attiva') self.skipWaiting(); });
self.addEventListener('fetch',e=>{ const u=new URL(e.request.url); if(e.request.method!=='GET'||!u.href.startsWith(QUI)) return; const f=e.request.mode==='navigate'?'index.html':u.href.slice(QUI.length).split(/[?#]/)[0]||'index.html'; if(!(f in FILE)) return; e.respondWith((async()=>await (await caches.open(NOME)).match(QUI+f)||fetch(e.request))()); });
