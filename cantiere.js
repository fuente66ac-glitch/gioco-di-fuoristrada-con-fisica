// Movimento terra: dinamica dell'escavatore cingolato, benna che scava davvero nel terreno, cassone ribaltabile che si riempie e scarica. Nessuna grafica qui.
// Misure dell'escavatore: classe 15 t (peso, benna 0,5 m³, rotazione 11 giri/min, 5,1 km/h, tiro 122 kN, carreggiata 1,99 m dalle schede Komatsu PC138US); masse dei pezzi e forze di scavo stimate.
'use strict';
{
const G=9.81, SUB=5, KGM3=1500; // terra smossa: 1500 kg al metro cubo
const B={ x:.1, y:1.75, a:4.6, b:2.5, c:1.25, largo:.95, cap:.5, lim:[[-.85,1.1],[.6,2.65],[-.5,2.55]], vel:[[.5,.6],[.85,.85],[1.7,1.7]], giro:1.15 };
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], norma=a=>{ const l=Math.hypot(...a)||1; return [a[0]/l,a[1]/l,a[2]/l]; };
const RIPOSO=[.62,2.2,1.5];
const braccio=S=>S.br||(S.br={g:0,q:[...RIPOSO],vg:0,v:[0,0,0],pieno:0,resto:0});
// Snodi nel piano del braccio: r in avanti, y dal baricentro
function snodi(q,h){ const t=q[0]-q[1],e=t-q[2],p0=[B.x,B.y-h],p1=[p0[0]+B.a*Math.cos(q[0]),p0[1]+B.a*Math.sin(q[0])],p2=[p1[0]+B.b*Math.cos(t),p1[1]+B.b*Math.sin(t)]; return {p0,p1,p2,p3:[p2[0]+B.c*Math.cos(e),p2[1]+B.c*Math.sin(e)],e}; }
const piani=(S,g)=>{ const c=Math.cos(g),s=Math.sin(g),{f,d}=S; return [[0,1,2].map(i=>f[i]*c+d[i]*s),[0,1,2].map(i=>-f[i]*s+d[i]*c)]; };
const mondo=(S,F,p)=>[S.x+F[0]*p[0]+S.u[0]*p[1],S.y+F[1]*p[0]+S.u[1]*p[1],S.z+F[2]*p[0]+S.u[2]*p[1]];
// ---------- cassone ----------
const CAS={ x:-2.95, y:1.24, l:4.3, w:2.3, sponda:.66, max:.84, pieno:6.4, colmo:8.2 };
const locale=(o,x,y,z)=>{ const a=x-o.x,b=y-o.y,c=z-o.z,V=Fisica.AUTO.cassonato; return [a*o.f[0]+b*o.f[1]+c*o.f[2]+(V.ant-.5)*V.L,a*o.u[0]+b*o.u[1]+c*o.u[2]+V.h,a*o.d[0]+b*o.d[1]+c*o.d[2]]; };
// Altezza della terra nel cassone
const livello=t=>t/(CAS.l*CAS.w);
// Aggiorna peso e baricentro del ribaltabile; il corpo resta dov'è, si sposta solo il punto di cui si segue il moto
function pesaCassone(S){ const t=S.terra||0,a=S.cas||0,corsa=1-Math.min(1,t/2)*.9,lx=CAS.l*.5*(1-.55*clamp((a-.45)/.35,0,1)*corsa),ly=.1+livello(t)/2,vuoto=900,kg=t*KGM3,c=Math.cos(a),s=Math.sin(a),q=[CAS.x+lx*c-ly*s,CAS.y+lx*s+ly*c]; /* anche il cassone vuoto, alzandosi, porta su il suo peso */ const e=[CAS.l*.5*(c-1)-.3*s,CAS.l*.5*s+.3*(c-1)],M=kg+1e-6; const [dx,dy]=Fisica.pesa('cassonato',kg,kg?q[0]+e[0]*vuoto/M:0,kg?q[1]+e[1]*vuoto/M:0); if(S.f){ for(const [k,i] of [['x',0],['y',1],['z',2]]) S[k]+=S.f[i]*dx+S.u[i]*dy; S.sveglio=Math.max(S.sveglio||0,1.5); } S.pesato=t+a*10; }
// comando: 1 alza, -1 abbassa. La terra parte quando il fondo pende più di quanto l'attrito la tenga, prima quella vicina alla sponda
function cassone(S,k,T,dt){ S.cas=S.cas||0; S.terra=S.terra||0; const v=k>0?.044:-.06; if(k) S.cas=clamp(S.cas+v*dt,0,CAS.max); let esce=0; S.tappo=false; if(S.terra>0&&S.cas>.35){ const ba=T.bagna||0,p=S.cas+Math.asin(clamp(S.f[1],-1,1)),q=clamp((p-lerp(.5,.6,ba))/.22,0,1); /* in salita il fondo pende di più */ if(q>0){ const c=mondoCas(S,-.18,.05),h=T.suolo(c[0],c[2]); if(h>c[1]-.12) S.tappo=true; else { esce=Math.min(S.terra,q*(.35+.12*S.terra)*dt); S.terra-=esce; if(S.terra<.02){ esce+=S.terra; S.terra=0; } const l=Math.hypot(S.f[0],S.f[2])||1,V=Math.max(0,S.vF||0); T.sol.versa(T,c[0]-S.f[0]*.25,c[2]-S.f[2]*.25,esce,.4+V*dt*3,CAS.w/2,S.f[0]/l,S.f[2]/l); S.cade=c; } } } if(Math.abs(S.terra+S.cas*10-(S.pesato??0))>.015||(!k&&!esce&&S.pesato!==S.terra+S.cas*10)) pesaCassone(S); S.esce=esce/dt; return esce; }
function mondoCas(S,x,y,z=0){ const a=S.cas||0,c=Math.cos(a),s=Math.sin(a),V=Fisica.AUTO.cassonato,X=CAS.x+x*c-y*s-(V.ant-.5)*V.L,Y=CAS.y+x*s+y*c-V.h; return [S.x+S.f[0]*X+S.u[0]*Y+S.d[0]*z,S.y+S.f[1]*X+S.u[1]*Y+S.d[1]*z,S.z+S.f[2]*X+S.u[2]*Y+S.d[2]*z]; }
// Terra lasciata cadere in x,y,z: nel cassone se c'è sotto, altrimenti a terra
function lascia(S,T,x,y,z,v){ for(const o of T.mezzi||[]) if(o.nome==='cassonato'&&Math.abs(o.x-x)<5&&Math.abs(o.z-z)<5&&(o.cas||0)<.1){ const [a,b,c]=locale(o,x,y,z); if(a>CAS.x-.05&&a<CAS.x+CAS.l+.05&&Math.abs(c)<CAS.w/2+.1&&b>CAS.y){ const e=Math.min(v,CAS.colmo-(o.terra||0)); o.terra=(o.terra||0)+e; o.sveglio=1.5; S.nelCassone=o; v-=e; if(v<=0)return; const l=c<0?-1:1; x+=o.d[0]*l*1.6; z+=o.d[2]*l*1.6; } } T.sol.versa(T,x,z,v,.42); }
// La benna non passa attraverso i mezzi fermi
function dentro(T,p){ for(const o of T.mezzi||[]){ if(o.via||Math.abs(o.x-p[0])>5||Math.abs(o.z-p[2])>5)continue; const a=p[0]-o.x,b=p[1]-o.y,c=p[2]-o.z,x=a*o.f[0]+b*o.f[1]+c*o.f[2],z=a*o.d[0]+b*o.d[1]+c*o.d[2],[L,W,Q]=o.ing; if(Math.abs(x+Q)>L||Math.abs(z)>W)continue; if(o.nome==='cassonato'){ const [lx,ly,lz]=locale(o,...p); if(lx>CAS.x+.08&&lx<CAS.x+CAS.l-.08&&Math.abs(lz)<CAS.w/2-.06){ if(ly<CAS.y+.05+livello(o.terra||0)*.8) return true; continue; } if(ly<(lx>CAS.x+CAS.l?3.05:CAS.y+CAS.sponda)) return true; } else if(b<(o.nome==='camion'?2:.95)) return true; } return false; }
// ---------- escavatore ----------
const PT=[]; for(const l of [0,1]) for(const [x,y] of [[1.85,.42],[1.66,.12],[1.45,0],[.87,0],[.29,0],[-.29,0],[-.87,0],[-1.45,0],[-1.66,.12],[-1.85,.42]]) PT.push({l,x,y,z:(l?1:-1)*.995,D:0,N:0,ex:0,ey:0});
const SCOCCA=[[1.2,.42,0],[0,.4,0],[-1.2,.42,0],[-1.6,1.1,-.95],[-1.6,1.1,.95],[.7,2.8,-1],[.7,2.8,.2],[-1.6,2.2,-.95],[-1.6,2.2,.95]];
function passo(S,c,T,DT){ const V=Fisica.VIT,h=V.h,m=V.m,br=braccio(S),dt=DT/SUB; T.massi=true; Fisica.assi(S); const {f,u,d}=S,pes=[0,0,0,0,0];
  const Q=S.pt||(S.pt=PT.map(p=>({...p}))),cin=S.cin||(S.cin=[0,0]),vuole=c.cing||[0,0],mani=c.br||[0,0,0,0];
  // ---- terreno sotto i cingoli
  const norm=[]; for(const l of [0,1]) for(const x of [1.45,0,-1.45]){ const z=(l?1:-1)*.995,X=S.x+f[0]*x-u[0]*h+d[0]*z,Z=S.z+f[2]*x-u[2]*h+d[2]*z,e=.4; norm.push(norma([T.quota(X-e,Z)-T.quota(X+e,Z),2*e,T.quota(X,Z-e)-T.quota(X,Z+e)])); }
  const ba=T.bagna||0; S.acqua=0; const suoli=[0,1,2,3].map(i=>{ const x=i<2?1.1:-1.1,z=(i&1?1:-1)*.995,X=S.x+f[0]*x-u[0]*h+d[0]*z,Y=S.y+f[1]*x-u[1]*h+d[1]*z,Z=S.z+f[2]*x-u[2]*h+d[2]*z; T.suolo(X,Z); const ac=Math.max(0,T.acqua-Y); T.pesi(X,Z,pes); S.acqua=Math.max(S.acqua,ac); let b=0,po=0; for(let k=0;k<5;k++){ if(pes[k]>pes[b])b=k; po+=pes[k]*FONDI[k].polvere; } const sci=T.sciolta>.02?Math.min(1,T.sciolta/.2)*(1-pes[2]-pes[4]):0;
    // costole d'acciaio che mordono la terra: sul morbido tengono più di una gomma, su roccia e asfalto meno
    const mu=pes[0]*lerp(.88,.62,ba)+pes[1]*lerp(.82,.6,ba)+pes[2]*.55+pes[3]*.42+pes[4]*.6-.1*sci,w=S.r[i]; w.fondo=b; w.pol=po*Math.max(0,1-ba*1.6); w.acqua=ac; w.br=[X-S.x,Y-S.y,Z-S.z]; w.hr=w.br; w.P=[X,Y,Z]; w.n=norm[(i&1)*3+(i<2?0:2)]; return {mu,b,mo:pes[3]+pes[0]*.2+pes[1]*.1+.6*sci}; });
  for(const p of Q){ const y=p.y-h,X=S.x+f[0]*p.x+u[0]*y+d[0]*p.z,Y=S.y+f[1]*p.x+u[1]*y+d[1]*p.z,Z=S.z+f[2]*p.x+u[2]*y+d[2]*p.z; p.r=[X-S.x,Y-S.y,Z-S.z]; p.n=norm[p.l*3+(p.x>.6?0:p.x<-.6?2:1)]; p.D=clamp((T.quota(X,Z)-Y)*p.n[1],-1,.3); const s=suoli[(p.x>0?0:2)+p.l]; p.mu=s.mu; p.mo=s.mo; p.t=norma(cross(p.n,cross(f,p.n))); p.s=cross(p.t,p.n); }
  const C=[]; for(const [x,y0,z] of SCOCCA){ const y=y0-h,b=[f[0]*x+u[0]*y+d[0]*z,f[1]*x+u[1]*y+d[1]*z,f[2]*x+u[2]*y+d[2]*z],q=T.quota(S.x+b[0],S.z+b[2])-S.y-b[1]; if(q>-.03){ let D=Math.min(.35,q),n=[0,1,0]; if(q>.04){ /* contro la parete di uno scavo la spinta è di lato, non verso l'alto */ const X=S.x+b[0],Z=S.z+b[2],Y=S.y+b[1],e=.3,gx=T.quota(X-e,Z)-T.quota(X+e,Z),gz=T.quota(X,Z-e)-T.quota(X,Z+e),l=Math.hypot(gx,gz); if(l>.35) for(let r=.05,m=Math.min(.8,q*1.5);r<m;r+=.05) if(T.quota(X+gx/l*r,Z+gz/l*r)<Y){ D=Math.min(.35,r-.02); n=norma([gx/l,.12,gz/l]); break; } } C.push({b,n,D,k:200000,mu:.5}); } } if(u[1]>.4) Fisica.ostacoli(S,V.ing,T,C); S.urto=0; S.striscia=0;
  // ---- idraulica: ogni leva comanda una velocità, i pistoni la raggiungono con dolcezza
  const lavora=mani.some(v=>Math.abs(v)>.03)||vuole.some(v=>Math.abs(v)>.03); S.fermoDa=lavora?0:(S.fermoDa||0)+DT; const giri=S.spento?0:S.fermoDa>4?105:195; S.we+=(giri+(lavora?-6:0)-S.we)*Math.min(1,DT*2.5);
  const carico=1-.22*br.pieno/B.cap,q0=[...br.q],g0=br.g; { const ob=mani[0]*B.giro,pend=Math.abs(ob)>Math.abs(br.vg)&&ob*br.vg>=0,A=(pend?.75:1.25)*DT,a=clamp(ob-br.vg,-A,A); br.vg+=a; br.coppia=-a/DT*38000; }
  for(let i=0;i<3;i++){ const k=mani[i+1],ob=k*B.vel[i][k>0?0:1]*(i===0&&k>0?carico:1); br.v[i]+=clamp(ob-br.v[i],-DT*(i===2?9:4),DT*(i===2?9:4)); }
  scava(S,br,T,DT,c); const [F,L]=piani(S,br.g),J=snodi(br.q,h); S.cab=F; S.J=J; S.pos=mondo(S,F,J.p3);
  // baricentro vero: carro, torretta con contrappeso, braccio, benna e terra che porta
  const mb=450+br.pieno*KGM3,pz=[[5400,0,-.63,0],[7100+400*0,-.8,.42,1],[1400,(J.p0[0]+J.p1[0])/2,(J.p0[1]+J.p1[1])/2+.25,1],[750,(J.p1[0]+J.p2[0])/2,(J.p1[1]+J.p2[1])/2,1],[mb,J.p2[0]*.5+J.p3[0]*.5,J.p2[1]*.5+J.p3[1]*.5,1]]; let M=0,cm=[0,0,0]; for(const [k,r,y,t] of pz){ M+=k; const a=t?F:f; for(let i=0;i<3;i++) cm[i]+=k*(a[i]*r+u[i]*y); } cm=cm.map(v=>v/M); br.M=M;
  const Fb=br.forza||[0,0,0],rb=[S.pos[0]-S.x,S.pos[1]-S.y,S.pos[2]-S.z],TIRO=[61000,61000]; const pend=.5+.5*clamp(1-Math.abs(vuole[0]-vuole[1]),0,1); let lento=0;
  for(let s=0;s<SUB;s++){ let Fx=0,Fy=-M*G,Fz=0,Mx=cm[1]*0-cm[2]*Fy,My=0,Mz=cm[0]*Fy; const app=(b,x,y,z)=>{ Fx+=x; Fy+=y; Fz+=z; Mx+=b[1]*z-b[2]*y; My+=b[2]*x-b[0]*z; Mz+=b[0]*y-b[1]*x; }, vel=b=>[S.vx+S.wy*b[2]-S.wz*b[1],S.vy+S.wz*b[0]-S.wx*b[2],S.vz+S.wx*b[1]-S.wy*b[0]]; const rea=[0,0]; for(let i=0;i<4;i++) S.r[i].N=0; let sli=[0,0];
    for(const p of Q){ const v=vel(p.r),vn=dot(v,p.n); p.D-=vn*dt; if(p.D<=0){ p.N=p.ex=p.ey=0; continue; } const N=p.N=clamp(p.D*560000/(1+.8*p.mo)-vn*36000*Math.min(1,p.D/.006),0,130000),b=cin[p.l],sl=dot(v,p.t)-b,sv=dot(v,p.s),K=2.4e6,ril=1+dt*Math.abs(b)/.7; p.ex=(p.ex+sl*dt)/ril; p.ey=(p.ey+sv*dt)/ril; const lim=N*p.mu/K,e=Math.hypot(p.ex,p.ey); if(e>lim){ p.ex*=lim/e; p.ey*=lim/e; } const md=N*p.mu*.25,Fl=-K*p.ex-clamp(sl*22000,-md,md),Fs=-K*p.ey-clamp(sv*22000,-md,md); rea[p.l]+=Fl; app(p.r,p.n[0]*N+p.t[0]*Fl+p.s[0]*Fs,p.n[1]*N+p.t[1]*Fl+p.s[1]*Fs,p.n[2]*N+p.t[2]*Fl+p.s[2]*Fs); const w=S.r[(p.x>0?0:2)+p.l]; w.N+=N; const z=Math.hypot(sl,sv); if(z>sli[p.l])sli[p.l]=z; }
    // motori idraulici dei cingoli: forza limitata dal tiro massimo e dalla potenza; a leve ferme fanno da freno
    for(let l=0;l<2;l++){ const ob=vuole[l]*V.vmax*pend,mx=S.spento?25000:Math.min(TIRO[l],46000*fiato(S)/Math.max(.25,Math.abs(cin[l]))),frena=Math.abs(ob)<.01||ob*cin[l]<0||Math.abs(ob)<Math.abs(cin[l]),Fm=clamp((ob-cin[l])*400000,-(frena?95000:mx),frena?95000:mx),dv=(Fm-rea[l]-clamp(cin[l]*60000,-3500,3500))/1600*dt; cin[l]=Math.abs(ob)<.01&&Math.abs(cin[l])<.03&&Math.abs(rea[l])<90000?0:cin[l]+dv; lento+=Math.abs(cin[l]); }
    for(const k of C){ const v=vel(k.b); if(k.corpo){ v[0]-=k.corpo.vx; v[1]-=k.corpo.vy; v[2]-=k.corpo.vz; } const vn=dot(v,k.n); k.D=Math.min(k.D,.4)-vn*dt; if(k.D<=0)continue; const N=clamp(k.k*3*k.D-(vn<0?30000:6000)*vn,0,k.corpo?Math.min(400000,(Fisica.AUTO[k.corpo.nome]?.m||2000)*18*(.6+Math.max(0,-vn))):400000),t=[0,1,2].map(i=>v[i]-k.n[i]*vn),l=Math.hypot(...t),A=Math.min(k.mu*N,l*20000)/(l||1),q=[0,1,2].map(i=>k.n[i]*N-t[i]*A); app(k.b,...q); if(k.corpo) Fisica.spingi(k.corpo,[S.x+k.b[0],S.y+k.b[1],S.z+k.b[2]],q,dt); if(-vn>S.urto) S.urto=-vn; }
    { /* i pistoni spostano la macchina al massimo alla velocità del braccio: oltre, non spingono più */ const v=vel(rb),F=Math.hypot(...Fb); if(F>0){ const k=clamp(2-(v[0]*Fb[0]+v[1]*Fb[1]+v[2]*Fb[2])/F,0,1); app(rb,Fb[0]*k,Fb[1]*k,Fb[2]*k); } } { const t=br.coppia||0; Mx+=u[0]*t; My+=u[1]*t; Mz+=u[2]*t; } if(S.reaz) app([0,0,0],S.reaz[0],S.reaz[1],S.reaz[2]);
    const sm=1/M; S.vx+=Fx*sm*dt; S.vy+=Fy*sm*dt; S.vz+=Fz*sm*dt; S.x+=S.vx*dt; S.y+=S.vy*dt; S.z+=S.vz*dt; const {f:a,u:b,d:e}=S,I=V.I,w=[S.wx*a[0]+S.wy*a[1]+S.wz*a[2],S.wx*b[0]+S.wy*b[1]+S.wz*b[2],S.wx*e[0]+S.wy*e[1]+S.wz*e[2]],K=[Mx*a[0]+My*a[1]+Mz*a[2],Mx*b[0]+My*b[1]+Mz*b[2],Mx*e[0]+My*e[1]+Mz*e[2]]; const n0=(K[0]-(I[2]-I[1])*w[1]*w[2])/I[0],n1=(K[1]-(I[0]-I[2])*w[2]*w[0])/I[1],n2=(K[2]-(I[1]-I[0])*w[0]*w[1])/I[2]; w[0]+=dt*n0; w[1]+=dt*n1; w[2]+=dt*n2; S.wx=a[0]*w[0]+b[0]*w[1]+e[0]*w[2]; S.wy=a[1]*w[0]+b[1]*w[1]+e[1]*w[2]; S.wz=a[2]*w[0]+b[2]*w[1]+e[2]*w[2]; const q=S.q,H=dt/2,[x,y,z,g]=q; q[0]+=H*(S.wx*g+S.wy*z-S.wz*y); q[1]+=H*(S.wy*g+S.wz*x-S.wx*z); q[2]+=H*(S.wz*g+S.wx*y-S.wy*x); q[3]+=H*(-S.wx*x-S.wy*y-S.wz*z); const l=Math.hypot(...q); for(let i=0;i<4;i++) q[i]/=l; Fisica.assi(S); for(let i=0;i<4;i++){ const w=S.r[i]; w.sv=sli[i&1]; w.sl=0; } }
  if(S.reaz) S.reaz.fill(0); for(let i=0;i<4;i++){ const w=S.r[i]; w.om=cin[i&1]/V.R; w.giro+=w.om*DT; }
  S.vF=S.vx*S.f[0]+S.vy*S.f[1]+S.vz*S.f[2]; S.becc=Math.asin(clamp(S.f[1],-1,1)); S.roll=Math.atan2(-S.d[1],S.u[1]);
  // i cingoli segnano il terreno: 45 kPa, meno di un'auto, ma le costole lo strappano girando sul posto
  if(T.sol&&S.segna){ S.sv_=(S.sv_||0)+(Math.abs(cin[0])+Math.abs(cin[1]))*DT/2; if(S.sv_>.07){ const via=S.sv_; S.sv_=0; const l=Math.hypot(S.f[0],S.f[2])||1; for(let i=0;i<4;i++){ const w=S.r[i]; if(w.N<4000)continue; const x=w.P[0],z=w.P[2]; T.suolo(x,z); T.pesi(x,z,pes); T.sol.ar=T.argilla?T.argilla(x,z):.5; T.sol.premi(x,z,S.f[0]/l,S.f[2]/l,.24,via,Math.min(.06,w.sv*DT*2),1,48,pes,T.umido(x,z)); } } } }
const fiato=S=>1-.15*clamp((S.y-1500)/1500,0,1);
// Muove il braccio e fa lavorare la benna: il dente taglia le celle che incontra, la terra entra finché c'è posto, la resistenza rallenta i pistoni e tira la macchina
function scava(S,br,T,DT,c){ const V=Fisica.VIT,h=V.h,q0=[...br.q],g0=br.g; const prova=k=>{ br.g=g0+br.vg*DT*k; for(let i=0;i<3;i++){ const v=clamp(q0[i]+br.v[i]*DT*k,...B.lim[i]); if(v===B.lim[i][0]||v===B.lim[i][1]) if(k===1) br.v[i]=0; br.q[i]=v; } const [F,L]=piani(S,br.g),J=snodi(br.q,h); return {F,L,J,p:mondo(S,F,J.p3),k:mondo(S,F,J.p2)}; };
  const [F0,L0]=piani(S,g0),J0=snodi(q0,h),t0=mondo(S,F0,J0.p3),k0=mondo(S,F0,J0.p2); let N=prova(1); br.forza=[0,0,0]; S.scavando=0;
  if(!T.sol){ br.pieno=0; return; }
  const ferma=()=>{ br.v[0]=br.v[1]=br.v[2]=br.vg=0; br.q=[...q0]; br.g=g0; N=prova(0); };
  if(dentro(T,N.p)&&!dentro(T,t0)||dentro(T,N.k)&&!dentro(T,k0)){ ferma(); S.tocco=(S.tocco||0)+DT; } else S.tocco=0;
  // quanto è sotto terra ogni pezzo del tagliente
  const C=T.sol.C,CE=[],visti=new Set(); let giu=0,duro=0,smosso=0; const pes=[0,0,0,0,0]; for(let i=-4;i<=4;i++){ const w=i/4*(B.largo/2-.06),x=N.p[0]+N.L[0]*w,z=N.p[2]+N.L[2]*w,y=N.p[1]+N.L[1]*w,p=Math.floor(x/C),q=Math.floor(z/C),k=p*65536+q; if(visti.has(k))continue; visti.add(k); const g=T.suolo((p+.5)*C,(q+.5)*C)-y; if(g>giu)giu=g; if(g>0){ T.pesi(x,z,pes); const b=T.sol.blocco(p>>6,q>>6),e=(q&63)*64+(p&63); if(pes[2]+pes[4]>.55&&!(b&&b.L&&b.L[e]>g)) duro=1; if(b&&b.L&&b.L[e]>.05) smosso=1; if(b&&b.D[e]<-2.55) duro=1; CE.push(p,q,y); } }
  if(giu>0&&!duro&&T.ostacoli) for(const o of T.ostacoli(N.p[0],N.p[2],1.1,S.ob||(S.ob=[]))) if(Math.hypot(o.x-N.p[0],o.z-N.p[2])<o.r+.7) duro=2;
  const vx=(N.p[0]-t0[0])/DT,vy=(N.p[1]-t0[1])/DT,vz=(N.p[2]-t0[2])/DT,v=Math.hypot(vx,vy,vz);
  if(giu>0){ if(duro){ // roccia, asfalto o radici: il dente non entra, la forza dei pistoni solleva la macchina
      br.forza=[0,Math.min(70000,giu*420000),0]; if(vy<0&&giu>.15){ ferma(); } S.sbatte=duro; S.scavando=v>.05?.4:0; if(v>.05&&giu>.02){ br.forza[0]=-vx/v*Math.min(.5,giu)*120000; br.forza[2]=-vz/v*Math.min(.5,giu)*120000; } }
    else { const ba=T.bagna||0,R=lerp(78000,60000,ba)*(smosso?.35:1)*B.largo*Math.min(giu,.7); const k=clamp(1-R/78000,.18,1); if(giu>.95&&vy<0) ferma(); else if(k<1) N=prova(k); if(v>.03) br.forza=[-vx/v*R,-vy/v*R,-vz/v*R];
      let vol=0; for(let i=0;i<CE.length;i+=3) vol+=T.sol.taglia(T,CE[i],CE[i+1],CE[i+2]); if(vol>0){ const e=Math.min(vol,Math.max(0,B.cap*1.06-br.pieno)); br.pieno+=e; br.resto+=vol-e; S.scavando=1; const p=Math.floor(N.p[0]/C),q=Math.floor(N.p[2]/C); T.sol.smuovi(p-6,q-6,p+6,q+6); if(T.sradica) for(const s of T.sradica(N.p[0],N.p[2],.5)) (S.via_||(S.via_=[])).push(s); } } }
  // quello che non ci sta si ammucchia davanti alla benna
  if(br.resto>.015){ T.sol.versa(T,N.p[0]-N.F[0]*.55,N.p[2]-N.F[2]*.55,br.resto,.3,.5,N.F[0],N.F[2]); br.resto=0; }
  // la benna tiene la terra solo se la bocca guarda in su
  const boc=N.F[1]*Math.sin(N.J.e)-S.u[1]*Math.cos(N.J.e),tiene=B.cap*1.06*clamp((boc+.4)/.75,0,1); S.nelCassone=null; S.versa_=0; if(br.pieno>tiene&&giu<.1){ const e=Math.min(br.pieno-tiene,.95*DT); br.pieno=Math.max(0,br.pieno-e); if(br.pieno<.004) br.pieno=0; const a=.65; lascia(S,T,lerp(N.k[0],N.p[0],a),lerp(N.k[1],N.p[1],a),lerp(N.k[2],N.p[2],a),e); S.versa_=e/DT; }
}
// ---------- aiuto alla guida: un ciclo completo di scavo, o lo scarico, con gli stessi pistoni ----------
function angoli(r,y,e,h){ const x=r-B.x-B.c*Math.cos(e),z=y-(B.y-h)-B.c*Math.sin(e),d=clamp(Math.hypot(x,z),2.2,B.a+B.b-.02),t1=Math.atan2(z,x)+Math.acos(clamp((B.a*B.a+d*d-B.b*B.b)/(2*B.a*d),-1,1)),t2=Math.PI-Math.acos(clamp((B.a*B.a+B.b*B.b-d*d)/(2*B.a*B.b),-1,1)); return [t1,t2,t1-t2-e]; }
const PORTA=[1.02,1.87,2.35];
function aiuta(S,T,c,dt){ const A=S.fa; if(!A)return; const br=braccio(S),m=c.br||(c.br=[0,0,0,0]); if(m.slice(1).some(v=>Math.abs(v)>.2)||(A.n==='scava'&&A.f<4&&Math.abs(m[0])>.2)){ S.fa=null; return; } const h=Fisica.VIT.h; A.t+=dt; const [F]=piani(S,br.g),qui=r=>(T.suolo(S.x+F[0]*r,S.z+F[2]*r)-S.y-F[1]*r)/Math.max(.5,S.u[1]),va=(q,k=3.2)=>{ let e=0; for(let i=0;i<3;i++){ const d=clamp(q[i],...B.lim[i])-br.q[i]; e=Math.max(e,Math.abs(d)); m[i+1]=clamp(d*k,-1,1); } return e; },poi=()=>{ A.f++; A.t=0; };
  if(A.n==='vuota'){ if(A.f===0){ m[3]=-1; if(br.q[2]<=B.lim[2][0]+.3&&A.t>.5&&!br.pieno||A.t>3) poi(); } else { m[3]=clamp((1.35-br.q[2])*3,-1,1); if(Math.abs(1.35-br.q[2])<.08) S.fa=null; } return; }
  const J=snodi(br.q,h),r=J.p3[0];
  if(A.f===0){ A.y=qui(A.r); if(va(angoli(A.r,A.y+.3,-1.7,h))<.07||A.t>9) poi(); }
  else if(A.f===1){ va(angoli(A.r,A.y-.42,-1.75,h),5); if(J.p3[1]<A.y-.3||A.t>2.2){ A.q=A.r; poi(); } }
  else if(A.f===2){ A.q=Math.max(3.2,Math.min(A.q,r+.25)-1.1*dt); const k=clamp((A.r-A.q)/(A.r-3.2),0,1); va(angoli(A.q,Math.min(A.y,qui(Math.min(A.r,r+.6)))-.36+.1*k,-1.8-.5*k,h),5); if(br.pieno>=B.cap*.98||r<3.45||A.t>7) poi(); }
  else if(A.f===3){ m[3]=1; m[1]=.55; if(br.q[2]>1.9&&A.t>.6||A.t>3) poi(); }
  else { if(va([PORTA[0],PORTA[1],PORTA[0]-PORTA[1]+3.3])<.06||A.t>7){ S.fa=null; S.eventi.push('pronta0'); } } }
const inizia=(S,n)=>{ S.fa={n,f:0,t:0,r:6.4}; };
const Cantiere={B,CAS,KGM3,braccio,snodi,piani,passo,aiuta,inizia,cassone,pesaCassone,mondoCas,livello,RIPOSO};
if(typeof module!=='undefined') module.exports=Cantiere; else self.Cantiere=Cantiere;
}
