// Prepara una nuova versione dell'app.
//   node strumenti/prepara.js
// Adatta pagina-claude/index.html (librerie e font locali, installazione) in index.html e riscrive sw.js con l'elenco dei file e le loro impronte.
'use strict';
const fs=require('fs'),path=require('path'),{createHash}=require('crypto'),Q=path.join(__dirname,'..');
const GIOCO=['terreno.js','solchi.js','fisica.js','verricello.js','danni.js','cantiere.js','mondo.js','stile.js','vitara.js','pickup.js','camion.js','draga.js','garage.js','pista.js','toyota.js','patrol.js','transit.js','jimny.js','niva.js','cinquecento.js','impreza.js','unimog.js','trattore.js','panda.js','carrello.js','carriera.js','ufficio.js','gioco.js','zona.json','suoli.jpg','rilievi.jpg'];
{
  let h=fs.readFileSync(path.join(Q,'pagina-claude','index.html'),'utf8'); const cambia=(a,b)=>{ if(!a.test(h)) throw Error('pagina-claude/index.html è cambiato: non trovo '+a); h=h.replace(a,b); };
  cambia(/<meta name="claude:search" content="([^"]*)">/,'<meta name="description" content="Gioco di fuoristrada 3D con fisica realistica sulle montagne vere del Colle di Tenda. Si installa sul telefono e funziona anche senza internet.">\n<link rel="manifest" href="manifest.webmanifest">\n<link rel="icon" href="icone/icona-192.png">\n<link rel="apple-touch-icon" href="icone/icona-180.png">\n<meta name="theme-color" content="#17171a">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-title" content="Fuoristrada">');
  cambia(/https:\/\/fonts\.googleapis\.com\/[^"]*/,'font/font.css');
  cambia(/https:\/\/cdn\.jsdelivr\.net\/npm\/three@[^"]*/,'three.min.js');
  cambia(/<script src="gioco\.js"><\/script>/,'<script src="gioco.js"></script>\n<script src="app.js"></script>');
  fs.writeFileSync(path.join(Q,'index.html'),h);
}
const lista=['index.html','app.js','three.min.js','manifest.webmanifest',...GIOCO,...['font','icone'].flatMap(d=>fs.readdirSync(path.join(Q,d)).sort().map(f=>d+'/'+f))];
const FILE=Object.fromEntries(lista.map(f=>[f,createHash('sha256').update(fs.readFileSync(path.join(Q,f))).digest('hex').slice(0,16)]));
const V=createHash('sha256').update(JSON.stringify(FILE)).digest('hex').slice(0,10);
fs.writeFileSync(path.join(Q,'sw.js'),fs.readFileSync(path.join(__dirname,'sw-modello.js'),'utf8').replace('@@VERSIONE@@',V).replace('@@FILE@@',JSON.stringify(FILE,null,1)));
console.log('versione',V,lista.length,'file');
