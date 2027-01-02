// Il terreno: quote vere, strade e torrenti scavati nel versante, fondi, sassi e alberi. Nessuna grafica qui.
// Assi: x est, z sud, y quota. Le stesse funzioni servono alla fisica e al disegno, così si vede ciò su cui si guida.
'use strict';
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, liscio=(a,b,v)=>{ const t=clamp((v-a)/(b-a),0,1); return t*t*(3-2*t); };
// Fondi: aderenza mu, resistenza al rotolamento rr, cedevolezza molle (quanto la ruota affonda), polvere
const FONDI=[
  {nome:'Prato',mu:.6,rr:.045,molle:.12,polvere:.12},{nome:'Sterrato',mu:.72,rr:.028,molle:.03,polvere:1},{nome:'Roccia',mu:.84,rr:.024,molle:0,polvere:.25},
  {nome:'Fango',mu:.36,rr:.1,molle:1,polvere:0},{nome:'Asfalto',mu:.95,rr:.013,molle:0,polvere:0},{nome:'Neve',mu:.32,rr:.02,molle:0,polvere:0}];
// Neve pressata: altezza che resta di quella che c'è, da 180 kg/m³ appena caduta (u=0) a 500 battuta (u=1)
const pressa=u=>.36+.64*u;
const LARGH=[3.7,2.5,1.75,0,0]; // semilarghezza per classe: statale, asfaltata, sterrata
// Nel solco infangato si raccoglie l'acqua: profondità della pozza
// Gradoni della zona crawler: posizione e altezza di ogni salto
const GRADONI=[[-28,.45],[-17,.62],[-6,.78],[6,.9]];
const PASSAGGI=[['Dossi incrociati',-32,41,'facile'],['Sassaia',-16,43,'medio'],['Gradoni',0,33,'medio'],['Canyon',16,40,'difficile',1.5,7.5],['Parete',32,20,'difficile'],
  ['Lastre',-51,43,'medio'],['Trincea',-70,42,'medio',2,9],['Cresta',-90,38,'difficile',2.2,10],['Scalinata',-110,40,'difficile'],['Cava',-133,27,'estremo']]; // nome, z dal centro della zona, mezza lunghezza, difficoltà, serpentina (ampiezza e passo)
const SCALINI=[[-31,.5],[-20,.6],[-9,.7],[2,.8],[13,.9]];
const pozza=(d,m)=>clamp((-d-.05)*.55,0,.09)*liscio(.35,.75,m);
// Nei tornanti la strada è più larga, come nella realtà: un'auto che sterza tutta chiede 5-6 m di raggio. Metri in più per lato a ogni punto, sfumati prima e dopo la curva
function allarga(p,c){ const n=p.length/3,x=i=>p[i*3]/10,z=i=>p[i*3+1]/10,s=[0],E=new Array(n).fill(0); for(let i=1;i<n;i++) s.push(s[i-1]+Math.hypot(x(i)-x(i-1),z(i)-z(i-1))); if(c>2) return E;
  for(let i=1;i<n-1;i++){ let a=i-1,b=i+1; while(a>0&&s[i]-s[a]<6)a--; while(b<n-1&&s[b]-s[i]<6)b++; const A=Math.hypot(x(i)-x(a),z(i)-z(a)),B=Math.hypot(x(b)-x(i),z(b)-z(i)),C=Math.hypot(x(b)-x(a),z(b)-z(a)),ar=Math.abs((x(i)-x(a))*(z(b)-z(a))-(x(b)-x(a))*(z(i)-z(a))),r=ar>.01?A*B*C/(2*ar):1e9,e=clamp((10-r)*.32,0,1.6); if(e>0) for(const d of [-1,1]) for(let j=i;j>=0&&j<n;j+=d){ const q=e*(1-Math.max(0,Math.abs(s[j]-s[i])-3)/12); if(q<=0)break; if(q>E[j])E[j]=q; } } return E; }
class Terreno{
  constructor(Z){
    this.Z=Z; this.w=Z.w; this.n=Z.n; this.s=Z.w/(Z.n-1);
    const by=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0)); const d=by(Z.dem),N=Z.n; this.H=new Float32Array(N*N); for(let i=0;i<N*N;i++) this.H[i]=Z.hmin+(d[i*2]+d[i*2+1]*256)/20; this.M=by(Z.suolo);
    this.P=new Float32Array(N*N); const H=this.H,q=2*this.s; for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++) this.P[j*N+i]=Math.hypot(H[j*N+i+1]-H[j*N+i-1],H[j*N+N+i]-H[j*N-N+i])/q; // pendenza
    // tabella di rumore ripetibile
    let r=12345; const caso=()=>((r=Math.imul(r^r>>>15,2246822519)+0x9e3779b9|0)>>>0)/4294967296; this.R=new Float32Array(65536); for(let i=0;i<65536;i++)this.R[i]=caso();
    this.campo={x:1080,z:-320,a:44,b:33}; this.campo.h=this.base(1080,-320)+.3;
    this.vie=Z.strade.filter(s=>s[0]<4).map(s=>({c:s[0],n:s[1],p:s[2]})); this.collegaCampo();
    this.zona={x:1226,z:-318,a:56,b:41,n:147}; this.collegaZona();
    this.collegaGarage(); this.livella(); this.spiana(); this.seg=[]; for(const v of this.vie){ const p=v.p,q=v.q,n=q.length,l=i=>Math.hypot(p[i*3+3]-p[i*3],p[i*3+4]-p[i*3+1])/10||1,g=i=>{ if(i<1) return (q[1]-q[0])/l(0); if(i>n-2) return (q[n-1]-q[n-2])/l(n-2); return ((q[i]-q[i-1])/l(i-1)*l(i)+(q[i+1]-q[i])/l(i)*l(i-1))/(l(i)+l(i-1)); }; const E=allarga(p,v.c),L=LARGH[v.c]; for(let i=0;i+1<n;i++) this.seg.push([p[i*3]/10,p[i*3+1]/10,q[i],p[i*3+3]/10,p[i*3+4]/10,q[i+1],v.c,L+Math.max(E[i],E[i+1]),g(i)*l(i),g(i+1)*l(i),L+E[i],L+E[i+1]]); }
    this.nS=this.seg.length; for(const [w,p] of Z.fiumi) for(let i=0;i+5<p.length;i+=3) this.seg.push([...p.slice(i,i+6).map(k=>k/10),9,w]);
    this.griglia(); this.cs=new Map(); this.co=new Map(); this.mossi=[]; this.pioggia=this.bagna=0; this.pianale=null; this.piano=false; this.mezzi=[]; this.abbattuti=new Map(); this.caduti=[]; this.cadenti=[]; this.tocca=null; this.muri(); this.rh=0;
  }
  // Le quote della mappa sono arrotondate a 10 cm: prese così danno uno spigolo ogni 7 metri anche sull'asfalto. Chi costruisce una strada la livella: qui il profilo si spiana su una decina di metri, tenendo uniti gli incroci. Lascia in v.q le quote in metri.
  livella(){ const N=new Map(),k=(p,i)=>p[i*3]+','+p[i*3+1]; for(const v of this.vie){ const p=v.p,n=p.length/3; for(let i=0;i<n;i++){ const c=k(p,i); let o=N.get(c); if(!o) N.set(c,o={h:p[i*3+2]/10,L:[],c:9}); o.c=Math.min(o.c,v.c); if(v.n===-1) o.fisso=true; } for(let i=0;i+1<n;i++){ const a=N.get(k(p,i)),b=N.get(k(p,i+1)),d=Math.hypot(p[i*3+3]-p[i*3],p[i*3+4]-p[i*3+1])/10; if(d>.05){ a.L.push([b,1/d]); b.L.push([a,1/d]); } } }
    const A=[...N.values()].filter(o=>o.L.length>1&&!o.fisso); for(let g=0;g<10;g++){ for(const o of A){ let s=0,w=0; for(const [q,u] of o.L){ s+=q.h*u; w+=u; } o.g=lerp(o.h,s/w,.55); } for(const o of A) if(g<6||o.c<2) o.h=o.g; } for(const v of this.vie) v.q=Array.from({length:v.p.length/3},(_,i)=>N.get(k(v.p,i)).h); }
  // Il tornante è quasi un pianerottolo: all'interno la strada è corta e la stessa salita diventa un muro. In curva la pendenza si dimezza, il dislivello va sui 28 m prima e dopo
  spiana(){ const U=new Map(),k=(p,i)=>p[i*3]+','+p[i*3+1]; for(const v of this.vie) for(let i=0,n=v.p.length/3;i<n;i++) U.set(k(v.p,i),(U.get(k(v.p,i))||0)+1);
    for(const v of this.vie){ if(v.c>2)continue; const p=v.p,q=v.q,n=q.length,E=allarga(p,v.c),L=i=>Math.hypot(p[i*3+3]-p[i*3],p[i*3+4]-p[i*3+1])/10; for(let i=1;i<n-1;i++){ if(!(E[i]>.45&&E[i]>=E[i-1]&&E[i]>E[i+1]))continue; let a=i,b=i,da=0,db=0; while(a>0&&da<28&&(a===i||U.get(k(p,a))<2)) da+=L(--a); while(b<n-1&&db<28&&(b===i||U.get(k(p,b))<2)) db+=L(b++);
        const G=[]; let D=0,W=0; for(let j=a,s=-da;j<b;j++){ const l=L(j),c=Math.abs(s+l/2)<8.5?1:0; s+=l; const d=q[j+1]-q[j]; G.push([d,c?0:l,c]); if(c) D+=d*.55; else W+=l; } if(W<16)continue; const A=q[a]; let h=A; for(let j=a;j<b-1;j++){ const [d,l,c]=G[j-a]; h+=c?d*.45:d+D*l/W; q[j+1]=h; } } } }
  collegaCampo(){ const c=this.campo; let m=1e9,q; for(const v of this.vie) if(v.c===2) for(let i=0;i<v.p.length;i+=3){ const x=v.p[i]/10,z=v.p[i+1]/10,d=Math.hypot(x-c.x+c.a,z-c.z); if(d<m){ m=d; q=[x,z,v.p[i+2]/10]; } } const e=[c.x-c.a+4,c.z,c.h],n=Math.ceil(m/8),p=[]; for(let i=0;i<=n;i++) for(let k=0;k<3;k++) p.push(Math.round(lerp(q[k],e[k],i/n)*10)); this.vie.push({c:2,n:-1,p}); }
  // Garage di Limonetto: piazzale in piano di 54 × 46 m, capannone sul lato lontano dalla strada
  collegaGarage(){ const g=this.garage={x:-2752,z:-2256,a:.36,l:27,b:23,sf:11,h:1314.4,n:13,passo:3.3,dietro:-26,davanti:-13.5}; g.w=g.n*g.passo; g.pilastri=[-1.5*g.passo,1.5*g.passo]; g.fuori=[[5,19.6],[14,19.6],[5,16],[14,16],[14,12.4]]; /* posti all'aperto sul piazzale */ g.lav={u:11,v:-16,l:9.5,p:5.8}; g.c=Math.cos(g.a); g.s=Math.sin(g.a); g.punto=(u,v)=>[g.x+u*g.c-v*g.s,g.z+u*g.s+v*g.c]; const m0=g.punto(g.l,0); let m=1e9,q; for(const v of this.vie) if(v.c<2) for(let i=0;i<v.p.length;i+=3){ const x=v.p[i]/10,z=v.p[i+1]/10,d=Math.hypot(x-m0[0],z-m0[1]); if(d<m){ m=d; q=[x,z,v.p[i+2]/10]; } }
    const e=[...g.punto(g.l-3,0),g.h],n=Math.max(2,Math.ceil(Math.hypot(q[0]-e[0],q[1]-e[1])/6)),p=[]; for(let i=0;i<=n;i++) for(let k=0;k<3;k++) p.push(Math.round(lerp(q[k],e[k],i/n)*10)); this.vie.push({c:1,n:-1,p}); }
  // Dentro il box del lavaggio, sul piazzale
  nelLavaggio(x,z){ const [u,v]=this.nelGarage(x,z),l=this.garage.lav; return Math.abs(u-l.u)<l.l/2+.6&&Math.abs(v-l.v)<l.p/2-.4; }
  nelGarage(x,z){ const g=this.garage,a=x-g.x,b=z-g.z; return [a*g.c+b*g.s,b*g.c-a*g.s]; }
  // Sterrata dal lato est del campo prova all'inizio della zona crawler
  collegaZona(){ const c=this.campo,z=this.zona,a=[c.x+c.a-2,c.z,c.h],e=[z.x-z.a+7,z.z,this.base(z.x-z.a+7,z.z)],n=6,p=[]; for(let i=0;i<=n;i++) for(let k=0;k<3;k++) p.push(Math.round(lerp(a[k],e[k],i/n)*10)); this.vie.push({c:2,n:-1,p});
    const q=[]; for(let v=0;v>=-140;v-=10){ const X=z.x-50+1.2*Math.sin(v/17),Z=z.z+v; q.push(Math.round(X*10),Math.round(Z*10),Math.round(this.base(X,Z)*10)); } this.vie.push({c:2,n:-1,p:q}); } // la pista che porta ai passaggi a nord
  griglia(){ const C=this.C=32,G=this.G=this.w/C,L=Array.from({length:G*G},()=>[]); this.seg.forEach((s,k)=>{ const m=s[6]===9?8:s[7]+9,c=v=>clamp(Math.floor((v+this.w/2)/C),0,G-1); for(let j=c(Math.min(s[1],s[4])-m);j<=c(Math.max(s[1],s[4])+m);j++)for(let i=c(Math.min(s[0],s[3])-m);i<=c(Math.max(s[0],s[3])+m);i++)L[j*G+i].push(k); }); this.celle=L; this.laghi=this.Z.laghi.map(([x,z,r,h,n])=>({x,z,r,h:h-.35,n})); }
  base(x,z){ // B-spline cubica sulle quote: superficie liscia anche nella pendenza
    const N=this.n,H=this.H; let a=clamp((x+this.w/2)/this.s,1,N-2.001),b=clamp((z+this.w/2)/this.s,1,N-2.001); const i=a|0,j=b|0; a-=i; b-=j;
    const f=t=>[(1-t)**3/6,(3*t*t*t-6*t*t+4)/6,(-3*t*t*t+3*t*t+3*t+1)/6,t*t*t/6],A=f(a),B=f(b); let s=0; for(let q=0;q<4;q++){ const k=Math.min(N-1,j-1+q)*N+i-1; s+=B[q]*(A[0]*H[k]+A[1]*H[k+1]+A[2]*H[k+2]+A[3]*H[Math.min(k+3,H.length-1)]); } return s; }
  rum(x,z){ const i=Math.floor(x),j=Math.floor(z); let a=x-i,b=z-j; a=a*a*(3-2*a); b=b*b*(3-2*b); const R=this.R,p=(j&255)<<8,q=((j+1)&255)<<8,u=i&255,v=(i+1)&255; return (R[p+u]*(1-a)+R[p+v]*a)*(1-b)+(R[q+u]*(1-a)+R[q+v]*a)*b; }
  caso(i,j,k){ return this.R[((i*73+k*151)&255)|(((j*179+k*37+(i>>8)*7)&255)<<8)]; }
  griglia2(A,x,z){ const N=this.n,a=clamp((x+this.w/2)/this.s,0,N-1.001),b=clamp((z+this.w/2)/this.s,0,N-1.001),i=a|0,j=b|0,u=a-i,v=b-j,k=j*N+i; return (A[k]*(1-u)+A[k+1]*u)*(1-v)+(A[k+N]*(1-u)+A[k+N+1]*u)*v; }
  classe(x,z,c){ const N=this.n,M=this.M,a=clamp((x+this.w/2)/this.s,0,N-1.001),b=clamp((z+this.w/2)/this.s,0,N-1.001),i=a|0,j=b|0,u=a-i,v=b-j,k=j*N+i; return ((M[k]===c)*(1-u)+(M[k+1]===c)*u)*(1-v)+((M[k+N]===c)*(1-u)+(M[k+N+1]===c)*u)*v; }
  // Distanza e quota della strada (vd, vh, vc, vw) e del torrente (fd, fh, fw) più vicini
  vicino(x,z){
    const G=this.G,i=Math.floor((x+this.w/2)/this.C),j=Math.floor((z+this.w/2)/this.C); this.vd=this.fd=99; this.vc=-1; this.vw=0; if(i<0||j<0||i>=G||j>=G)return; const L=this.celle[j*G+i]; if(!L.length)return;
    let sw=0,sh=0,fw=0,fh=0,be=99; for(const k of L){ const s=this.seg[k],dx=s[3]-s[0],dz=s[4]-s[1],l2=dx*dx+dz*dz||1,t0=((x-s[0])*dx+(z-s[1])*dz)/l2,t=clamp(t0,0,1),d=Math.hypot(x-s[0]-dx*t,z-s[1]-dz*t); let h=s[2]+(s[5]-s[2])*t; if(s[6]!==9){ /* curva dolce fra un punto e l'altro; oltre la fine il tratto prosegue con la sua pendenza, così due tratti vicini si raccordano senza gradino */ const u=t*t*(3-2*t),e=4/Math.sqrt(l2); h=s[2]+(s[5]-s[2])*u+s[8]*t*(1-t)*(1-t)-s[9]*t*t*(1-t)+(t0<0?Math.max(t0,-e)*s[8]:t0>1?Math.min(t0-1,e)*s[9]:0); }
      if(s[6]===9){ if(d<8){ const w=(1-d/8)**2/(d*d+.3); fw+=w; fh+=w*h; if(d<this.fd){ this.fd=d; this.fw=s[7]; this.fs=s; } } }
      else { const l=s[10]+(s[11]-s[10])*t,R=l+9; if(d<R){ const w=(1-d/R)**2/(d*d+.4)**2; sw+=w; sh+=w*h; if(d-l<be){ be=d-l; this.vd=d; this.vc=s[6]; this.vw=l; } } } }
    if(sw)this.vh=sh/sw; if(fw)this.fh=fh/fw; }
  // ---- inverno. Ne dice quanta neve tiene ogni posto rispetto al piano: meno al sole e nel bosco, di più nelle conche, quasi niente sulle pareti
  nevica(){ const N=this.n,H=this.H,E=this.Ne=new Float32Array(N*N),q=2*this.s,h=(i,j)=>H[clamp(j,0,N-1)*N+clamp(i,0,N-1)]; for(let j=0;j<N;j++)for(let i=0;i<N;i++){ const k=j*N+i,gx=(h(i+1,j)-h(i-1,j))/q,gz=(h(i,j+1)-h(i,j-1))/q,l=1/Math.hypot(gx,1,gz),sole=(.62*gx+.56-.55*gz)*l,conca=h(i,j)*-4+h(i-4,j)+h(i+4,j)+h(i,j-4)+h(i,j+4),p=Math.hypot(gx,gz); E[k]=clamp(1-(sole-.56)*.8,.6,1.25)*clamp(1+conca*.018,.7,1.3)*(1-.9*liscio(.85,1.5,p))*(this.M[k]===1?.72:1); } this.inverno=true; this.co.clear(); this.cs.clear(); }
  // Spessore della neve caduta nel punto dell'ultima suolo(), con quota h. Lascia neveU e neveG: quanto è già battuta e ghiacciata per conto suo
  manto(x,z,h){ this.neveU=this.neveG=0; if(this.acqua>h-.05) return 0; const e=this.griglia2(this.Ne,x,z),a=h<1300?lerp(.05,.13,liscio(950,1300,h)):lerp(.13,.72,clamp((h-1300)/600,0,1)); let s=Math.min(a*1.45,a*e*(.8+.25*this.rum(x/13+3,z/13)+.18*this.rum(x/4.1,z/4.1+8)));
    if(this.vc===0){ const d=this.vd-this.vw; if(d<3){ /* la statale: passata dal mezzo sgombraneve, con la sponda ai lati */ const k=1-liscio(-.15,.35,d),m=.035+.05*liscio(1300,1900,h); s=lerp(s+a*.7*Math.exp(-(((d-.95)/.6)**2)),m*(.7+.6*this.rum(x/3,z/3)),k); this.neveU=.86*k; this.neveG=k*.85*liscio(.58,.76,this.rum(x/16+9,z/16)*.7+(e-.6)*.45); } }
    else if(this.vc>0&&this.vd<this.vw+.7){ /* sulle altre strade qualcuno è già passato prima dell'ultima nevicata */ const k=1-liscio(-.4,.7,this.vd-this.vw); s*=1-.28*k; this.neveU=.35*k; }
    if(this.inGar>.3){ const [u,v]=this.nelGarage(x,z),g=this.garage,l=g.lav; s*=lerp(1,.6,this.inGar); if(Math.abs(v)<g.w/2+.3&&u>g.dietro-.5) s*=liscio(g.davanti+.1,g.davanti+1.6,u); if(Math.abs(u-l.u)<l.l/2+.8&&Math.abs(v-l.v)<l.p/2+.3) s=0; }
    return s; }
  // Quota del suolo. fine=false tralascia le asperità piccole (serve al disegno in lontananza). Lascia in this.* strada, torrente, fango e acqua.
  suolo(x,z,fine=true){
    let h=this.base(x,z); this.vicino(x,z); this.fango=0; this.corre=null; this.acqua=-1e9; this.inCampo=0; const ripido=this.pend=this.griglia2(this.P,x,z);
    let fuori=this.vc<0?1:liscio(0,7,this.vd-this.vw-.2); const acc=this.fd<8?liscio(1,6,this.fd-this.fw):1; const c=this.campo,cu=x-c.x,cv=z-c.z,cd=Math.max(Math.abs(cu)-c.a,Math.abs(cv)-c.b); const nc=cd<16?liscio(0,16,cd):1; const zo=this.zona,zu=x-zo.x,zv=z-zo.z,zd=Math.max(Math.abs(zu)-zo.a,zv-zo.b,-zv-zo.n),nz=zd<12?liscio(0,12,zd):1; this.inZona=1-nz; this.rocca=0; const b0=h; const ga=this.garage; let ng=1; if(Math.abs(x-ga.x)<52&&Math.abs(z-ga.z)<52){ const [u,v]=this.nelGarage(x,z),d=Math.max(Math.abs(u)-ga.l,Math.abs(v)-ga.b); if(d<ga.sf) ng=liscio(0,ga.sf,d); } this.inGar=1-ng;
    const am=fuori*acc*nc*ng*(.25+.75*nz); if(am>0){ h+=am*((this.rum(x/23,z/23)-.5)*2.2+(this.rum(x/8.3+40,z/8.3)-.5)*.75); if(fine) h+=am*((this.rum(x/2.9,z/2.9+9)-.5)*(.1+.38*liscio(.5,1,ripido))+(this.rum(x/1.3,z/1.3)-.5)*.03);
      const rk=am*liscio(.62,1.05,ripido); if(rk>0){ const c1=1-Math.abs(2*this.rum(x/13+5,z/13+31)-1),c2=1-Math.abs(2*this.rum(x/5.1+17,z/5.1)-1); h+=rk*((c1*c1-.33)*2.6+(c2-.5)*.9); if(fine) h+=rk*(.5-Math.abs(2*this.rum(x/1.7+3,z/1.7)-1))*.3; } } // balze e spaccature nella roccia
    if(acc<1) h=lerp(this.fh,h,Math.max(acc,this.vc>=0?1-fuori:0)); if(fuori<1) h=lerp(this.vh,h,fuori);
    if(nc<1) h=this.formaCampo(h,cu,cv,nc,fine);
    if(ng<1) h=lerp(ga.h,h,ng);
    if(nz<1) h=lerp(this.formaZona(fuori<1?b0:h,zu,zv,fine),h,nz);
    // fango: conche, sterrate in piano, rive
    if(this.vc!==0&&this.vc!==1&&ripido<.42&&nc===1&&nz===1&&ng===1){ const n=this.rum(x/31+7,z/31+3)*.65+this.rum(x/9,z/9+70)*.35,rive=this.fd<8?1-liscio(1,6,this.fd-this.fw):0; this.fango=liscio(.73,.82,n+rive*.18)*(1-liscio(.25,.42,ripido)); }
    if(this.vc===2&&fuori<1&&nc===1){ // solchi delle ruote, gobba al centro, buche: variano lungo la strada
      const d=this.vd,rov=this.rum(x/47,z/47+20),e=Math.exp(-(((d-.72)/.24)**2)); h-=e*(.02+.055*rov*rov+this.fango*.06)*(1-fuori); if(fine) h+=(1-fuori)*((this.rum(x/2.3+5,z/2.3)-.5)*(.035+.07*rov*rov)+(this.rum(x/.9,z/.9)-.5)*.022); this.rov=rov; }
    if(fine&&this.fango>0) h-=this.fango*.1*(this.rum(x/3,z/3)+.4);
    const tb=this.vc===0||this.vc===1?1:this.vc===2&&fuori<1?liscio(.6,1.1,this.vh-this.fh):0,sotto=tb?lerp(1,liscio(.08,.3,fuori),tb):1; /* sotto l'asfalto, e sotto le sterrate molto più alte di lui, il torrente passa in un tubo: l'alveo sparisce al bordo della strada */ if(this.fd<8&&sotto>0){ const k=sotto*(1-liscio(this.fw*.5,this.fw*.5+1.7,this.fd)); if(k>0){ const p=this.vc===2?.42+.23*fuori:.65; const q=Math.min(h,this.fh-p); h=lerp(h,this.vc===2&&fuori<1?Math.min(h,Math.max(q,this.vh-.32-5*fuori))/* sulla sterrata il guado scava poco: dove il torrente corre di traverso a una curva faceva una fossa */:q,k); } if(this.fd<this.fw+1.3&&sotto>.6){ this.acqua=Math.min(this.fh-.27,h+.45)+(this.grezzo?0:.2*this.bagna); this.corre=this.fs; } }
    for(const l of this.laghi){ const dx=x-l.x,dz=z-l.z; if(Math.abs(dx)>l.r+14||Math.abs(dz)>l.r+14)continue; const d=Math.hypot(dx,dz)/l.r; if(d*l.r<l.r+14){ const k=1-liscio(1,1+12/l.r,d); h=lerp(h,l.h+.12-(d<1?1.7*(1-d*d):0),k*nc); if(d<1.06) this.acqua=l.h; if(d<1+5/l.r) this.fango=Math.max(this.fango,.55*(1-liscio(1,1+5/l.r,d))); } }
    this.usura=this.melma=this.solco=this.sciolta=this.neve=0; if(this.inverno){ this.fango=0; if(this.nudo) return h; const H0=this.neve0=this.manto(x,z,h); if(this.grezzo) return h+H0; let s=H0,u=0,g=0; if(this.sol.leggi(x,z)){ s=Math.max(0,H0+this.sol.d); u=this.sol.u; g=this.sol.m; } this.neve=s; this.batt=this.neveU+(1-this.neveU)*u; this.ghia=Math.max(g,this.neveG*(1-u*.5)); return h+s*pressa(this.batt); } /* d'inverno la quota è quella dura, dove la neve regge; sopra c'è il resto, soffice */ if(this.sol&&!this.grezzo&&this.sol.leggi(x,z)){ h+=this.sol.d; this.usura=this.sol.u; this.melma=Math.max(this.sol.m,this.sol.u*this.bagna*.7); this.solco=this.sol.d; this.sciolta=this.sol.l; const a=pozza(this.sol.d,Math.max(this.melma,this.bagna*.78))*this.sol.piano; if(a>.004) this.acqua=Math.max(this.acqua,h+a); } // solchi lasciati passando
    return h; }
  // Quanto la terra nuda di questo punto tende a farsi fango
  umido(x,z){ return 1-(1-this.umidoBase(x,z))*(1-.85*this.bagnaQui(x,z)); }
  // Quanto è bagnato qui: dopo la pioggia il pendio al sole asciuga per primo, i fondi piani e il bosco per ultimi. La stessa formula è nel disegno
  bagnaQui(x,z){ const b=this.bagna; if(!(b>0&&b<1)) return b||0; const N=this.n,H=this.H,i=clamp(Math.round((x+this.w/2)/this.s),1,N-2),j=clamp(Math.round((z+this.w/2)/this.s),1,N-2),k=j*N+i,q=2*this.s,gx=(H[k+1]-H[k-1])/q,gz=(H[k+N]-H[k-N])/q,l=1/Math.hypot(gx,1,gz); return Math.pow(b,lerp(.6,1.8,clamp(.25+Math.hypot(gx,gz)*.7+(gx*.62-gz*.55)*l*1.1-.5*this.classe(x,z,1),0,1))); }
  // Che terra c'è sotto l'erba: 0 sabbia e ghiaietto, 1 argilla. Zone larghe un centinaio di metri
  argilla(x,z){ return liscio(.4,.6,this.rum(x/170+40,z/170)*.78+this.rum(x/37,z/37+20)*.22); }
  // Un albero giovane spinto oltre quello che le radici reggono va giù nel verso della spinta. Il tronco resta a terra e le ruote lo sentono.
  abbatti(o,dx,dz){ if(o.t>1||o.giu!==undefined)return; this.abbattuti.set(o.k,o.giu=Math.atan2(dz,dx)); o.ang=0; o.va=.35; o.r0=o.r; o.r=0; this.cadenti.push(o); }
  aTerra(o){ const l=11*o.s,c=Math.cos(o.giu),s=Math.sin(o.giu),y=this.suolo(o.x+c*l,o.z+s*l,false); o.fine=clamp(Math.PI/2-Math.atan2(y+.25-o.y,l),.6,2.4); o.lungo=l; o.c=c; o.sn=s; }
  sdraia(o){ this.caduti.push({k:o.k,x:o.x,z:o.z,c:o.c,s:o.sn,l:o.lungo,r:o.r0}); if(this.caduti.length>80) this.caduti.shift(); }
  umidoBase(x,z){ return (.2+.8*liscio(.4,.62,this.rum(x/31+7,z/31+3)*.65+this.rum(x/9,z/9+70)*.35))*(1-liscio(.2,.5,this.pend))*(this.vc===2&&this.vd<this.vw?.6:.9); }
  // Campo prova: twist e tronchi, fango, rampa, guado con pietraia, pendenza laterale. Corsie lungo x.
  formaCampo(h,u,v,nc,fine){ const c=this.campo; let y=c.h+(fine?(this.rum(u/2.2,v/2.2)-.5)*.05:0); this.inCampo=1-nc; const S=(a,b,q,m=.6)=>liscio(a-m,a,q)*(1-liscio(b,b+m,q));
    const t=v+24; if(Math.abs(t)<2.2&&u>-26&&u<8){ const f=u*Math.PI/2.3; y+=.36*Math.max(0,Math.sin(f+(t>0?Math.PI:0)))*S(.42,1.25,Math.abs(t),.35); }
    for(const [q,r] of [[17,.14],[22,.19],[27,.24]]) if(Math.abs(t)<2.4){ const d=Math.abs(u-q); if(d<r) y+=Math.sqrt(r*r-d*d)+r*.55; else if(d<r*1.5) y+=r*.55*(1-(d-r)/(r*.5)); }
    const fa=S(-16,16,u,2.5)*S(-15.2,-8.8,v,1.2); if(fa>0){ y-=fa*(.3+.14*this.rum(u/1.7,v/1.7)); this.fango=Math.max(this.fango,fa); }
    if(Math.abs(v)<2.6){ const k=S(-2,2,v,.4); let q=0; if(u>-14&&u<-7) q=(u+14)*.36; else if(u>=-7&&u<=-1) q=2.52; else if(u>-1&&u<4) q=(4-u)*.504; y+=q*k; }
    const gu=S(-14,2,u,4)*S(9.6,14.4,v,1.5); if(gu>0){ y-=.72*gu; if(gu>.02) this.acqua=c.h-.17; }
    if(v>19&&v<30){ const k=S(-14,14,u,9); y+=k*clamp(v-20,0,6)*.5*(1-liscio(26.5,29.5,v)); }
    return lerp(y,h,nc); }
  // Zona crawler: cinque passaggi di roccia sul versante com'è, lungo x. Lascia in this.rocca quanta roccia affiora.
  formaZona(h,u,v,fine){ const S=(a,b,q,m)=>liscio(a-m,a,q)*(1-liscio(b,b+m,q)),n=this.rum(u/2.6+3,v/2.6)-.5,n2=this.rum(u/1.1,v/1.1+9)-.5,bo=(this.rum(u/8+v/70,v>0?4:11)-.5)*3.4; let y=0,r=0;
    if(v<-121){ // 10 cava: si scende in una buca di roccia piena di pietre e si risale
      const k=1-liscio(5.2,8.6,Math.abs(v+133)+n+bo*.6),q=clamp((21.5-Math.abs(u+n*.8))*.6,0,4.3); if(k>0){ y=k*(-q+(q>4?n*.5+n2*.2+1.35*Math.max(0,this.rum(u/1.5+80,v/1.5+60)-.6):n*.22+n2*.12)); r=k*S(-22,22,u,1.5); } }
    else if(v<-100){ // 9 scalinata: cinque gradini sempre più alti, poi il piano inclinato
      const k=1-liscio(4.2,5.8,Math.abs(v+110)+n*1.2+bo*.6); if(k>0&&u>-46&&u<46){ const q=u+n*1.2-v*.06-6.6; for(const [a,g] of SCALINI) y+=g*liscio(a,a+.18,q); y*=1-clamp((u-25)/12,0,1); y=k*(y+(fine?n2*.1+n*.12:0)); r=k*S(-33,36,u,2); } }
    else if(v<-80){ // 8 cresta: una schiena stretta che serpeggia, col piano che pende ora di qua ora di là
      const t=v+90-2.2*Math.sin(u/10),d=Math.abs(t),k=S(-27,27,u,10); if(k>0){ y=k*(2.5*(1-liscio(1.55,4.6,d))+(d<2.6?t*.17*Math.sin(u/6.5):0)+n*.22+n2*.1); r=liscio(0,.2,k)*(1-liscio(4.4,5.6,d+n)); } }
    else if(v<-61){ // 7 trincea a V: le ruote salgono sulle due pareti
      const t=v+70-2*Math.sin(u/9),d=Math.abs(t),k=S(-29,29,u,12); if(k>0){ y=k*(-1.55*Math.max(0,1-d/2.5)+.45*Math.exp(-(((d-3.3)/1.1)**2))+n*.25+n2*.1); r=liscio(0,.25,k)*(1-liscio(4,5.2,d+n)); } }
    else if(v<-41){ // 6 lastre: piani di roccia che pendono una volta a destra e una a sinistra, con un gradino fra l'uno e l'altro
      const t=v+51,k=S(-40,40,u,3)*(1-liscio(3.7,5.3,Math.abs(t)+bo*.6)); if(k>0){ const e=(u+43)/7.2,i=Math.floor(e),f=e-i,s=i&1?1:-1; y=k*(lerp(s*.2*t+.62*f,-s*.2*t,liscio(.95,1,f))+.3+n*.12+n2*.08); r=k; } }
    else if(v<-24){ // 1 dossi incrociati: una ruota su e quella accanto giù, sempre più alti
      const t=v+32,k=S(-41,41,u,3)*(1-liscio(2.7,4.4,Math.abs(t)+bo*.6)); if(k>0){ const f=u*Math.PI/2.95,al=lerp(.42,.8,liscio(-34,34,u)); y=k*(al*Math.max(0,Math.sin(f+(t>0?Math.PI:0)))**1.6*S(.75,9,Math.abs(t),.75)+n*.08); r=k; } }
    else if(v<-8){ const k=S(-42,42,u+bo,4)*(1-liscio(4,6.2,Math.abs(v+16)+n+bo*.7)); y=k*(n*.45+n2*.16+1.5*Math.max(0,this.rum(u/1.6+50,v/1.6+20)-.62)); r=k*.8; } // 2 sassaia: i massi li mette sasso()
    else if(v<8){ // 3 gradoni: quattro salti di roccia, poi il lastrone per scendere
      const k=1-liscio(4.2,5.8,Math.abs(v)+n*1.2+bo*.6); if(k>0&&u>-44&&u<44){ const q=u+n*1.1+v*.09; for(const [a,g] of GRADONI) y+=g*liscio(a,a+.16,q); y+=liscio(-28,16,q)*.4; y*=1-clamp((u-20)/8.5,0,1); y=k*(y+(fine?n2*.1:0)); r=k*S(-31,30,u,2); } }
    else if(v<24.5){ // 4 canyon: gola stretta che serpeggia, col fondo storto e un salto a metà
      const t=v-16-1.5*Math.sin(u/7.5),d=Math.abs(t),k=S(-28,28,u,13); if(k>0){ const m=1-liscio(6.6,8.4,Math.abs(v-16)); y=m*k*(-2.5*(1-liscio(1.35,3.9,d+n*.5))+.55*Math.exp(-(((d-4.7)/1.1)**2))+(d<3?t*.2*Math.sin(u/5.5):0)+.75*liscio(-.1,.08,u+n*.8)*(1-liscio(8,15,u))*(1-liscio(1.6,3,d))+n*.4+n2*.12); r=m*liscio(0,.25,k); } }
    else { // 5 parete: lastrone a 39 gradi, crinale, discesa a 28
      const k=1-liscio(4.4,6.4,Math.abs(v-32)+n+bo*.6); if(k>0){ const e=u+n*.5,q=e<-6?(e+14.5)*.81:e>4?6.88-(e-4)*.53:6.88; if(q>0){ y=k*(Math.min(q,6.88)*(1-.05*Math.cos(v/2.2))+n*.16+n2*.1); } r=k*S(-15,16.5,u,2); } }
    this.rocca=r*this.inZona; return h+y; }
  // Pesi dei fondi nel punto dell'ultima chiamata a suolo(): [prato, sterrato, roccia, fango, asfalto]
  pesi(x,z,out=[0,0,0,0,0]){
    const bordo=(this.rum(x*1.3,z*1.3)-.5)*.7,str=this.vc<0?0:1-liscio(-.25,.45,this.vd-this.vw+bordo*(this.vc===2?1:.25)); let as=this.vc>=0&&this.vc<2?str:0,st=this.vc===2?str:0; if(this.inGar>0) as=Math.max(as,liscio(.9,.985,this.inGar)); const pr=st*Math.exp(-((this.vd/.3)**2))*.55*(1-this.rov||0); st-=pr>0?pr:0;
    if(this.vc>=0&&this.vc<2) st=(1-as)*(1-liscio(.4,1.6,this.vd-this.vw+bordo)); const g=this.classe(x,z,3),r4=this.classe(x,z,4),lib=Math.max(0,1-as-st);
    let ro=lib*clamp(liscio(.72,1.05,this.pend+bordo*.4)+liscio(.35,.75,r4+bordo*.5),0,1),gh=lib*clamp(liscio(.3,.7,g+bordo*.5),0,1)*(1-ro); if(this.fd<8) gh=Math.max(gh,(1-as)*(1-liscio(0,1.2,this.fd-this.fw))); if(this.inCampo>0) gh=Math.max(gh,this.inCampo*liscio(.35,.6,this.rum(x/7,z/7)+.12)); if(this.inZona>0){ const e=liscio(.3,.7,this.rocca+bordo*.5)*Math.min(1,this.rocca*3); ro=Math.max(ro*(1-this.inZona),e*lib); gh=Math.max(gh,lib*this.inZona*liscio(.3,.6,this.rum(x/9,z/9)+.1))*(1-e); }
    const fa=this.fango*(1-as); this.gh=gh/Math.max(.001,st+gh); st=Math.min(1,st+gh)*(1-fa); ro*=1-fa; out[1]=st; out[2]=ro*(1-gh); out[3]=fa; out[4]=as; out[0]=Math.max(0,1-st-out[2]-fa-as);
    if(this.usura>0){ const e=out[0]*this.usura; out[0]-=e; out[1]+=e; const m=this.melma; out[3]+=(out[0]+out[1])*m; out[0]*=1-m; out[1]*=1-m; } return out; }
  // Fondi visti da lontano: solo pendenza e carta del suolo, senza strade
  pesiLontani(x,z,out){ const p=this.griglia2(this.P,x,z),n=(this.rum(x/37,z/37)-.5)*.5,ro=clamp(liscio(.72,1.05,p+n*.5)+liscio(.35,.75,this.classe(x,z,4)+n*.6),0,1),gh=liscio(.3,.7,this.classe(x,z,3)+n*.6)*(1-ro); this.gh=1; out[1]=gh; out[2]=ro; out[3]=out[4]=0; out[0]=1-gh-ro; return out; }
  // Sassi piccoli che le ruote scavalcano: uno al più per cella di 3 m
  sasso(i,j){ const k=i*8192+j; let s=this.cs.get(k); if(s!==undefined)return s; s=null; const x=(i+.2+.6*this.caso(i,j,1))*3,z=(j+.2+.6*this.caso(i,j,2))*3,c=this.caso(i,j,3); if(Math.abs(x)<this.w/2-20&&Math.abs(z)<this.w/2-20&&c<.62){
      const g0=this.grezzo; this.grezzo=this.nudo=true; const y=this.suolo(x,z),p=this.pesi(x,z); this.grezzo=g0; this.nudo=false; const cu=x-this.campo.x,cv=z-this.campo.z,pietre=cu>8&&cu<42&&cv>8.5&&cv<16,zu=x-this.zona.x,zv=z-this.zona.z,massi=this.inZona>.9?(Math.abs(zv+16)<4.6&&Math.abs(zu)<41?1:Math.abs(zv-16-1.5*Math.sin(zu/7.5))<1.9&&Math.abs(zu)<33?2:0):0,pr=massi?(massi===1?.86:.5):this.inZona>.3?(this.rocca>.2?0:.03):pietre?.62:this.inCampo>.3?0:this.vc===2&&this.vd<this.vw+.3?.05+.12*(this.rov||0):p[0]*.05+p[1]*.3+p[2]*.42; if(c<pr&&p[4]<.1&&this.acqua<y+1){ const g=this.caso(i,j,4),str=this.vc===2&&this.vd<this.vw+.3; const r=massi===1?lerp(.5,.8,clamp((zu+40)/80,0,1))+.5*g:massi?.34+.42*g:str?.13+.16*g:pietre?.35+.4*g:.22+.62*g*g,a=r*(str?.34+.2*this.caso(i,j,5):(massi===1?.55:.42)+.3*this.caso(i,j,5)); s={x,z,y:y-a*(massi?.05:.18),r,a,g:this.caso(i,j,6)*6.28,i,j,vx:0,vz:0,m:5400*r*r*a,fisso:massi>0&&r>.6||!str&&this.caso(i,j,7)>.62}; if(this.sol&&!this.inverno&&this.sol.leggi(x,z)&&this.sol.d<-.3) s=null; /* portato via scavando */ } }
    if(this.cs.size>40000){ for(const [q,v] of this.cs) if(!v||!v.mosso) this.cs.delete(q); } this.cs.set(k,s); return s; }
  // Scavando in x,z le pietre lì attorno finiscono nella benna; un masso o un albero grosso fermano lo scavo
  sradica(x,z,r){ const via=[]; for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){ const k=(Math.floor(x/3)+b)*8192+Math.floor(z/3)+a,s=this.cs.get(k); if(s&&Math.hypot(s.x-x,s.z-z)<r+s.r*.5&&s.r<.62){ this.cs.set(k,null); (this.tolti||(this.tolti=[])).push([k,s,s.r,s.a]); s.r=s.a=.001; s.va=false; const q=this.mossi.indexOf(s); if(q>=0) this.mossi.splice(q,1); via.push(s); } } return via; }
  rimetti(){ const L=this.tolti||[]; for(const [k,s,r,a] of L){ s.r=r; s.a=a; this.cs.set(k,s); } this.tolti=[]; return L.map(l=>l[1]); }
  // Un sasso spinto da una ruota o dal fondo scocca. Fx,Fz: spinta in newton; Fy: quanto è premuto a terra. Resta fermo finché attrito e terra che lo incastra lo reggono.
  spingi(s,Fx,Fy,Fz,dt){ const F=Math.hypot(Fx,Fz),R=.52*(s.m*9.81+Math.max(0,Fy))+(s.fisso&&!s.mosso?26000:3200)*s.a*s.r; if(F<R&&Math.hypot(s.vx,s.vz)<.05)return; const k=dt/s.m*Math.max(0,1-R/F),l=Math.hypot(s.vx+=Fx*k,s.vz+=Fz*k); if(l>5){ s.vx*=5/l; s.vz*=5/l; } if(!s.va){ s.va=true; this.mossi.push(s); } }
  // I sassi smossi strisciano finché l'attrito li ferma; scivolano più volentieri verso valle. Ognuno resta nella sua cella di 3 m.
  rotola(dt){ const L=this.mossi; for(let q=L.length;q--;){ const s=L[q],v=Math.hypot(s.vx,s.vz); const e=.3,g0=this.grezzo; const nx=s.x+s.vx*dt,nz=s.z+s.vz*dt; s.x=clamp(nx,s.i*3+.02,s.i*3+2.98); s.z=clamp(nz,s.j*3+.02,s.j*3+2.98); if(s.x!==nx)s.vx=0; if(s.z!==nz)s.vz=0; const px=this.suolo(s.x+e,s.z)-this.suolo(s.x-e,s.z),pz=this.suolo(s.x,s.z+e)-this.suolo(s.x,s.z-e); s.y=this.suolo(s.x,s.z)-s.a*.12; s.g+=v*dt/s.r*.6; s.mosso=true; s.ridisegna=true; s.vx-=px/(2*e)*9.8*dt; s.vz-=pz/(2*e)*9.8*dt; const l=Math.hypot(s.vx,s.vz),f=Math.max(0,l-6.4*dt); if(f<.03||l<1e-6){ s.vx=s.vz=0; s.va=false; L.splice(q,1); } else { s.vx*=f/l; s.vz*=f/l; } } }
  // Quota per le ruote: suolo più sassi. Lascia in this.tocca il sasso che regge il punto
  quota(x,z){ let m=-1e9,t=null; const i=Math.floor(x/3),j=Math.floor(z/3),fx=x/3-i,fz=z/3-j; for(let a=fz<.3?-1:0;a<=(fz>.7?1:0);a++)for(let b=fx<.3?-1:0;b<=(fx>.7?1:0);b++){ const s=this.sasso(i+b,j+a); if(s){ const d=((x-s.x)**2+(z-s.z)**2)/(s.r*s.r); if(d<1){ const y=s.y+s.a*Math.sqrt(1-d); if(y>m){ m=y; t=s; } } } } if(this.massi){ const y=this.masso(x,z); if(y>m){ m=y; t=null; } } const h=this.suolo(x,z); for(const o of this.caduti){ const a=x-o.x,b=z-o.z; if(Math.abs(a)>13||Math.abs(b)>13)continue; const u=a*o.c+b*o.s; if(u<.2||u>o.l)continue; const r=o.r*(1.05-.8*u/o.l),v=(b*o.c-a*o.s)/r; if(v*v<1){ const y=h+r*(.7+Math.sqrt(1-v*v)); if(y>m){ m=y; t=null; } } } this.piano=false; if(this.pianale){ const y=this.pianale.piano(x,z); if(y>m&&y>h){ this.piano=true; this.tocca=null; return y; } } this.tocca=m>h?t:null; return Math.max(m,h); }
  // I massi fino a 1,3 m di raggio: chi ha ruote abbastanza grandi (T.massi) ci sale sopra, gli altri ci sbattono
  sormonta(o){ return !!this.massi&&o.t===2&&o.r<1.3; }
  masso(x,z){ let m=-1e9; const i=Math.floor(x/8),j=Math.floor(z/8),fx=x/8-i,fz=z/8-j; for(let a=fz<.18?-1:0;a<=(fz>.82?1:0);a++)for(let b=fx<.18?-1:0;b<=(fx>.82?1:0);b++){ const o=this.oggetto(i+b,j+a); if(o&&this.sormonta(o)){ const R=o.r*1.03,d=((x-o.x)**2+(z-o.z)**2)/(R*R); if(d<1) m=Math.max(m,o.y+o.r*(.35+.88*Math.sqrt(1-d))); } } return m; }
  // Alberi, massi e cespugli: celle di 8 m. t: 0 abete, 1 larice, 2 masso, 3 cespuglio
  oggetto(i,j){ const k=i*8192+j; let o=this.co.get(k); if(o!==undefined)return o; o=null; const x=(i+.12+.76*this.caso(i,j,11))*8,z=(j+.12+.76*this.caso(i,j,12))*8,c=this.caso(i,j,13); if(Math.abs(x)<this.w/2-20&&Math.abs(z)<this.w/2-20){
      const b=this.classe(x,z,1),q=this.classe(x,z,2),g=this.classe(x,z,3)+this.classe(x,z,4),pr=b*.86+q*.62+g*.16+.018; if(c<pr){ const g0=this.grezzo; this.grezzo=this.nudo=true; const y=this.suolo(x,z); this.grezzo=g0; this.nudo=false; const cu=Math.abs(x-this.campo.x)-this.campo.a,cv=Math.abs(z-this.campo.z)-this.campo.b,libero=(this.vc<0||this.vd>this.vw+2.1)&&this.fd>this.fw+1.5&&this.acqua<y&&Math.max(cu,cv)>5&&this.inZona<.6&&this.inGar<.2&&!this.inMuro(x,z,3); if(libero){
          const s=this.caso(i,j,14),e=this.caso(i,j,15); let t; if(g>.5) t=2; else if(q>b&&c<q*.62) t=e<.16&&y<2050?1:3; else if(b>.2) t=e<liscio(1250,1900,y)*.8+.1?1:0; else t=y<1950&&e<.5?1:e<.75?2:3; if(this.pend>1.25&&t<2) t=2;
          o=t<2?{t,x,z,y:y-.15,r:.2+.16*s,s:.62+.62*s,g:e*6.28}:t===2?{t,x,z,y:y-.25,r:.7+1.1*s*s,s:1,g:e*6.28}:{t,x,z,y:y-.1,r:0,s:.6+.7*s,g:e*6.28}; } } }
    if(o){ o.k=k; const g=this.abbattuti.get(k); if(g!==undefined&&o.t<2){ const g0=this.grezzo; o.giu=g; o.r0=o.r; o.r=0; this.grezzo=true; this.aTerra(o); this.grezzo=g0; o.ang=o.fine; if(!this.caduti.some(c=>c.k===k)) this.sdraia(o); } }
    if(this.co.size>120000)this.co.clear(); this.co.set(k,o); return o; }
  // Edifici come rettangoli; i forti sono cinte di mura con varchi, lasciate aperte dove passa la strada
  muri(){ this.edifici=[]; this.bm=new Map(); const metti=e=>{ e.c=Math.cos(e.a); e.s=Math.sin(e.a); e.R=Math.hypot(e.l,e.p)/2; this.vicino(e.x,e.z); if(this.vc>=0&&this.vd<this.vw+Math.min(e.l,e.p)/2+.9)return; let a=1e9,b=-1e9; for(const u of [-1,0,1])for(const v of [-1,0,1]){ const h=this.suolo(e.x+(u*e.l*e.c-v*e.p*e.s)/2,e.z+(u*e.l*e.s+v*e.p*e.c)/2,false); a=Math.min(a,h); b=Math.max(b,h); if(this.vc>=0&&this.vd<this.vw+.6&&!e.casa&&!e.gar)return; } e.y=a-.5; e.h+=b-a+.5; const k=this.edifici.push(e)-1,R=e.R+4; for(let i=Math.floor((e.x-R)/32);i<=(e.x+R)/32;i++)for(let j=Math.floor((e.z-R)/32);j<=(e.z+R)/32;j++){ const q=i*8192+j; (this.bm.get(q)||this.bm.set(q,[]).get(q)).push(k); } };
    { const g=this.garage,q=Math.PI/2,W=g.w/2,M=(u,v,l,p,a,h)=>{ const [x,z]=g.punto(u,v); metti({x,z,l,p,a:g.a+a,h,f:3,gar:true}); }; M(g.dietro,0,g.w+.3,.3,q,5.3); for(const s of [-1,1]) M((g.dietro+g.davanti)/2,s*W,g.davanti-g.dietro,.3,0,5.5); for(const v of g.pilastri) M(g.davanti-.3,v,.36,.36,0,5.9); for(const s of [-1,1]) M(g.lav.u,g.lav.v+s*g.lav.p/2,g.lav.l,.2,0,2.4); }
    for(const [x,z,l,p,a,h,f] of this.Z.case){ if(!f||l*p<600){ metti({x,z,l,p,a,h,f,casa:!f}); continue; } const c=Math.cos(a),s=Math.sin(a); for(const [m,lato,d,g] of [[l,0,p/2,0],[l,0,-p/2,0],[p,1,l/2,Math.PI/2],[p,1,-l/2,Math.PI/2]]){ const n=Math.max(3,Math.round(m/9)),q=m/n; for(let i=0;i<n;i++){ if(i===n>>1||(i*7+(lato+1)*3+(d>0?2:0))%11===0) continue; const t=(i+.5)*q-m/2,u=lato?d:t,v=lato?t:d; metti({x:x+u*c-v*s,z:z+u*s+v*c,l:q+.02,p:2.2,a:a+g,h:4.2+((i*5+lato*3)%4)*.55,f:1}); } }
      const n=Math.max(1,Math.floor(l/38)); for(let i=0;i<n;i++) metti({x:x+((i+.5)/n-.5)*l*.8*c,z:z+((i+.5)/n-.5)*l*.8*s,l:Math.min(24,l/n*.55),p:9,a,h:6,f:2}); } }
  inMuro(x,z,m){ for(const k of this.bm.get(Math.floor(x/32)*8192+Math.floor(z/32))||[]){ const e=this.edifici[k],u=(x-e.x)*e.c+(z-e.z)*e.s,v=-(x-e.x)*e.s+(z-e.z)*e.c; if(Math.abs(u)<e.l/2+m&&Math.abs(v)<e.p/2+m)return e; } return null; }
  ostacoli(x,z,R,out=[],siepi){ out.length=0; if(siepi) siepi.length=0; for(let i=Math.floor((x-R)/8);i<=(x+R)/8;i++)for(let j=Math.floor((z-R)/8);j<=(z+R)/8;j++){ const o=this.oggetto(i,j); if(!o)continue; if(o.t===3){ if(siepi&&(o.x-x)**2+(o.z-z)**2<R*R) siepi.push(o); } else if(o.r&&(o.x-x)**2+(o.z-z)**2<(R+o.r)**2) out.push(o); } return out; }
}
if(typeof module!=='undefined') module.exports={Terreno,FONDI,PASSAGGI,clamp,lerp,liscio,pressa}; else Object.assign(self,{Terreno,FONDI,PASSAGGI,clamp,lerp,liscio,pressa});
