// Il verricello: un cavo d'acciaio con la sua elasticità, un argano con forza e velocità limitate, punti di attacco fissi sui mezzi.
// Il cavo tira soltanto. Se per arrivare al punto scelto deve girare attorno alla scocca, la forza agisce dall'ultimo spigolo che tocca: è così che si raddrizza un'auto passando sopra il tetto.
'use strict';
{
const LUNGO=30, EA=1.6e6, dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
const mondo=(o,p)=>[o.x+o.f[0]*p[0]+o.u[0]*p[1]+o.d[0]*p[2],o.y+o.f[1]*p[0]+o.u[1]*p[1]+o.d[1]*p[2],o.z+o.f[2]*p[0]+o.u[2]*p[1]+o.d[2]*p[2]];
const locale=(o,P)=>{ const r=[P[0]-o.x,P[1]-o.y,P[2]-o.z]; return [dot(r,o.f),dot(r,o.u),dot(r,o.d)]; };
// ingombro della scocca rispetto al baricentro: [minimi, massimi]
function sagoma(nome){ const V=Fisica.AUTO[nome],xc=(V.ant-.5)*V.L; if(V.cingoli) return [[-1.95,.45-V.h,-1.25],[1.95,2.75-V.h,1.25]]; const a=[9,9,9],b=[-9,-9,-9]; for(const p of V.punti) for(let i=0;i<3;i++){ a[i]=Math.min(a[i],p[i]); b[i]=Math.max(b[i],p[i]); } a[1]=Math.max(a[1],V.R*.8); a[0]-=xc; b[0]-=xc; a[1]-=V.h; b[1]-=V.h; return [a,b]; }
// dove si può agganciare il cavo: ganci di traino, telaio vicino alle ruote, tetto (o sponde del cassone)
function attacchi(nome_){ const nome=nome_.replace('c_',''),V=Fisica.AUTO[nome],xc=(V.ant-.5)*V.L,[a,b]=sagoma(nome),t=V.L*.36,L=[],lato=['sinistro','destro'],alti=V.cingoli?'cabina':nome==='cassonato'?'sponda':nome==='crawler'?'gabbia':'tetto';
  const gy=V.gancio[1]; L.push({n:'gancio davanti',p:[b[0],gy,0]},{n:'gancio dietro',p:[a[0],V.traino?V.traino[1]-V.h:gy,0]});
  for(const [i,z] of [a[2],b[2]].entries()){ L.push({n:`telaio davanti, lato ${lato[i]}`,p:[t-xc,a[1]+.12,z]},{n:`telaio dietro, lato ${lato[i]}`,p:[-t-xc,a[1]+.12,z]}); const y=nome==='cassonato'?1.95-V.h:b[1],x=nome==='cassonato'?-1-xc:nome==='camion'||nome==='unimog'?-1.1-xc:nome==='toyota'?-.35-xc:nome==='patrol'?-.7-xc:nome==='transit'?-1-xc:-.3-xc; L.push({n:`${alti}, lato ${lato[i]}`,p:[x,y,z]}); } return L; }
// il tratto A-B attraversa la scatola? (la pelle non conta)
function dentro(A,B,[a,b]){ let t0=0,t1=1; for(let i=0;i<3;i++){ const m=a[i]+.015,M=b[i]-.015,d=B[i]-A[i]; if(Math.abs(d)<1e-9){ if(A[i]<=m||A[i]>=M) return false; continue; } let p=(m-A[i])/d,q=(M-A[i])/d; if(p>q) [p,q]=[q,p]; t0=Math.max(t0,p); t1=Math.min(t1,q); if(t0>=t1) return false; } return true; }
// strada più corta dal punto P sulla scocca fino a W (coordinate del mezzo): elenco degli spigoli su cui il cavo piega
function giro(S,P,W){ if(!dentro(P,W,S)) return []; const [a,b]=S,N=[],n=6; for(let i=0;i<3;i++){ const j=(i+1)%3,k=(i+2)%3; for(const u of [a[j],b[j]]) for(const v of [a[k],b[k]]) for(let q=0;q<=n;q++){ const p=[0,0,0]; p[i]=lerpa(a[i],b[i],q/n); p[j]=u; p[k]=v; N.push(p); } { const p=[...P]; for(const s of [a,b]) for(const t of [a,b]){ const c=[...p]; c[j]=s[j]; c[k]=t[k]; N.push(c); } } }
  const D=N.map(p=>dentro(p,W,S)?1e9:dist(p,W)),fine=N.map(()=>null),vis=N.map(()=>false); let best=1e9,F=null; const da=N.map(p=>dentro(P,p,S)?1e9:dist(P,p)); // Dijkstra dal lato dell'argano
  for(;;){ let i=-1; for(let q=0;q<N.length;q++) if(!vis[q]&&D[q]<1e8&&(i<0||D[q]<D[i])) i=q; if(i<0||D[i]>=best) break; vis[i]=true; if(D[i]+da[i]<best){ best=D[i]+da[i]; F=i; } for(let q=0;q<N.length;q++) if(!vis[q]){ const l=D[i]+dist(N[i],N[q]); if(l<D[q]-1e-9&&!dentro(N[i],N[q],S)){ D[q]=l; fine[q]=i; } } }
  if(F===null) return []; const V=[]; for(let i=F;i!==null;i=fine[i]) V.push(N[i]); return V; }
const lerpa=(a,b,t)=>a+(b-a)*t;
const argano=S=>{ const g=Fisica.VIT.gancio; return mondo(S,[g[0],g[1],0]); }, forza=()=>Fisica.VIT.tiro||Fisica.VIT.m*15.6;
// bersaglio: {o: mezzo, nome, p: punto} oppure {x,y,z, al: albero}
function attacca(S,b){ const c={...b,F:0,vx:0,vy:0,vz:0,pieghe:[],dentro:0,conta:0,max:forza()}; geometria(c,S); const l=c.dentro+dist(argano(S),[c.x,c.y,c.z]); c.L=l+.04; return c; }
function geometria(c,S){ if(!c.o) return; const o=c.o,W=argano(S); if(c.conta--<=0){ c.conta=5; const prima=c.L&&totale(c,W),V=giro(c.sag||(c.sag=sagoma(c.nome)),c.p,locale(o,W)); c.pieghe=V; let l=0,q=c.p; for(const p of V){ l+=dist(q,p); q=p; } c.dentro=l; if(prima) c.L+=totale(c,W)-prima; /* se il cavo scivola su un altro spigolo la tensione non fa salti */ }
  const e=c.pieghe.at(-1)||c.p,E=mondo(o,e),r=[E[0]-o.x,E[1]-o.y,E[2]-o.z]; [c.x,c.y,c.z]=E; c.vx=o.vx+o.wy*r[2]-o.wz*r[1]; c.vy=o.vy+o.wz*r[0]-o.wx*r[2]; c.vz=o.vz+o.wx*r[1]-o.wy*r[0]; }
const totale=(c,W)=>c.dentro+dist(W,mondo(c.o,c.pieghe.at(-1)||c.p));
// 120 volte al secondo, prima della fisica del mezzo che tira. gira: 1 avvolge, -1 molla, 0 freno dell'argano tirato
function segui(c,S,gira,DT){ geometria(c,S); const l=dist(argano(S),[c.x,c.y,c.z]); c.lib=l; c.gira=gira; const s=c.F/c.max; if(gira>0&&l>1.3) c.L-=DT*.5*Math.max(0,1-s)**.7; else if(gira<0) c.L=Math.min(LUNGO+8,c.L+DT*.6); c.L=Math.max(.8,c.L); c.k=EA/(c.L+6); c.cd=.5*Math.sqrt(c.k*Math.min(Fisica.VIT.m,c.o?Fisica.AUTO[c.nome].m:1e5)*.5); c.media=0; }
// dentro i sottopassi: forza sul mezzo che tira (b: gancio rispetto al baricentro, v: sua velocità)
function sotto(c,S,b,v,dt){ const r=[c.x-S.x-b[0],c.y-S.y-b[1],c.z-S.z-b[2]],l=Math.hypot(...r)||1,n=[r[0]/l,r[1]/l,r[2]/l],e=l+c.dentro-c.L; let F=0; if(e>0){ F=Math.max(0,c.k*e+c.cd*((c.vx-v[0])*n[0]+(c.vy-v[1])*n[1]+(c.vz-v[2])*n[2])); const M=c.max*1.6; if(F>M){ F=M; c.L+=Math.max(0,e-M/c.k); /* oltre il limite il freno dell'argano slitta */ } } c.x+=c.vx*dt; c.y+=c.vy*dt; c.z+=c.vz*dt; c.F+=(F-c.F)*Math.min(1,dt*30); const q=[n[0]*F,n[1]*F,n[2]*F]; if(c.o&&F) Fisica.spingi(c.o,[c.x,c.y,c.z],q,dt); return q; }
// Il verricello avvitato sul carrello: tira un mezzo che nessuno guida. W è l'argano, fermo col carrello
function tira(c,W,gira,DT){ const o=c.o,E=mondo(o,c.p),r=[E[0]-o.x,E[1]-o.y,E[2]-o.z],v=[o.vx+o.wy*r[2]-o.wz*r[1],o.vy+o.wz*r[0]-o.wx*r[2],o.vz+o.wx*r[1]-o.wy*r[0]],n=[W[0]-E[0],W[1]-E[1],W[2]-E[2]],l=Math.hypot(...n)||1; [c.x,c.y,c.z]=E; c.lib=l; c.gira=gira; for(let i=0;i<3;i++) n[i]/=l; if(gira>0&&l>.3) c.L-=DT*.3*Math.max(0,1-c.F/c.max)**.7; else if(gira<0) c.L=Math.min(LUNGO,c.L+DT*.4); c.L=Math.max(.2,Math.min(c.L,gira<0?1e9:l+.5));
  const m=Fisica.AUTO[c.nome].m,k=EA/(c.L+6)*.6,e=l-c.L; let F=0; if(e>0){ F=Math.max(0,k*e-.7*Math.sqrt(k*m)*dot(v,n)); if(F>c.max*1.6){ F=c.max*1.6; c.L+=Math.max(0,e-F/k); } } c.F+=(F-c.F)*.25; if(F) Fisica.spingi(o,E,[-n[0]*F,-n[1]*F,-n[2]*F],DT); }
const Verricello={LUNGO,tira,attacchi,sagoma,giro,mondo,locale,argano,attacca,segui,sotto};
if(typeof module!=='undefined') module.exports=Verricello; else self.Verricello=Verricello;
}
