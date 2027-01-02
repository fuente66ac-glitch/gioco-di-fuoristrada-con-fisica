// Tiene il gioco sul telefono e lo aggiorna. File creato da strumenti/prepara.js: non modificarlo a mano.
'use strict';
const VERSIONE='736c041c49', FILE={
 "index.html": "70f0b8b504ed8fcc",
 "app.js": "410b9d2422af75fd",
 "three.min.js": "170c6789f43217c9",
 "manifest.webmanifest": "23f70f2dc999d404",
 "terreno.js": "32bc74f92a762b00",
 "solchi.js": "2572e22a3d173395",
 "fisica.js": "84b36c6705ffabb6",
 "verricello.js": "ef1403b1dbc4861f",
 "danni.js": "c6ac20346f4ea83e",
 "cantiere.js": "bf8a4ce9a8aad339",
 "mondo.js": "9e8bd646573c1d4d",
 "stile.js": "4d224be45de90a29",
 "vitara.js": "2c459ce7269c7fc6",
 "pickup.js": "131a6368ac7c0dbd",
 "camion.js": "830bbbe7a4166d46",
 "draga.js": "1faa60d476b52722",
 "garage.js": "14d14817c5e86c55",
 "pista.js": "1ca1394c3f9e3c88",
 "toyota.js": "66fb3e38ee20b01b",
 "patrol.js": "fbf4c41d61093edc",
 "transit.js": "9601dcfed058b8f1",
 "jimny.js": "9627a256350ec7ed",
 "niva.js": "21f6f0c9be3cd810",
 "cinquecento.js": "e72a15489536c22d",
 "impreza.js": "ae97562827384d58",
 "unimog.js": "ee1627215773ca81",
 "trattore.js": "1e51caab9a6e2159",
 "panda.js": "673011608d930d40",
 "carrello.js": "b7bd1e9bf69f83e1",
 "carriera.js": "e4aa38be9173465f",
 "ufficio.js": "047a4a43ad54a312",
 "gioco.js": "306bdc3786eafc14",
 "zona.json": "96d077426ca8c48c",
 "suoli.jpg": "b570f8c5b8c21aba",
 "rilievi.jpg": "edeec4cf80a3e672",
 "font/barlow-condensed-latin-600-normal.woff2": "1db1bfc7c7e6edde",
 "font/barlow-condensed-latin-700-normal.woff2": "7b0a1a64379e0903",
 "font/barlow-condensed-latin-800-normal.woff2": "e8ee3a61435ee260",
 "font/barlow-latin-400-normal.woff2": "ecda3dececea6918",
 "font/barlow-latin-500-normal.woff2": "2bb52fb4fc06f72b",
 "font/barlow-latin-600-normal.woff2": "87bea23eaaaeb69e",
 "font/font.css": "70133f15be1d1b55",
 "icone/icona-180.png": "d5fc2f9281849e56",
 "icone/icona-192.png": "4f9062ac1b603b30",
 "icone/icona-512.png": "808454f83666808c",
 "icone/icona-piena-512.png": "88a1847c414f0103"
}, NOME='fuoristrada-'+VERSIONE, QUI=new URL('./',self.location).href;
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
