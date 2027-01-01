// Il carrello portamezzi: due assi, pianale da 5 metri, rampe dietro. Corpo rigido a sé, tenuto al mezzo solo dalla sfera del gancio.
// Riferimento: x avanti, y su, z destra, zero a terra fra i due assi. Da fermo o sganciato è un pianale fisso su cui si sale; si muove solo dietro al mezzo che guidi.
'use strict';
{
const CAR={ m:760, I:[620,2900,2500], cm:[.32,.52], R:.33, hub:.33, assi:[.42,-.42], c:1.96, k:76000, sm:4300, timone:[4.4,.55], alto:.78, davanti:2.8, dietro:-2.2, rampa:2.3, largo:1.2, orma:.11, argano:[2.58,1.13],
  punti:[[4.1,.38,0],[2.8,.56,-1.15],[2.8,.56,1.15],[-2.2,.52,-1.15],[-2.2,.52,1.15],[.9,.45,0],[-.9,.45,0],[2.8,1.05,-1.15],[2.8,1.05,1.15],[-2.2,.84,-1.2],[-2.2,.84,1.2]] };
const pq=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]], dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], norma=a=>{ const l=Math.hypot(...a)||1; return [a[0]/l,a[1]/l,a[2]/l]; };
const G=9.81;
class Carrello{
  constructor(T){ this.T=T; this.x=this.y=this.z=0; this.q=[0,0,0,1]; this.traino=null; this.carico=null; this.fermo=true; this.freno=0; this.cede=0; this.r=[0,1,2,3].map(()=>({c:0,giro:0,ey:0,N:0,n:[0,1,0],fondo:0,P:[0,0,0]})); this.ing=[2.5,1.2,-.3]; this.pes=[0,0,0,0,0]; this.fondi=[0,0]; this.peso(); this.zero(); }
  zero(){ this.vx=this.vy=this.vz=this.wx=this.wy=this.wz=0; this.vF=0; this.spinta=0; }
  assi(){ Fisica.assi(this); }
  // punto del carrello (coordinate proprie) rispetto al baricentro, negli assi del mondo
  braccio(x,y,z){ const {f,u,d,cm}=this; x-=cm[0]; y-=cm[1]; z-=cm[2]; return [f[0]*x+u[0]*y+d[0]*z,f[1]*x+u[1]*y+d[1]*z,f[2]*x+u[2]*y+d[2]*z]; }
  punto(x,y,z){ const b=this.braccio(x,y,z); return [this.x+b[0],this.y+b[1],this.z+b[2]]; }
  get occhione(){ return this.punto(CAR.timone[0],CAR.timone[1],0); }
  get dir(){ return Math.atan2(this.f[2],this.f[0]); }
  // massa, baricentro e inerzia con quello che c'è sopra
  peso(){ const k=this.carico,V=k&&Fisica.AUTO[k.k],o=this.cm?this.punto(0,0,0):null; this.m=CAR.m+(V?V.m:0); this.cm=V?[0,1,2].map(i=>(CAR.m*(CAR.cm[i]||0)+V.m*k.p[i])/this.m):[...CAR.cm,0]; const I=[...CAR.I]; for(const [m,p,J] of [[CAR.m,[...CAR.cm,0],[0,0,0]],...(V?[[V.m,k.p,V.I]]:[])]){ const a=p.map((v,i)=>v-this.cm[i]); I[0]+=J[0]+m*(a[1]**2+a[2]**2); I[1]+=J[1]+m*(a[0]**2+a[2]**2); I[2]+=J[2]+m*(a[0]**2+a[1]**2); } this.I=I; if(o){ const b=this.braccio(0,0,0); this.x=o[0]-b[0]; this.y=o[1]-b[1]; this.z=o[2]-b[2]; } }
  carica(k,S){ const o=this.punto(0,0,0),r=[S.x-o[0],S.y-o[1],S.z-o[2]],q=this.q; this.carico={k,p:[dot(r,this.f),dot(r,this.u),dot(r,this.d)],q:pq([-q[0],-q[1],-q[2],q[3]],S.q)}; this.peso(); this.appoggia(); }
  scarica(){ this.carico=null; this.peso(); this.appoggia(); }
  porta(S){ const k=this.carico,p=this.punto(...k.p); [S.x,S.y,S.z]=p; S.q=pq(this.q,k.q); S.vx=S.vy=S.vz=S.wx=S.wy=S.wz=0; Fisica.assi(S); }
  // Mette il carrello dietro a un gancio, col timone in direzione a, appoggiato al terreno
  disponi(hx,hy,hz,a){ const f0=this.fermo; this.fermo=false; const T=this.T,c=Math.cos(a),s=Math.sin(a),[tx,ty]=CAR.timone,X=hx-c*tx,Z=hz-s*tx,h=l=>(T.quota(X+c*.42-s*l,Z+s*.42+c*l)+T.quota(X-c*.42-s*l,Z-s*.42+c*l))/2,L=h(-1),R=h(1),ro=Math.atan2(R-L,2),be=Math.asin(clamp((hy-(L+R)/2-ty)/tx,-.7,.7)); this.q=pq(pq([0,Math.sin(-a/2),0,Math.cos(a/2)],[0,0,Math.sin(be/2),Math.cos(be/2)]),[-Math.sin(ro/2),0,0,Math.cos(ro/2)]); this.assi(); const b=this.braccio(tx,ty,0); this.x=hx-b[0]; this.y=hy-b[1]; this.z=hz-b[2]; this.fermo=f0; this.zero(); this.appoggia(); }
  aTerra(x,z,a){ const T=this.T,[tx,ty]=CAR.timone,f=this.fermo; this.fermo=false; const g=T.quota(x+Math.cos(a)*tx,z+Math.sin(a)*tx),b=(T.quota(x+Math.cos(a)*.4,z+Math.sin(a)*.4)+T.quota(x-Math.cos(a)*.4,z-Math.sin(a)*.4))/2; this.disponi(x+Math.cos(a)*tx,clamp(b,g-.1,g+.5)+ty,z+Math.sin(a)*tx,a); this.fermo=f; this.appoggia(); }
  ferma(){ this.fermo=true; this.zero(); this.appoggia(); }
  parti(){ this.fermo=false; this.zero(); this.nuovo=.5; }
  // ---- pianale fisso: quota sotto x,z, o niente. Rampe giù solo se è vuoto
  appoggia(){ if(!this.f)return; const D=this.f[0]*this.d[2]-this.f[2]*this.d[0]; this.det=D; const o=this.pia=this.punto(0,CAR.alto,0); const f0=this.fermo; this.fermo=false; this.fondi=[-1,1].map(l=>{ const s=CAR.dietro-CAR.rampa,t=l*.78; return this.T.quota(o[0]+this.f[0]*s+this.d[0]*t,o[2]+this.f[2]*s+this.d[2]*t)+.01; }); this.fermo=f0; }
  piano(x,z){ const {f,d,pia,det}=this; if(!pia||!this.fermo||this.u[1]<.6)return -1e9; const a=x-pia[0],b=z-pia[2]; if(a*a+b*b>32)return -1e9; const s=(a*d[2]-b*d[0])/det,t=(f[0]*b-f[2]*a)/det,at=Math.abs(t); if(at>CAR.largo+.04||s>CAR.davanti)return -1e9; const y=q=>pia[1]+f[1]*q+d[1]*t; if(s>=CAR.dietro) return y(s)+(s>CAR.davanti-.12?.3:at>CAR.largo-.03?.07:0); if(this.carico||at<.36||s<CAR.dietro-CAR.rampa)return -1e9; return lerp(y(CAR.dietro),this.fondi[t>0?1:0],(CAR.dietro-s)/CAR.rampa); }
  // il mezzo S è tutto sul pianale?
  sopra(S){ if(!this.pia||!this.fermo||this.u[1]<.6)return false; return S.r.every(w=>{ const a=w.P[0]-this.pia[0],b=w.P[2]-this.pia[2],s=(a*this.d[2]-b*this.d[0])/this.det,t=(this.f[0]*b-this.f[2]*a)/this.det; return s>CAR.dietro-.12&&s<CAR.davanti&&Math.abs(t)<CAR.largo&&w.P[1]>this.pia[1]+this.f[1]*s-.1; }); }
  // ---- 120 volte al secondo: cosa c'è sotto le ruote e intorno
  prepara(DT){ const T=this.T,pi=T.pianale; T.pianale=null; /* non sale sull'altro carrello: ci sbatte contro */ this.assi(); const {f,u,d}=this; this.nuovo=Math.max(0,(this.nuovo||0)-DT);
    this.r.forEach((w,i)=>{ const b=this.braccio(CAR.assi[i>>1],CAR.hub,(i&1?1:-1)*CAR.c/2); w.b=b; const P=w.P=[this.x+b[0],this.y+b[1],this.z+b[2]],R=CAR.R; let top=-1e9; const H=[]; for(const a of [-1,-.6,-.25,0,.25,.6,1]){ const s=Math.sin(a)*R,c=Math.cos(a)*R,h=T.quota(P[0]+f[0]*s,P[2]+f[2]*s)+c-f[1]*s; H.push([a,h]); if(h>top)top=h; }
      // la gomma appoggia dove il profilo del terreno la tocca per primo; con due appoggi la spinta è in mezzo
      let sa=0,ca=0; for(const [a,h] of H){ const p=Math.exp((h-top)/.012); sa+=p*Math.sin(a); ca+=p*Math.cos(a); } { const l=Math.hypot(sa,ca); sa/=l; ca/=l; } const g=(T.suolo(P[0]+d[0]*.15,P[2]+d[2]*.15)-T.suolo(P[0]-d[0]*.15,P[2]-d[2]*.15))/.3; w.n=norma([u[0]*ca-f[0]*sa-d[0]*(g-d[1]),u[1]*ca-f[1]*sa,u[2]*ca-f[2]*sa-d[2]*(g-d[1])]);
      T.suolo(P[0],P[2]); T.pesi(P[0],P[2],this.pes); const ba=T.bagna||0; let mu=0,rr=0,mo=0,q=0; this.pes.forEach((p,k)=>{ mu+=p*FONDI[k].mu*(1-.2*ba); rr+=p*FONDI[k].rr; mo+=p*FONDI[k].molle; if(p>q){ q=p; w.fondo=k; } }); if(T.inverno&&T.neve>.01){ mu=lerp(.32,.11,T.ghia); mo=0; rr=.02+.5*T.neve*(1-pressa(T.batt)); } w.mu=mu*.95; w.af=mo*.05+(T.melma||0)*.02; w.rr=rr+w.af*1.5+(w.comp||0); w.c=(top-w.af-P[1])*w.n[1]; w.acqua=Math.max(0,T.acqua-(P[1]-R)); if(w.acqua) w.rr+=w.acqua*.12; });
    // telaio contro terreno, alberi, muri e mezzi fermi
    const C=this.C=[]; for(const p of [...CAR.punti,...(this.carico?[[.3,2.25,-.8],[.3,2.25,.8]]:[])]){ const b=this.braccio(...p),h=T.quota(this.x+b[0],this.z+b[2]),y=this.y+b[1]; if(h>y-.03){ const e=.3,X=this.x+b[0],Z=this.z+b[2]; C.push({b,n:norma([T.suolo(X-e,Z)-T.suolo(X+e,Z),2*e,T.suolo(X,Z-e)-T.suolo(X,Z+e)]),D:Math.min(.3,h-y),k:90000,mu:.45}); } }
    if(this.u[1]>.4){ const m=T.mezzi; T.mezzi=[...m||[],...(T.carri||[]).filter(c=>c!==this&&c.fermo&&c.f)]; Fisica.ostacoli(this,this.ing,T,C); T.mezzi=m; } T.pianale=pi; }
  // ---- 600 volte al secondo: h posizione del gancio, hv velocità, ft verso del mezzo. Restituisce la forza sul mezzo
  sotto(dt,hx,hy,hz,hv,ft){ this.assi(); const {f,u,d}=this; let Fx=0,Fy=-this.m*G,Fz=0,Mx=0,My=0,Mz=0; const app=(b,x,y,z)=>{ Fx+=x; Fy+=y; Fz+=z; Mx+=b[1]*z-b[2]*y; My+=b[2]*x-b[0]*z; Mz+=b[0]*y-b[1]*x; }, vel=b=>[this.vx+this.wy*b[2]-this.wz*b[1],this.vy+this.wz*b[0]-this.wx*b[2],this.vz+this.wx*b[1]-this.wy*b[0]];
    // sfera del gancio: rigida, libera di girare; subito dopo l'aggancio prende presa piano
    const o=this.braccio(CAR.timone[0],CAR.timone[1],0),vo=vel(o),s=1-.9*Math.min(1,this.nuovo/.5),J=[0,1,2].map(i=>clamp(s*420000*([hx,hy,hz][i]-[this.x,this.y,this.z][i]-o[i])+7000*(hv[i]-vo[i]),-160000,160000)); app(o,...J);
    // freno a repulsione: quando il carrello spinge sul mezzo, il timone rientra e frena le sue ruote
    this.spinta+=(-dot(J,f)-this.spinta)*Math.min(1,dt*12); const vf=this.vx*f[0]+this.vy*f[1]+this.vz*f[2]; this.freno=vf>.4?Math.max(0,this.spinta-350)*1.1:0;
    // timone contro il mezzo: oltre 75 gradi il carrello si chiude a libro
    const a=Math.atan2(f[0]*ft[2]-f[2]*ft[0],f[0]*ft[0]+f[2]*ft[2]),ec=Math.abs(a)-1.3; let Mt=0; if(ec>0) Mt=-Math.sign(a)*ec*90000-this.wy*1500; My+=Mt;
    for(const w of this.r){ const b=[w.b[0]-w.n[0]*CAR.R,w.b[1]-w.n[1]*CAR.R,w.b[2]-w.n[2]*CAR.R],v=vel(b),vn=dot(v,w.n); w.c-=vn*dt; const N=w.N=w.c>0?clamp(CAR.k*w.c+Math.max(0,w.c-.12)*7e5-CAR.sm*vn,0,60000):0; if(!N){ w.ey=0; continue; } const S=norma(cross(f,w.n)),t=cross(w.n,S),vx=dot(v,t),vy=dot(v,S); const K=26*N+8000,m=w.mu*N; w.ey=(w.ey+vy*dt)/(1+dt*Math.abs(vx)/.3); const l=m/K; w.ey=clamp(w.ey,-l,l); const Fs=-K*w.ey-clamp(vy*260,-m*.12,m*.12),fr=Math.min(m*.85,this.freno/4),Fl=-(w.rr*N+fr)*clamp(vx*2,-1,1); app(b,w.n[0]*N+t[0]*Fl+S[0]*Fs,w.n[1]*N+t[1]*Fl+S[1]*Fs,w.n[2]*N+t[2]*Fl+S[2]*Fs); w.giro+=(fr>m*.84?0:vx/CAR.R)*dt; w.vx=vx; }
    for(const k of this.C){ let v=vel(k.b); if(k.corpo){ const c=k.corpo; v=[v[0]-c.vx,v[1]-c.vy,v[2]-c.vz]; } const vn=dot(v,k.n); k.D-=vn*dt; if(k.D<=0)continue; const N=clamp(k.k*k.D-(vn<0?4200:900)*vn,0,90000),t=[v[0]-k.n[0]*vn,v[1]-k.n[1]*vn,v[2]-k.n[2]*vn],l=Math.hypot(...t),A=Math.min(k.mu*N,l*2200)/(l||1),q=[0,1,2].map(i=>k.n[i]*N-t[i]*A); app(k.b,...q); if(k.corpo) Fisica.spingi(k.corpo,[this.x+k.b[0],this.y+k.b[1],this.z+k.b[2]],q,dt); }
    this.vx+=dt*Fx/this.m; this.vy+=dt*Fy/this.m; this.vz+=dt*Fz/this.m; this.x+=this.vx*dt; this.y+=this.vy*dt; this.z+=this.vz*dt; const I=this.I,w=[this.wx,this.wy,this.wz],wb=[dot(w,f),dot(w,u),dot(w,d)],M=[Mx,My,Mz],Mb=[dot(M,f),dot(M,u),dot(M,d)]; const a0=wb[0]+dt*(Mb[0]-(I[2]-I[1])*wb[1]*wb[2])/I[0],a1=wb[1]+dt*(Mb[1]-(I[0]-I[2])*wb[2]*wb[0])/I[1],a2=wb[2]+dt*(Mb[2]-(I[1]-I[0])*wb[0]*wb[1])/I[2]; this.wx=f[0]*a0+u[0]*a1+d[0]*a2; this.wy=f[1]*a0+u[1]*a1+d[1]*a2; this.wz=f[2]*a0+u[2]*a1+d[2]*a2;
    const Q=this.q,h=dt/2,[x,y,z,g]=Q; Q[0]+=h*(this.wx*g+this.wy*z-this.wz*y); Q[1]+=h*(this.wy*g+this.wz*x-this.wx*z); Q[2]+=h*(this.wz*g+this.wx*y-this.wy*x); Q[3]+=h*(-this.wx*x-this.wy*y-this.wz*z); const l=Math.hypot(...Q); for(let i=0;i<4;i++)Q[i]/=l; this.vF=vf; this.tiro=J;
    return [-J[0],-J[1],-J[2],-Mt]; }
  // le sue ruote scavano come le altre
  segna(DT){ const T=this.T; if(!T.sol)return; const V=Math.hypot(this.vx,this.vz); for(const w of this.r){ if(w.N<200||V<.06){ w.comp=0; continue; } w.sv_=(w.sv_||0)+V*DT; if(w.sv_<.06)continue; const via=Math.min(.3,w.sv_); w.sv_=0; const [x,,z]=w.P; if(T.quota(x,z)-T.suolo(x,z)>.02){ w.comp=0; continue; } T.pesi(x,z,this.pes); T.sol.ar=T.argilla(x,z); const l=Math.hypot(this.f[0],this.f[2])||1,p=280*Math.pow(w.N/4500,.35),dz=T.sol.premi(x,z,this.f[0]/l,this.f[2]/l,CAR.orma,via,0,1,p,this.pes,T.umido(x,z)); w.comp=Math.min(.1,CAR.orma*2.2*p*1000*dz/(1.7*w.N)); } }
  testo(){ return {x:this.x,y:this.y,z:this.z,q:this.q,t:this.traino,k:this.carico}; }
}
// ---- il modello
function creaCarrello(env,tinta='#e2a11b',argano=false){ const {G,S,sporco,V3,std,fango,agg,cubo,estr}=officina(env,.42,.9); const mT=fango(std(tinta,.5,.2)),mP=fango(std('#8f959a',.6,.4)),mN=fango(std('#17181a',.9,.05)),mM=std('#b9bdc1',.35,.8),mR=std('#8e0f12',.35,.1,{emissive:'#ff1408',emissiveIntensity:.15}),mA=std('#e2721a',.35,.1),L=CAR.largo,A=CAR.alto,D=CAR.davanti,B=CAR.dietro,C=(D+B)/2,U=D-B;
  // pianale di doghe, longheroni, traverse, sponda davanti
  for(let i=0;i<5;i++) cubo(U-.02,.035,.44,mP,C,A-.02,-.92+i*.46); for(const s of [-1,1]){ cubo(U,.13,.07,mT,C,A-.09,s*(L-.03)); cubo(U,.05,.05,mT,C,A+.045,s*(L-.01)); cubo(U-.1,.1,.07,mN,C,A-.1,s*.5); } for(let i=0;i<6;i++) cubo(.06,.08,2.3,mN,B+.15+i*.94,A-.1,0); cubo(.08,.3,2.36,mT,D-.04,A+.14,0); for(const z of [-.75,0,.75]) cubo(.09,.3,.06,mN,D-.03,A+.14,z);
  // timone a V, occhione, ruotino, cassetta
  for(const s of [-1,1]){ const o=cubo(1.72,.1,.07,mT,3.5,.62,s*.36); o.rotation.y=s*.44; o.rotation.z=-.03; } cubo(.5,.1,.12,mT,4.22,.57,0); const pa=agg(new THREE.SphereGeometry(.075,16,12),mN,4.4,.57,0); cubo(.3,.2,.5,mN,3.1,.76,0); const ruotino=new THREE.Group(); S.add(ruotino); cubo(.05,.62,.05,mM,3.95,.45,.14,ruotino); { const g=new THREE.CylinderGeometry(.1,.1,.06,16); g.rotateX(Math.PI/2); agg(g,mN,3.95,.1,.14,ruotino); }
  // parafanghi bassi fra ruote e pianale, luci, targa
  for(const s of [-1,1]){ cubo(1.62,.02,.24,mN,0,.71,s*.99); cubo(.05,.1,.26,mR,B-.02,A-.1,s*.98); cubo(.052,.1,.1,mA,B-.02,A-.1,s*.78); } cubo(.03,.11,.5,std('#f2f2ec',.5,.05),B-.02,A-.1,0);
  // ruote doppie in fila
  const gG=new THREE.LatheGeometry([[.19,-.08],[.22,-.1],[.3,-.1],[.325,-.07],[.33,0],[.325,.07],[.3,.1],[.22,.1],[.19,.08]].map(p=>new THREE.Vector2(...p)),30); gG.rotateX(Math.PI/2); const gC=new THREE.CylinderGeometry(.2,.2,.09,20); gC.rotateX(Math.PI/2); const ruote=[0,1,2,3].map(i=>{ const w=new THREE.Group(),l=i&1?1:-1; agg(gG,mN,0,0,0,w); agg(gC,mM,0,0,l*.02,w); for(let k=0;k<5;k++){ const a=k/5*6.283; cubo(.05,.05,.03,mN,Math.cos(a)*.12,Math.sin(a)*.12,l*.065,w); } w.position.set(CAR.assi[i>>1],CAR.hub,l*CAR.c/2); S.add(w); return w; });
  // rampe con pioli
  const rampe=[-1,1].map(s=>{ const p=new THREE.Group(); p.position.set(B,A-.01,s*.78); S.add(p); for(const z of [-.38,.38]) cubo(CAR.rampa,.07,.06,mT,-CAR.rampa/2,-.035,z,p); for(let i=0;i<10;i++) cubo(.09,.03,.76,mP,-.12-i*.225,-.015,0,p); return p; });
  // verricello elettrico su una colonnina davanti, col rullo guidacavo
  if(argano){ const [ax,ay]=CAR.argano; for(const s of [-1,1]){ cubo(.09,.36,.05,mT,ax+.12,A+.16,s*.24); cubo(.16,.17,.03,mN,ax+.1,ay,s*.17); } cubo(.16,.05,.56,mT,ax+.12,ay-.11,0); const t=new THREE.CylinderGeometry(.055,.055,.32,18); t.rotateX(Math.PI/2); agg(t,mM,ax+.1,ay,0); const f=new THREE.CylinderGeometry(.075,.075,.2,18); f.rotateX(Math.PI/2); agg(f,mN,ax+.1,ay,.29); agg(f.clone(),mN,ax+.1,ay,-.27); cubo(.03,.09,.3,mP,ax,ay,0); cubo(.24,.2,.3,mN,ax+.42,A+.02,.0); }
  // cinghie: si vedono solo col carico
  const cinghie=new THREE.Group(); S.add(cinghie); const mC=std('#e8541a',.7,0); for(const x of [B+.35,D-.4]) for(const s of [-1,1]){ const o=cubo(.045,.5,.012,mC,x,A+.2,s*1.02,cinghie); o.rotation.x=s*.5; }
  return {G,S,sporco,ruote,stop:v=>mR.emissiveIntensity=v?2.4:.15,posa(c,giu){ const p=c.punto(0,0,0); G.position.set(...p); G.quaternion.set(...c.q); ruote.forEach((w,i)=>{ w.position.y=CAR.hub+clamp(c.r[i].c,-.05,.13); w.rotation.z=-c.r[i].giro; }); ruotino.visible=c.fermo&&!c.traino; cinghie.visible=!!c.carico; rampe.forEach((r,i)=>{ let a=-1.42; if(giu){ const s=CAR.dietro,t=(i?1:-1)*.78,y=c.pia[1]+c.f[1]*s+c.d[1]*t; a=Math.asin(clamp((y-c.fondi[i])/CAR.rampa,-.6,.9))-Math.asin(clamp(-c.f[1],-1,1)); } r.rotation.z+=(a-r.rotation.z)*.12; }); }};
}
if(typeof module!=='undefined') module.exports={Carrello,CAR}; else Object.assign(self,{Carrello,CAR,creaCarrello});
}
