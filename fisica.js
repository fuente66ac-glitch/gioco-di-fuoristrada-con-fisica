// Dinamica dei mezzi (Vitara, pick-up crawler, camion da spedizione): corpo rigido a sei gradi di libertà, quattro ruote con sospensione e gomma proprie, trasmissione completa.
// Assi dell'auto: X avanti, Y su, Z destra. Ruote: 0 ant sx, 1 ant dx, 2 post sx, 3 post dx. Unità SI, 600 passi al secondo.
'use strict';
{
const G=9.81, SUB=5;
// Suzuki Vitara JLX 1.6 (SE416, 3 porte), con pilota. Motore G16A a carburatore, 55 kW a 5250 giri.
const VITARA={ m:1090, L:2.2, ant:.53, h:.63, c:1.4, I:[310,1420,1180], // rollio, imbardata, beccheggio; rollio e beccheggio sono della sola parte sospesa
  R:.348, Iw:1.15, mw:36, kt:205000, ct:1000,
  kS:[23500,25500], rollio:[2,.85], cB:[1250,1300], cR:[2300,2400], su:[.095,.125], giu:[-.1,-.15], // molle, barra davanti e ponte rigido dietro, freno in compressione ed estensione, corse
  cop:[[0,60],[800,88],[1500,108],[2500,119],[3100,122],[4000,119],[5250,100],[6000,78],[6500,55]], limite:6300, J:.14, eff:.88,
  mar:[3.652,1.947,1.379,1,.864], rm:3.67, fin:5.125, rid:1.816, frA:1750, frP:820, mano:1500, CxA:.98, sterzo:.545,
  bar:[1.8,.9], presa:[1,1,1,1,1], N0:2800, largo:1, orma:.17, schiaccia:.17, frizione:[330,185,200,72], attrito:1, ing:[1.7,.78,.07], gancio:[1.6,-.12],
  // geometria: ponte rigido o ruote indipendenti, altezza del centro di rollio, spinta dei bracci (anti-affondamento)
  cerchio:.1, taglia:20000, tallone:false, disco:[3000,14], rigido:[0,1], rollo:[.08,.42], bracci:[.04,.1], dif:[8,.07], // attrito dei differenziali aperti: fisso (Nm) e quota della coppia
  fren:[[5000,10,3.2,330,620],[4600,9,2,250,520]], aspira:[1.2,.95], telaio:290000, guida:[14000,.05], alberi:[42000,.03], secco:[90,130], devia:.05, // per asse: J/K, W/K da fermo e per m/s, gradi a cui l'attrito cala e a cui è al minimo; presa d'aria (x, altezza)
  // punti della scocca che toccano terra: paraurti, soglie, differenziali, tetto, fiancate (x dal centro del passo, y da terra)
  punti:[[1.66,.46,-.7],[1.66,.46,.7],[1.7,.5,0],[-1.7,.5,-.68],[-1.7,.5,.68],[-1.72,.52,0],[.35,.33,-.68],[.35,.33,.68],[-.45,.33,-.68],[-.45,.33,.68],[1.05,.27,.1],[0,.27,.12],[-.95,.245,.05],[.2,1.64,-.6],[.2,1.64,.6],[-1.6,1.64,-.6],[-1.6,1.64,.6],[1.55,.98,-.62],[1.55,.98,.62],[.6,1.02,-.78],[.6,1.02,.78],[-1.65,1,-.76],[-1.65,1,.76]] };
// Pick-up crawler: telaio a longheroni, due ponti rigidi a quattro bracci con ammortizzatori a molla da 50 cm di corsa, quasi tutta in estensione: scocca bassa e ruote che scendono a cercare il terreno, gomme 40x13,5, quattro cilindri 2.8 turbodiesel da circa 125 CV,
// ridotte 4,3:1 (circa 99:1 in prima), blocchi separati davanti e dietro. Valori tipici di un mezzo preparato, non di un modello preciso.
const CRAWLER={ m:1950, L:2.95, ant:.54, h:.66, c:1.84, I:[520,3200,1750],
  R:.508, Iw:9.5, mw:175, kt:190000, ct:1700,
  kS:[14000,12200], rollio:[1.1,1.2], cB:[1900,1800], cR:[2900,2700], su:[.16,.16], giu:[-.34,-.34],
  cop:[[0,90],[800,165],[1200,235],[1700,320],[2400,330],[3000,292],[3600,244],[4100,190],[4600,90]], limite:4400, turbo:.35, J:.3, eff:.84,
  mar:[4.31,2.33,1.44,1,.79], rm:4.22, fin:5.38, rid:4.3, frA:3500, frP:2300, mano:2800, CxA:1.75, sterzo:.66,
  bar:[1.2,.4], presa:[1.04,1.02,1.12,1.3,.88], N0:4800, largo:.55, orma:.24, schiaccia:.23, frizione:[700,110,200,45], attrito:2.1, ing:[1.97,1.05,0], gancio:[2.02,.12], massi:true, cerchio:.18, taglia:30000, tallone:true, disco:[6500,22], rigido:[1,1], rollo:[.4,.42], bracci:[.05,.15], dif:[15,.07], fren:[[8200,14,4,380,680],[7000,13,3.6,380,680]], aspira:[.45,2], telaio:170000, guida:[24000,.08], alberi:[130000,.025], secco:[160,160], devia:.07,
  // il quarto numero dice a quale ponte appartiene il punto: i differenziali seguono le ruote, non la scocca
  punti:[[1.98,.76,-.42],[1.98,.76,.42],[2.02,.79,0],[1.86,1.14,-.66],[1.86,1.14,.66],[-1.9,.86,-.55],[-1.9,.86,.55],[-1.94,.89,0],[.7,.64,-.72],[.7,.64,.72],[0,.64,-.74],[0,.64,.74],[-.62,.64,-.72],[-.62,.64,.72],[.55,.50,0],[-.1,.47,.1],[-.6,.52,0],[1.475,.31,.2,0],[1.475,.42,-.4,0],[-1.475,.31,.05,1],[-1.475,.42,-.45,1],[-1.475,.42,.45,1],[.3,1.77,-.6],[.3,1.77,.6],[-.62,1.77,-.62],[-.62,1.77,.62],[-1.85,1.34,-.66],[-1.85,1.34,.66],[.75,1.42,-.7],[.75,1.42,.7]] };
// MAN TGM 13.290 4x4 allestito da spedizione: 9 t in ordine di marcia, due ponti rigidi su balestre, D0836 da 213 kW e 1150 Nm, cambio ZF a 9 marce, ridotte, gomme singole 395/85 R20.
// Motore, marce, passo e peso dalle schede; riduttore, rapporto ai ponti, molle e baricentro stimati. gr: quanto sono più robuste le parti rispetto a un'auto.
const CAMION={ m:9000, L:3.95, ant:.52, h:1.42, c:2.06, I:[7200,30000,26500], gr:6,
  R:.59, Iw:42, mw:430, kt:900000, ct:5200, nmax:220000, kx:330000,
  kS:[170000,175000], rollio:[1.25,1.1], cB:[9000,9000], cR:[17500,17000], su:[.13,.15], giu:[-.16,-.18],
  cop:[[0,300],[600,680],[900,960],[1100,1120],[1200,1150],[1750,1150],[2000,1020],[2300,885],[2500,560],[2700,60]], limite:2500, minimo:600, turbo:.3, J:1.3, eff:.88, motofreno:650, vmax:25,
  mar:[9.48,6.58,4.68,3.48,2.62,1.89,1.35,1,.75], rm:8.97, fin:5, rid:1.61, frA:11500, frP:7600, mano:9000, CxA:6.4, sterzo:.56, servo:.95, tenuta:5.2,
  salti:[1350,580,850,300], bar:[4.5,1.8], presa:[.95,.95,.92,1.1,.78], N0:22000, largo:1.1, orma:.2, schiaccia:.24, frizione:[2400,60,1100,55], fr0:58, attrito:5, ing:[3.48,1.2,.27], gancio:[3.2,-.62], tiro:90000, massi:true, cerchio:.17, taglia:150000, tallone:false, disco:[36000,110], alb:22000, pmax:300,
  rigido:[1,1], rollo:[.72,.78], bracci:[.04,.05], dif:[60,.05], fren:[[44000,60,16,400,700],[40000,55,15,400,700]], aspira:[1.2,2.95], telaio:320000, guida:[95000,.09], alberi:[420000,.03], secco:[1700,1900], devia:.045, pneumatici:.13,
  punti:[[3.36,.72,-.95],[3.36,.72,.95],[3.4,.75,0],[2.95,.62,-1.05],[2.95,.62,1.05],[1.2,.66,-1.0],[1.2,.66,1.0],[0,.68,-1.12],[0,.68,1.12],[-1.05,.68,-1.12],[-1.05,.68,1.12],[.4,.72,0],[-.8,.8,0],[1.975,.36,.12,0],[1.975,.46,-.5,0],[-1.975,.36,.05,1],[-1.975,.46,-.5,1],[-1.975,.46,.5,1],[-3.1,1.0,-1.1],[-3.1,1.0,1.1],[-3.72,1.18,-1.1],[-3.72,1.18,1.1],[3.2,2,-1.1],[3.2,2,1.1],[3,3.05,-1],[3,3.05,1],[1.3,3.5,-1.15],[1.3,3.5,1.15],[-1.2,3.5,-1.15],[-1.2,3.5,1.15],[-3.55,3.5,-1.15],[-3.55,3.5,1.15],[-1.2,2.4,-1.2],[-1.2,2.4,1.2]] };
const AUTO={vitara:VITARA,crawler:CRAWLER,camion:CAMION};
const coppia=g=>{ const t=VIT.cop; for(let i=1;i<t.length;i++) if(g<=t[i][0]) return t[i-1][1]+(t[i][1]-t[i-1][1])*(g-t[i-1][0])/(t[i][0]-t[i-1][0]); return 0; };
let VIT,lf,lr,F0,HUB,WX,WZ,PUNTI;
function usa(nome){ VIT=AUTO[nome]||VITARA; lf=VIT.L*(1-VIT.ant); lr=VIT.L*VIT.ant; F0=[VIT.m*G*VIT.ant/2,VIT.m*G*(1-VIT.ant)/2]; HUB=F0.map(f=>VIT.R-f/VIT.kt-VIT.h); WX=[lf,lf,-lr,-lr]; WZ=[-VIT.c/2,VIT.c/2,-VIT.c/2,VIT.c/2]; PUNTI=VIT.punti.map(([x,y,z,p])=>[x-(VIT.L/2-lf),y-VIT.h,z,p]); return VIT; }
usa('vitara');
function nuova(x,y,z,dir){ const a=-dir/2; return {x,y,z,q:[0,Math.sin(a),0,Math.cos(a)],vx:0,vy:0,vz:0,wx:0,wy:0,wz:0,we:90,mar:1,folle:0,attesa:0,st:0,trazione:'4H',blocco:0/*1 dietro, 2 davanti, 3 tutti e due*/,bar:VIT.bar[0],auto:true,
  r:[0,1,2,3].map(i=>({c:0,vc:0,om:0,ex:0,ey:0,giro:0,N:0,D:0,n:[0,1,0],scavo:0,af:0,strizza:0,fondo:0,acqua:0,P:[0,0,0]})),urto:0,striscia:0,acqua:0,f:[1,0,0],u:[0,1,0],d:[0,0,1],ax:0,vF:0,avorio:0,pa:[0,G,0],pw:[0,0,0],asse:[0,0],alb:[0,0],Tf:[15,15],bagnati:[0,0],rompi:false,eventi:[],storto:0,tFr:20,bruciata:false,scorta:true,turbo:0,torce:0,cede:0,tw:0,fr:0,spento:false,annega:0,riavvia:0}; }
function assi(S){ const [x,y,z,w]=S.q; S.f=[1-2*(y*y+z*z),2*(x*y+z*w),2*(x*z-y*w)]; S.u=[2*(x*y-z*w),1-2*(x*x+z*z),2*(y*z+x*w)]; S.d=[2*(x*z+y*w),2*(y*z-x*w),1-2*(x*x+y*y)]; }
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], norma=a=>{ const l=Math.hypot(a[0],a[1],a[2])||1; return [a[0]/l,a[1]/l,a[2]/l]; }, cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const rapporto=S=>(S.mar<0?-VIT.rm:VIT.mar[S.mar-1])*VIT.fin*(S.trazione==='4L'?VIT.rid:1);
function cambio(S,c,DT){ // automatismo del cambio manuale: sceglie la marcia come farebbe chi guida
  S.attesa=Math.max(0,S.attesa-DT); S.folle=Math.max(0,S.folle-DT); const v=S.vF,giri=S.we*9.549; if(c.retro){ if(S.mar>0){ S.mar=-1; S.folle=.3; } return; } if(S.mar<0){ S.mar=1; S.folle=.3; return; }
  if(!S.auto){ if(c.marcia){ const m=clamp(S.mar+c.marcia,1,VIT.mar.length); if(m!==S.mar){ S.mar=m; S.folle=.3; } } return; }
  const k=VIT.limite/6300,g=Math.abs(v)/VIT.R*rapporto(S)*9.549/k, slitta=Math.max(...S.r.map(r=>Math.abs(r.om)))*VIT.R-Math.abs(v)>2.5; if(S.attesa>0||S.folle>0)return;
  if(VIT.salti){ const [a,b,d,e]=VIT.salti,g=Math.abs(v)/VIT.R*rapporto(S)*9.549; const cala=9.81*Math.max(0,S.f[1])*.45,dopo=m=>Math.max(0,Math.abs(v)-cala)/VIT.R*rapporto(S)*9.549*VIT.mar[m-1]/VIT.mar[S.mar-1]; /* in salita, col cambio in folle, il camion rallenta: si sale di marcia solo se poi il motore tira ancora */ if(S.mar<VIT.mar.length&&g>a+c.gas*c.gas*b&&!slitta&&S.ax>-.6&&!(c.freno>.1)&&(q=>q>750&&coppia(q)*.8*VIT.eff*rapporto(S)*VIT.mar[S.mar]/VIT.mar[S.mar-1]/VIT.R>1.2*VIT.m*9.81*Math.max(0,S.f[1]))(dopo(S.mar+1))){ S.mar++; S.folle=.38; S.attesa=.55; } else if(S.mar>1&&g<d+(c.freno>.1?0:c.gas*e)&&g*VIT.mar[S.mar-2]/VIT.mar[S.mar-1]<VIT.limite*.88){ S.mar--; while(S.mar>1&&cala>.5&&dopo(S.mar)<1250&&!(c.freno>.1)) S.mar--; S.folle=.3; S.attesa=c.gas>.5?1:.25; } return; }
  if(S.mar<5&&g>2500+c.gas*c.gas*2900&&!slitta&&(S.ax>-.4||g>5400)&&!(c.freno>.1)){ S.mar++; S.folle=.32; S.attesa=.7; }
  else if(S.mar>1&&g<(c.freno>.1||c.gas<.1?1350:1500+c.gas*1500)){ const p=v/VIT.R*VIT.mar[S.mar-2]*VIT.fin*(S.trazione==='4L'?VIT.rid:1)*9.549; if(p<5300*k){ S.mar--; S.folle=.28; S.attesa=c.gas>.5?1.6:.4; } } }
// c: gas, freno, sterzo (rad alle ruote), mano, retro, marcia, tiro (verricello: {x,y,z})
function passo(S,c,T,DT){
  cambio(S,c,DT); assi(S); { const [K,b]=VIT.guida,l=S.r[0],o=S.r[1],M=(l.spinge||0)*b-(o.spinge||0)*b-(l.torna||0)-(o.torna||0); S.cede+=(clamp(M/K,-.1,.1)-S.cede)*Math.min(1,DT*28); } S.st=c.sterzo+S.cede; /* le ruote tirano sullo sterzo: braccetti e mani cedono un poco */ if(VIT.pneumatici){ S.fr+=(c.freno-S.fr)*Math.min(1,DT/VIT.pneumatici); c={...c,freno:c.freno<.01&&S.fr<.02?0:S.fr}; } const dt=DT/SUB,m=VIT.m,ms=m-4*VIT.mw,PR=VIT.mw*G,R0=VIT.R,basso=clamp((VIT.bar[0]-S.bar)/(VIT.bar[0]-VIT.bar[1]),0,1),PM=VIT.schiaccia-.01,kt=VIT.kt*(1-.42*basso); T.massi=!!VIT.massi;
  // geometria di Ackermann: la ruota interna alla curva sterza più di quella esterna
  const tg=Math.tan(S.st); S.sa=[-1,1].map(l=>Math.atan(tg/(1-l*tg*VIT.c/(2*VIT.L)))); if(S.storto) S.sa[S.storto<0?0:1]+=S.storto; const cs=S.sa.map(Math.cos),ss=S.sa.map(Math.sin);
  const pes=[0,0,0,0,0]; S.acqua=0; let livello=-1e9; let volume=0;
  const sp=Math.atan(VIT.devia*(S.r[2].c-S.r[3].c)/VIT.c*2),cp=Math.cos(sp),sn=Math.sin(sp); let corX=0,corZ=0; // inclinandosi, i bracci fanno sterzare un poco il ponte dietro
  // ---- contatto col terreno: piano sotto ogni ruota, più gli spigoli che la gomma incontra davanti e dietro
  for(let i=0;i<4;i++){ const w=S.r[i],an=i<2,{f,u,d}=S,Y=HUB[an?0:1]+w.c; w.P=[S.x+f[0]*WX[i]+u[0]*Y+d[0]*WZ[i],S.y+f[1]*WX[i]+u[1]*Y+d[1]*WZ[i],S.z+f[2]*WX[i]+u[2]*Y+d[2]*WZ[i]]; const P=w.P;
    w.fw=an?[0,1,2].map(k=>f[k]*cs[i]+d[k]*ss[i]):[f[0]*cp+d[0]*sn,f[1]*cp+d[1]*sn,f[2]*cp+d[2]*sn]; T.tocca=null; let sas=null; const e=VIT.orma,hx=T.quota(P[0]+e,P[2]),kx=T.quota(P[0]-e,P[2]),hz=T.quota(P[0],P[2]+e),kz=T.quota(P[0],P[2]-e),h0=T.quota(P[0],P[2]); sas=T.tocca;
    T.pesi(P[0],P[2],pes); let mu=0,rr=0,mo=0,b=0,q=0; for(let k=0;k<5;k++){ mu+=pes[k]*FONDI[k].mu*VIT.presa[k]; rr+=pes[k]*FONDI[k].rr; mo+=pes[k]*FONDI[k].molle*VIT.largo; if(pes[k]>q){ q=pes[k]; b=k; } } w.fondo=b; w.mo=mo; w.pol=0; for(let k=0;k<5;k++) w.pol+=pes[k]*FONDI[k].polvere;
    // affondamento nel morbido: cresce quando la ruota pattina e scava, si riprende avanzando; gomme sgonfie galleggiano
    const strizza=Math.abs(w.sl||0),av=Math.hypot(S.vx,S.vz); w.scavo=clamp(w.scavo+DT*(mo>.05&&w.N>200?strizza*.028*mo*(1-.45*basso):0)-DT*w.scavo*(av*.55+(mo<.05?3:0)),0,.2*mo+.001); w.af=(mo*.055*(1-.5*basso)/(1+Math.max(0,-(T.solco||0))/.05)+w.scavo*(S.segna?.4:1))*(w.N>50?1:.6);
    const H=(hx+kx+hz+kz+2*h0)/6-w.af; let n=norma([(kx-hx)/(2*e),1,(kz-hz)/(2*e)]),D=R0-(P[1]-H)*n[1]; const t=norma(cross(n,cross(w.fw,n)));
    let ex=[0,0,0],best=Math.max(D,0); for(const a of [-.95,-.5,.5,.95]){ const ca=Math.cos(a),sa=Math.sin(a),r=[-n[0]*ca+t[0]*sa,-n[1]*ca+t[1]*sa,-n[2]*ca+t[2]*sa],y=P[1]+R0*r[1],p=Math.min(PM,(T.quota(P[0]+R0*r[0],P[2]+R0*r[2])-w.af-y)*Math.max(.25,-r[1])),k=p-Math.max(D,0)-.012; if(k>0){ if(p>best) sas=T.tocca||sas; ex[0]-=r[0]*k*2; ex[1]-=r[1]*k*2; ex[2]-=r[2]*k*2; best=Math.max(best,p); } }
    if(best>Math.max(D,0)){ const k=Math.max(D,.004); n=norma([n[0]*k+ex[0],n[1]*k+ex[1],n[2]*k+ex[2]]); D=best; }
    w.fango=clamp((w.fango||0)+DT*(b===3&&w.N>100?.5+Math.abs(w.om)*.05:-(.04+Math.abs(w.om)*.012+(w.acqua>0?1:0))),0,1);
    w.n=n; w.D=Math.min(D,VIT.schiaccia); w.mu=mu*(1+basso*(b===4?-.04:b===3?.3:.13))*(1-w.fango*(b===3?.08:.28))*(w.giu?.72:1); w.kt=kt*(w.giu?.17:1); w.rr=rr*(b===4||b===2?1+.8*basso:1-.35*basso)+w.af*1.35+(S.segna?w.comp||0:0)+(w.giu?.07:0); const ac=T.acqua; w.acqua=Math.max(0,ac-(P[1]-R0)); if(w.acqua>0){ w.mu*=.88; S.acqua=Math.max(S.acqua,w.acqua); livello=Math.max(livello,ac); volume+=clamp((ac-(S.y-.25))/.9,0,1)*.25; }
    w.t=norma(cross(n,cross(w.fw,n))); w.s=cross(w.t,n); w.br=[P[0]-n[0]*(R0-w.D)-S.x,P[1]-n[1]*(R0-w.D)-S.y,P[2]-n[2]*(R0-w.D)-S.z]; w.hr=[P[0]-S.x,P[1]-S.y,P[2]-S.z]; w.sl=0; w.sas=sas;
    if(w.acqua>0&&T.corre){ const g=T.corre,dx=g[3]-g[0],dz=g[4]-g[1],l=Math.hypot(dx,dz)||1,q=(g[5]-g[2])/l,v=Math.min(3,12.6*Math.sqrt(Math.abs(q)))*(q>0?-1:1); corX+=dx/l*v/4; corZ+=dz/l*v/4; } }
  // ---- scocca contro terreno, alberi, massi e muri
  const C=[]; S.striscia=0; for(const p of PUNTI){ const {f,u,d}=S,py=p[3]===undefined?p[1]:p[1]+(S.r[p[3]*2].c+S.r[p[3]*2+1].c)/2,b=[f[0]*p[0]+u[0]*py+d[0]*p[2],f[1]*p[0]+u[1]*py+d[1]*p[2],f[2]*p[0]+u[2]*py+d[2]*p[2]],x=S.x+b[0],z=S.z+b[2],y=S.y+b[1],h=T.quota(x,z); if(h>y-.03){ p.sas=T.tocca; const e=.25,n=VIT.massi?norma([T.quota(x-e,z)-T.quota(x+e,z),2*e,T.quota(x,z-e)-T.quota(x,z+e)]):norma([T.suolo(x-e,z,false)-T.suolo(x+e,z,false),2*e,T.suolo(x,z-e,false)-T.suolo(x,z+e,false)]); C.push({b,n,D:Math.min(.35,(h-y)*n[1]),k:70000,mu:.42,sas:p.sas}); } }
  { const fx=S.f[0],fz=S.f[2],l=Math.hypot(fx,fz)||1,a=fx/l,b=fz/l,[QL,QW,QO]=VIT.ing,ox=S.x-a*QO,oz=S.z-b*QO,basso_=S.u[1]>.4; if(basso_){ for(const o of T.ostacoli(S.x,S.z,QL+.7,S.oo||(S.oo=[]))){ if(T.sormonta(o)||S.y-.3>o.y+(o.t===2?o.r*1.1:99)) continue; const u=(o.x-ox)*a+(o.z-oz)*b,v=-(o.x-ox)*b+(o.z-oz)*a,cu=clamp(u,-QL,QL),cv=clamp(v,-QW,QW); let nu=cu-u,nv=cv-v,q=Math.hypot(nu,nv),pen; if(q<1e-4){ const eu=QL-Math.abs(u),ev=QW-Math.abs(v); if(eu<ev){ nu=-Math.sign(u); nv=0; pen=eu+o.r; } else { nu=0; nv=-Math.sign(v); pen=ev+o.r; } } else { nu/=q; nv/=q; pen=o.r-q; } if(pen>0) C.push({b:[cu*a-cv*b,-.05,cu*b+cv*a],n:[nu*a-nv*b,0,nu*b+nv*a],D:Math.min(pen,.4),k:110000,mu:.25,ob:1}); }
    for(const [pu,pv] of [[QL,-QW],[QL,QW],[-QL-.02,-QW],[-QL-.02,QW],[QL,0],[-QL-.02,0],[0,-QW-.02],[0,QW+.02]]){ const x=ox+pu*a-pv*b,z=oz+pu*b+pv*a,e=T.inMuro(x,z,0); if(e&&S.y-.4<e.y+e.h){ const u=(x-e.x)*e.c+(z-e.z)*e.s,v=-(x-e.x)*e.s+(z-e.z)*e.c,du=e.l/2-Math.abs(u),dv=e.p/2-Math.abs(v),n=du<dv?[Math.sign(u)*e.c,0,Math.sign(u)*e.s]:[-Math.sign(v)*e.s,0,Math.sign(v)*e.c]; C.push({b:[pu*a-pv*b,0,pu*b+pv*a],n,D:Math.min(du,dv,.4),k:110000,mu:.3,ob:1}); } } } }
  S.urto=0;
  // ---- aria: a 2000 m ce n'è il 18% in meno, per il motore e per la resistenza
  const aria=Math.pow(clamp(1-2.2558e-5*S.y,.5,1),4.256),fiato=1-(1-aria)*(VIT.turbo??1),gr=VIT.gr||1,fr0=VIT.fr0||80; // il turbo recupera gran parte della quota
  // ---- motore annegato se l'acqua arriva alla presa d'aria; riparte all'asciutto insistendo col gas
  { const [ax,ay]=VIT.aspira,sotto=livello>S.y+S.f[1]*ax+S.u[1]*(ay-VIT.h); S.annega=sotto?S.annega+DT:0; if(S.annega>.35)S.spento=true; S.riavvia=S.spento&&!sotto&&c.gas>.1?S.riavvia+DT:0; if(S.riavvia>1.6){ S.spento=false; S.we=95; } }
  // ---- freni: si scaldano, si raffreddano con l'aria, si bagnano nei guadi
  const presaF=[0,1].map(a=>{ const [C,h0,h1,T0,T1]=VIT.fren[a],V=Math.hypot(S.vx,S.vz),w=S.r[a*2],o=S.r[a*2+1],q=c.freno*(a?VIT.frP:VIT.frA)*(Math.abs(w.om)+Math.abs(o.om))*S.kF?.[a]||0; const t=S.Tf[a]; S.Tf[a]=clamp(t+DT*(q-(h0+h1*V)*(t-15))/C-(S.bagnati[a]>.5?DT*(t-15)*.6:0),15,900); const im=Math.max(w.acqua,o.acqua)>VIT.R*.55; S.bagnati[a]=clamp(S.bagnati[a]+DT*(im?2:-.03-c.freno*.02*Math.abs(w.om)),0,1); return (1-.55*clamp((t-T0)/(T1-T0),0,1))*(1-.4*S.bagnati[a]); }); S.kF=presaF;
  // ---- sottopassi
  const quattro=S.trazione!=='2H',mot=quattro?[0,1,2,3]:[2,3],nM=mot.length,Gr=rapporto(S),FR=VIT.frizione; let fmed=0;
  for(let q=0;q<SUB;q++){
    const om0=S.r[0].om+S.r[1].om+S.r[2].om+S.r[3].om,we0=S.we,lat=[0,0],tor=[0,0],{f,u,d}=S; let Fx=0,Fy=0,Fz=0,Mx=0,My=0,Mz=0; const app=(b,x,y,z)=>{ Fx+=x; Fy+=y; Fz+=z; Mx+=b[1]*z-b[2]*y; My+=b[2]*x-b[0]*z; Mz+=b[0]*y-b[1]*x; }, vel=b=>[S.vx+S.wy*b[2]-S.wz*b[1],S.vy+S.wz*b[0]-S.wx*b[2],S.vz+S.wx*b[1]-S.wy*b[0]];
    const colpo_=w=>{ const J=VIT.mw*(w.fine?1:ms/m)*w.vc/dt; w.fine=true; app(w.hr,J*u[0],J*u[1],J*u[2]); w.vc=0; }; // a fine corsa la ruota passa il suo slancio alla scocca
    for(let i=0;i<4;i++){ const w=S.r[i],a=i<2?0:1,o=S.r[i^1],vh=vel(w.hr); const vn=dot(vh,w.n)+w.vc*dot(u,w.n); w.D-=vn*dt; const N=w.N=w.D>0?clamp(w.kt*w.D+Math.max(0,w.D-VIT.cerchio)*7e5*gr-VIT.ct*vn,0,VIT.nmax||42000):0; // oltre una certa schiacciata il cerchio batte a terra
      const vc=vel(w.br),Re=R0-Math.max(0,w.D)*.4,vx=dot(vc,w.t),vy=dot(vc,w.s),sl=vx-w.om*Re; let Fl=0,Fs=0; w.sl=sl; w.sv=Math.hypot(sl,vy);
      if(N>0){ const roll=Math.max(Math.abs(w.om*Re),Math.abs(vx)*.3),K=Math.min(VIT.kx||150000,30*N+20000)*(1-.3*basso)*(w.giu?.45:1)/(1+2.2*w.mo),sig=.28; w.ex=(w.ex+sl*dt)/(1+dt*roll/sig); w.ey=(w.ey+vy*dt)/(1+dt*roll/sig); const Fm=N*w.mu*(1.08-.08*Math.min(3,N/VIT.N0))*(1-(w.fondo===4||w.fondo===2?.14:.05)*clamp((w.sv-1)/7,0,1)),e=Math.hypot(w.ex,w.ey),lim=3*Fm/K; if(e>lim){ w.ex*=lim/e; w.ey*=lim/e; } const s=K*Math.min(e,lim)/(Fm||1),F=Fm*(s-s*s/3+s*s*s/27); if(e>1e-9){ const g=Math.min(e,lim); Fl=-F*w.ex/g; Fs=-F*w.ey/g; } const md=Fm*.12; Fl-=clamp(sl*380*gr,-md,md); Fs-=clamp(vy*380*gr,-md,md); } else w.ex=w.ey=0;
      if(w.af>.012) Fs-=N*Math.min(.45,w.af*3.2)*clamp(vy*1.5,-1,1); // nel morbido il fianco della gomma spinge terra: di traverso si scivola meno
     
      if(S.rompi&&N>0){ const Fr=Math.max(0,w.D-VIT.cerchio)*7e5*gr; if(!w.giu&&w.fondo!==3){ // pizzicata tra cerchio e sasso, o tallone che esce dal cerchio a bassa pressione
          if(Fr>VIT.taglia){ w.taglio=(w.taglio||0)+dt*70*(Fr/VIT.taglia); if(w.taglio>1){ w.giu=1; S.eventi.push('fora'+i); } }
          w.stalla=!VIT.tallone&&basso>.5&&Math.abs(Fs)>N*.62&&N>F0[a]*1.25&&Math.abs(vx)>4.5?(w.stalla||0)+dt:0; if(w.stalla>.18){ w.giu=2; S.eventi.push('stalla'+i); } }
        if(a===0&&Fr>VIT.taglia*2.1&&!S.storto){ S.storto=(i?1:-1)*.07; S.eventi.push('sterzo'); } }
      const res=w.rr*N*clamp(vx*2,-1,1),aq=w.acqua>0?clamp(330*w.acqua*w.acqua*vx*Math.abs(vx)*1.6+160*w.acqua*vx,-3500,3500):0;
      const cx=(Fl-res-aq),F=[w.n[0]*N+w.t[0]*cx+w.s[0]*Fs,w.n[1]*N+w.t[1]*cx+w.s[1]*Fs,w.n[2]*N+w.t[2]*cx+w.s[2]*Fs],Fu=dot(F,u); if(w.sas&&N>20){ const g=w.sp||(w.sp=[0,0,0]); g[0]-=F[0]/SUB; g[1]+=F[1]/SUB; g[2]-=F[2]/SUB; }
      const z_=(i&1?1:-1)*S.torce*(a?-.25:.25)*VIT.c,cc=w.c+z_,med=(w.c+o.c)/2,dif=(w.c-o.c)/2+z_; let Fm_=Math.max(0,F0[a]-PR+VIT.kS[a]*(med+dif*VIT.rollio[a]))+(w.vc>0?VIT.cB[a]:VIT.cR[a])*1.25*w.vc/(1+Math.abs(w.vc)/1.2)+VIT.secco[a]*clamp(w.vc/.03,-1,1); if(cc>VIT.su[a]) { const g=cc-VIT.su[a]; Fm_+=(g*120000+g*g*2.4e6+Math.max(0,w.vc)*2500)*gr; } 
      
      // i bracci e il centro di rollio portano una parte delle forze direttamente, senza passare dalle molle
      const Fd=dot(F,d),Ff=dot(F,f),br=(a?-1:1)*VIT.bracci[a]*Ff,V=(i&1?-1:1)*S.asse[a]/VIT.c+br; lat[a]+=Fd;
      const pa=S.pa,pw=S.pw,h=w.hr,az=(pa[0]+pw[1]*h[2]-pw[2]*h[1])*u[0]+(pa[1]+pw[2]*h[0]-pw[0]*h[2])*u[1]+(pa[2]+pw[0]*h[1]-pw[1]*h[0])*u[2]; w.vc+=dt*((Fu-Fm_+V)/VIT.mw-az); w.c+=w.vc*dt; tor[a]+=(i&1?1:-1)*Fm_*VIT.c/2; const cd=w.c+z_; if(cd<VIT.giu[a]){ w.c=VIT.giu[a]-z_; if(w.vc<0) colpo_(w); } else if(cd>VIT.su[a]+.06){ w.c=VIT.su[a]+.06-z_; if(w.vc>0) colpo_(w); } else w.fine=false;
      app(w.br,F[0]-Fu*u[0],F[1]-Fu*u[1],F[2]-Fu*u[2]); app(w.hr,(Fm_-br)*u[0],(Fm_-br)*u[1],(Fm_-br)*u[2]); w.om-=dt*Fl*Re/VIT.Iw; w.Fl=Fl; w.Fs=Fs; if(!a){ const sat=N>50?Math.min(1,Math.abs(Fs)/(N*w.mu)):0; w.torna=Fs*(R0*.05+VIT.orma*.28*(1-sat)); w.spinge=cx+N*dot(w.n,f); } }
    S.torce=clamp(S.torce+dt*20*((tor[1]-tor[0])/2/VIT.telaio-S.torce),-.2,.2); // il telaio si torce: davanti e dietro non rollano uguali
    // coppia che la scocca dà a ogni asse lungo X: forze laterali al centro di rollio, più l'albero di trasmissione sui ponti rigidi
    for(let a=0;a<2;a++){ const Q=-lat[a]*VIT.rollo[a]-(VIT.rigido[a]?S.alb[a]:0); S.asse[a]+=(Q-S.asse[a])*Math.min(1,dt*150); Mx-=S.asse[a]*f[0]; My-=S.asse[a]*f[1]; Mz-=S.asse[a]*f[2]; }
    // motore, frizione, riduttore, differenziali: vincoli risolti a impulsi, quindi rigidi e stabili
    const giri=S.we*9.549,ge=S.spento?0:Math.max(c.gas,clamp(((VIT.minimo||880)-giri)/260,0,.75)); let spinta=1; if(VIT.turbo){ const k=clamp((giri-700)/900,0,1),b=Math.min(1,ge*1.6)*k; spinta=1-.42*Math.max(0,k-S.turbo); S.turbo+=(b-S.turbo)*dt/(b>S.turbo?.65:.3); } let Tm=ge*coppia(giri)*spinta*VIT.eff*fiato-(1-ge)*(15+giri*.0072)*VIT.attrito; if(VIT.motofreno&&c.gas<.02&&giri>850) Tm-=VIT.motofreno*Math.min(1,.4+c.freno*3)*clamp((giri-850)/900,0,1); if(VIT.vmax&&S.vF>VIT.vmax-.6) Tm*=Tm>0?clamp((VIT.vmax+.3-S.vF)/.9,0,1):1; if(giri>VIT.limite) Tm=VIT.motofreno?Math.min(Tm,-45*VIT.attrito):-45*VIT.attrito; S.we=Math.max(0,S.we+dt*Tm/VIT.J);
    const giriR=()=>{ let s=0; for(const i of mot) s+=S.r[i].om; return s/nM*Gr; }; let cap=0,imp=0; const wr=giriR(); if(S.folle<=0&&c.frizione!==true&&!S.spento){ const pari=Math.abs(S.we-wr)<12||S.preso&&wr>0; cap=pari&&(S.preso?S.we:wr)>FR[3]?FR[0]:c.gas>.02||wr>fr0-2?FR[0]*clamp((S.we-(fr0+c.gas*FR[1]))/55,0,1):0; if(c.gas>.02&&wr>0&&S.we-wr<40&&S.we>fr0+15) cap=Math.max(cap,FR[2]); if(c.freno>.3&&wr<fr0+5) cap=0; cap*=S.bruciata?.3:1-.45*clamp((S.tFr-260)/160,0,1); }
    const omA=[S.r[0].om+S.r[1].om,S.r[2].om+S.r[3].om];
    // alberi e semiassi si avvitano come molle e hanno un piccolo gioco: la coppia arriva alle ruote con uno strappo morbido, poi la frizione slitta oltre il suo limite
    let scorre=0; if(cap>0){ const k=VIT.alberi[0]/(Gr*Gr),gi=VIT.alberi[1]*Math.abs(Gr)/2,Jr=1/(1/VIT.J+Gr*Gr/(nM*VIT.Iw)),rel=S.we-wr; S.tw+=rel*dt; const e=S.tw-clamp(S.tw,-gi,gi),co=Math.min(1.1*Math.sqrt(k*Jr),.4*Jr/dt); let Tt=e?k*e+co*rel:0; if(Math.abs(Tt)>cap){ Tt=Math.sign(Tt)*cap; S.tw=Math.sign(Tt)*(gi+Math.min(Math.abs(e),cap/k)); scorre=Math.abs(rel); } S.preso=!scorre; imp=Tt*dt; S.we-=imp/VIT.J; for(const i of mot) S.r[i].om+=imp*Gr/(nM*VIT.Iw); } else { S.tw=0; S.preso=false; }
    for(let k=0;k<3;k++){ if(quattro){ const e=(S.r[0].om+S.r[1].om-S.r[2].om-S.r[3].om)/4; S.r[0].om-=e; S.r[1].om-=e; S.r[2].om+=e; S.r[3].om+=e; } if(S.blocco&1){ const e=(S.r[2].om+S.r[3].om)/2; S.r[2].om=S.r[3].om=e; } if(S.blocco&2&&quattro){ const e=(S.r[0].om+S.r[1].om)/2; S.r[0].om=S.r[1].om=e; } }
    if(S.rompi){ const [C_,h_]=VIT.disco; S.tFr=Math.max(20,S.tFr+(Math.abs(imp)*scorre-h_*(S.tFr-20)*dt)/C_); if(S.tFr>420&&!S.bruciata){ S.bruciata=true; S.eventi.push('frizione'); } }
    for(let a=0;a<2;a++){ const w=S.r[a*2],o=S.r[a*2+1],T_=(w.om+o.om-omA[a])*VIT.Iw/dt; S.alb[a]+=(clamp(T_/VIT.fin,-(VIT.alb||4000),VIT.alb||4000)-S.alb[a])*Math.min(1,dt*60); if(!(S.blocco&(a?1:2))){ const L=(VIT.dif[0]+VIT.dif[1]*Math.abs(S.alb[a]*VIT.fin))*dt,p=clamp((w.om-o.om)*VIT.Iw/2,-L,L); w.om-=p/VIT.Iw; o.om+=p/VIT.Iw; } }
    for(let i=0;i<4;i++){ const w=S.r[i],b=(c.freno*(i<2?VIT.frA*presaF[0]:VIT.frP*presaF[1])+(i>1&&c.mano?VIT.mano:0)+(S.blocco&1||i<2&&!quattro?0:4))*dt/VIT.Iw; w.om=Math.abs(w.om)<=b?0:w.om-Math.sign(w.om)*b; w.giro+=w.om*dt; }
    // ruote e motore che accelerano spingono la scocca al contrario: in aria il gas alza il muso, da fermi la sgasata la fa rollare
    { const k=(S.r[0].om+S.r[1].om+S.r[2].om+S.r[3].om-om0)*VIT.Iw/dt,j=(S.we-we0)*VIT.J/dt; Mx+=k*d[0]+j*f[0]; My+=k*d[1]+j*f[1]; Mz+=k*d[2]+j*f[2]; }
    // scocca
    for(const k of C){ const v=vel(k.b),vn=dot(v,k.n); k.D-=vn*dt; if(k.D<=0)continue; const N=clamp((k.k*k.D-(vn<0?5200:900)*vn)*gr,0,60000*gr),t=[v[0]-k.n[0]*vn,v[1]-k.n[1]*vn,v[2]-k.n[2]*vn],l=Math.hypot(...t),A=Math.min(k.mu*N,l*2600*gr)/(l||1); const bx=k.n[0]*N-t[0]*A,by=k.n[1]*N-t[1]*A,bz=k.n[2]*N-t[2]*A; app(k.b,bx,by,bz); if(k.sas) T.spingi(k.sas,-bx,by,-bz,dt); if(-vn>S.urto)S.urto=-vn; if(S.rompi&&k.ob&&-vn>4.5&&!S.storto&&dot(k.b,f)>VIT.L*.4){ S.storto=(dot(k.b,d)<0?-1:1)*.07; S.eventi.push('sterzo'); } S.striscia=Math.max(S.striscia,k.ob?0:l*Math.min(1,N/3000/gr)); }
    const V=Math.hypot(S.vx,S.vy,S.vz); const ra=.61*aria*VIT.CxA*V; Fx-=ra*S.vx; Fy-=ra*S.vy; Fz-=ra*S.vz;
    if(volume>0){ const p=volume*1.05*1000*G*.62,r=volume*900; Fy+=p; const ux=S.vx-corX,uz=S.vz-corZ,U=Math.hypot(ux,uz),la=(ux*d[0]+uz*d[2])*r*1.6; Fx-=ux*r*(1+U*.4)+la*d[0]; Fz-=uz*r*(1+U*.4)+la*d[2]; /* la corrente spinge verso valle, di più sul fianco */ Fy-=S.vy*r*2; const e=1-volume*dt*1.2; S.wx*=e; S.wz*=e; S.wy*=e; }
    if(c.tiro){ const [gx,gy]=VIT.gancio,b=[f[0]*gx+u[0]*gy,f[1]*gx+u[1]*gy,f[2]*gx+u[2]*gy],r=[c.tiro.x-S.x-b[0],c.tiro.y-S.y-b[1],c.tiro.z-S.z-b[2]],l=Math.hypot(...r); if(l>1.4){ const n=norma(r),v=dot(vel(b),n),F=clamp((.75-v)*30000*gr,0,VIT.tiro||VIT.m*15.6); app(b,n[0]*F,n[1]*F,n[2]*F); } }
    const af=(Fx*f[0]+Fy*f[1]+Fz*f[2])/m; fmed+=af/SUB;
    // lungo l'asse delle sospensioni la scocca si muove senza il peso di ruote e ponti, negli altri versi tutto insieme
    const su_=(Fx*u[0]+Fy*u[1]+Fz*u[2])*(1/ms-1/m); S.pa=[Fx/m+u[0]*su_,Fy/m+u[1]*su_,Fz/m+u[2]*su_]; S.vx+=dt*S.pa[0]; S.vy+=dt*(S.pa[1]-G); S.vz+=dt*S.pa[2]; S.x+=S.vx*dt; S.y+=S.vy*dt; S.z+=S.vz*dt;
    // rotazione, con i momenti d'inerzia veri della macchina
    { const L=VIT.Iw*(S.r[0].om+S.r[1].om+S.r[2].om+S.r[3].om); Mx+=L*(S.wy*d[2]-S.wz*d[1]); My+=L*(S.wz*d[0]-S.wx*d[2]); Mz+=L*(S.wx*d[1]-S.wy*d[0]); } // effetto giroscopico delle ruote
    const wx0=S.wx,wy0=S.wy,wz0=S.wz,I=VIT.I,wb=[S.wx*f[0]+S.wy*f[1]+S.wz*f[2],S.wx*u[0]+S.wy*u[1]+S.wz*u[2],S.wx*d[0]+S.wy*d[1]+S.wz*d[2]],M=[Mx*f[0]+My*f[1]+Mz*f[2],Mx*u[0]+My*u[1]+Mz*u[2],Mx*d[0]+My*d[1]+Mz*d[2]];
    wb[0]+=dt*(M[0]-(I[2]-I[1])*wb[1]*wb[2])/I[0]; wb[1]+=dt*(M[1]-(I[0]-I[2])*wb[2]*wb[0])/I[1]; wb[2]+=dt*(M[2]-(I[1]-I[0])*wb[0]*wb[1])/I[2];
    S.wx=f[0]*wb[0]+u[0]*wb[1]+d[0]*wb[2]; S.wy=f[1]*wb[0]+u[1]*wb[1]+d[1]*wb[2]; S.wz=f[2]*wb[0]+u[2]*wb[1]+d[2]*wb[2]; S.pw=[(S.wx-wx0)/dt,(S.wy-wy0)/dt,(S.wz-wz0)/dt]; const Q=S.q,h=dt/2,[a,b,e,g]=Q; Q[0]+=h*(S.wx*g+S.wy*e-S.wz*b); Q[1]+=h*(S.wy*g+S.wz*a-S.wx*e); Q[2]+=h*(S.wz*g+S.wx*b-S.wy*a); Q[3]+=h*(-S.wx*a-S.wy*b-S.wz*e); const l=Math.hypot(...Q); for(let k=0;k<4;k++)Q[k]/=l; assi(S);
  }
  if(T.spingi){ for(const w of S.r) if(w.sas&&w.sp){ T.spingi(w.sas,w.sp[0],w.sp[1],w.sp[2],DT); w.sp[0]=w.sp[1]=w.sp[2]=0; } T.rotola(DT); }
  // Ogni ruota lascia il segno ogni pochi centimetri. La pressione a terra viene dal gonfiaggio e dal carico; il lavoro per schiacciare la terra frena la ruota (w.comp), quindi il primo passaggio costa più dei successivi.
  if(T.sol&&S.segna) for(let i=0;i<4;i++){ const w=S.r[i],V=Math.hypot(S.vx,S.vz); if(w.N<200){ w.sv_=w.ss_=w.comp=0; continue; } if(V+(w.sv||0)<.06)continue; w.sv_=(w.sv_||0)+V*DT; w.ss_=(w.ss_||0)+Math.min(8,Math.max(0,(w.sv||0)-.05))*DT; if(w.sv_<.05&&w.ss_<.06)continue; const via=Math.min(.3,w.sv_),sl=Math.min(.3,w.ss_); w.sv_=w.ss_=0;
    const x=S.x+w.br[0],z=S.z+w.br[2]; if(T.quota(x,z)-T.suolo(x,z)>.02){ w.comp=0; continue; } T.pesi(x,z,pes); const l=Math.hypot(w.t[0],w.t[2])||1,p=Math.min(VIT.pmax||1e9,S.bar*100+30)*Math.pow(w.N/F0[i<2?0:1],.35)*(1+1.2*Math.min(.8,Math.hypot(w.n[0],w.n[2])/Math.max(.4,w.n[1]))),dz=T.sol.premi(x,z,w.t[0]/l,w.t[2]/l,VIT.orma*.6,via,sl,(w.om*VIT.R-S.vF)>=0?1:-1,p,pes,T.umido(x,z)); w.comp=Math.min(.12,VIT.orma*1.2*p*1000*dz/(1.7*w.N)); }
  S.ax+=(fmed-S.ax)*.1; S.vF=S.vx*S.f[0]+S.vy*S.f[1]+S.vz*S.f[2]; S.becc=Math.asin(clamp(S.f[1],-1,1)); S.roll=Math.atan2(-S.d[1],S.u[1]); // muso su positivo, inclinata a destra positivo
}
const Fisica={AUTO,usa,nuova,passo,assi,giriRuota:rapporto,get VIT(){return VIT},get HUB(){return HUB},get WX(){return WX},get WZ(){return WZ},get xc(){return VIT.L/2-lf}};
if(typeof module!=='undefined') module.exports=Fisica; else self.Fisica=Fisica;
}
