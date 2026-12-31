// Movimento terra: volume conservato, pendio naturale, pareti, memoria.   node prove/terra.js
const D=__dirname+'/../';Object.assign(globalThis,require(D+'terreno.js'),require(D+'solchi.js'));const T=new Terreno(JSON.parse(require('fs').readFileSync(D+'zona.json')));T.sol=new Solchi();
const c=T.campo,X=c.x+30,Z=c.z-c.b-30,s=T.sol,C=s.C;let ok=true;const di=(t,v,b)=>{ok&&=b;console.log((b?'ok ':'NO ')+t,v)};
let t0=performance.now();for(let i=0;i<60;i++){s.versa(T,X,Z,.1,.5);s.assesta(T)}let giri=0;while(s.zone.length&&giri++<3000)s.assesta(T);
di('mucchio da 6 m³, volume a terra',s.smossa().toFixed(2),Math.abs(s.smossa()-6)<.05);const h=T.suolo(X,Z);let mp=0;T.grezzo=true;const b0=T.suolo(X,Z);T.grezzo=false;di('altezza (m)',(h-b0).toFixed(2),h-b0>1&&h-b0<2);
let r=0;while(T.suolo(X+r,Z)-(T.grezzo=true,T.suolo(X+r,Z))>.05&&(T.grezzo=false,true)){T.grezzo=false;r+=.05}T.grezzo=false;di('raggio (m) e pendio in gradi',r.toFixed(2)+'  '+(Math.atan((h-b0)/r)*57.3).toFixed(0),Math.atan((h-b0)/r)*57.3>24&&Math.atan((h-b0)/r)*57.3<40);
const x=X+15,i0=Math.floor(x/C),j0=Math.floor(Z/C);let v=0;const q=T.suolo(x,Z);for(let k=1;k<=20;k++)for(let j=0;j<8;j++)for(let i=0;i<16;i++)v+=s.taglia(T,i0+i,j0+j,q-k*.1);const prima=s.smossa();s.smuovi(i0-3,j0-3,i0+19,j0+11);giri=0;while(s.zone.length&&giri++<3000)s.assesta(T);
di('scavo 2,4 x 1,2 x 2 m: terra smossa (m³)',v.toFixed(2),v>5.5&&v<9);const f=T.suolo(x+1.2,Z+.6);di('fondo dopo le frane',(f-q).toFixed(2),f-q<-1.2);
const t=s.testo(),s2=new Solchi();s2.carica(t);let e=0;for(const b of s.B.values()){const o=s2.B.get(b.k);if(!o){e=9;continue}for(let i=0;i<4096;i++)e=Math.max(e,Math.abs(o.D[i]-b.D[i]))}di('memoria: errore massimo (m), byte',e.toFixed(4)+' '+t.length,e<.0051);
di('tempo totale (ms)',(performance.now()-t0).toFixed(0),true);process.exit(ok?0:1);
