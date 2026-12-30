// Parte dell'app: installazione, uso senza internet, aggiornamenti.
'use strict';
{
const inApp=matchMedia('(display-mode: fullscreen),(display-mode: standalone)').matches||navigator.standalone===true, iPhone=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
const dove=document.getElementById('via'), pulsante=(id,testo,f)=>{ let b=document.getElementById(id); if(!b){ b=document.createElement('button'); b.id=id; dove.after(b); } b.textContent=testo; b.onclick=f; b.hidden=false; return b; };
// Android e computer: il browser permette di installare con un tocco
let invito=null; addEventListener('beforeinstallprompt',e=>{ e.preventDefault(); invito=e; const b=pulsante('m-installa','Installa l’app',async()=>{ if(!invito)return; const i=invito; invito=null; b.hidden=true; i.prompt(); await i.userChoice; }); });
addEventListener('appinstalled',()=>{ const b=document.getElementById('m-installa'); if(b) b.hidden=true; });
if(iPhone&&!inApp){ const p=document.createElement('p'); p.className='nota'; p.id='m-iphone'; p.textContent='Per installarla: apri questa pagina in Safari, tocca Condividi e poi «Aggiungi alla schermata Home».'; dove.after(p); }
if('serviceWorker' in navigator){
  // la prima volta non c'è niente da aggiornare; dopo, una versione nuova aspetta che tu la avvii
  const pronta=w=>pulsante('m-aggiorna','Aggiorna il gioco',()=>{ self.gioco?.salva?.(true); w.postMessage('attiva'); });
  let aveva=!!navigator.serviceWorker.controller; navigator.serviceWorker.addEventListener('controllerchange',()=>{ if(aveva) location.reload(); aveva=true; });
  navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>{ if(r.waiting&&navigator.serviceWorker.controller) pronta(r.waiting); const segui=w=>w?.addEventListener('statechange',()=>{ if(w.state==='installed'&&navigator.serviceWorker.controller) pronta(w); }); segui(r.installing); r.addEventListener('updatefound',()=>segui(r.installing));
    let ultimo=Date.now(); document.addEventListener('visibilitychange',()=>{ if(!document.hidden&&Date.now()-ultimo>600000){ ultimo=Date.now(); r.update().catch(()=>{}); } }); }).catch(e=>console.warn('Uso senza internet non disponibile:',e.message));
  navigator.storage?.persist?.().catch(()=>{});
}
}
