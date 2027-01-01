// Suzuki Jimny JB74 tre porte, costruita a pezzi: scatola squadrata, cofano piatto, fari tondi dentro la mascherina nera a cinque feritoie, codolini neri, fanali nel paraurti, ruota di scorta sul portellone, due ponti rigidi a molle.
// Origine: a terra, a metà del passo. X avanti, Y su, Z destra.
'use strict';
{
const {banco,materiali,due,fuoriZ}=bancoModelli;
function creaJimny(tinta,env){
  const O=officina(env,1.125,.62),{G,S,sporco,agg,cubo,estr,colora}=O,VJ=Fisica.AUTO.jimny,A=1.125,m=materiali(O,TINTE[tinta]||TINTE.giallo,'#3a3d40'),{compatta,tubo,scritta,targa,ruote:fai,passaruota,ponte,molla}=banco(O,m.M,m.T,m.Go,m.Ce);
  const Y=.36,r=.42,su=y=>Math.asin((y-Y)/r),arco=x=>[[x-r*Math.cos(su(.5)),.5],[x,Y,r,Math.PI-su(.5),su(.5),true]],piega=g=>fuoriZ(g,(x,y)=>1-(y>1.1?(y-1.1)*.1:0)-(x>.9?(x-.9)*.05:0));
  // fianchi dritti, cofano piatto a conchiglia
  agg(piega(estr([[-1.64,.5],...arco(-A),...arco(A),[1.6,.5],[1.66,.6],[1.66,1.0],[1.6,1.05],[.64,1.1],[-1.66,1.1],[-1.68,1.0],[-1.68,.6]],1.48,.025)),m.C);
  agg(piega(estr([[1.6,1.02],[1.55,1.075],[.68,1.13],[.62,1.1],[.62,1.04]],1.3,.018)),m.C); cubo(.05,.02,1.24,m.N,.64,1.118,0);
  // cabina alta e dritta: vetri, montanti, tetto col gocciolatoio
  agg(piega(estr([[.6,1.08],[.27,1.64],[-1.6,1.64],[-1.66,1.08]],1.42,.01)),m.V);
  due(s=>{ const g=estr([[.67,1.08],[.31,1.67],[-1.62,1.67],[-1.69,1.08]],.05,.009,[[[.52,1.15],[.24,1.61],[-.42,1.61],[-.42,1.1],[.3,1.1]],[[-.56,1.15],[-.56,1.61],[-1.5,1.61],[-1.54,1.15]]]); g.translate(0,0,s*.722); agg(piega(g),m.C); });
  agg(piega(estr([[.33,1.64],[.27,1.69],[0,1.715],[-1.55,1.715],[-1.65,1.69],[-1.66,1.64]],1.46,.02)),m.C); due(s=>cubo(1.86,.022,.022,m.N,-.66,1.655,s*.712));
  for(const z of [-.34,.28]){ const w=cubo(.34,.012,.018,m.N,.53,1.24,z); w.rotation.z=-1; w.rotation.y=.25; }
  // portellone che si apre di lato, lunotto, scorta
  { const l=estr([[-.69,1.08],[-.66,1.67],[.66,1.67],[.69,1.08]],.04,.008,[[[-.58,1.2],[-.56,1.58],[.56,1.58],[.58,1.2]]]); l.rotateY(Math.PI/2); l.translate(-1.675,0,0); agg(l,m.C); cubo(.012,.5,.012,m.N,-1.688,.84,-.66); cubo(.03,.14,.035,m.N,-1.695,1.02,-.58); }
  // mascherina nera coi fari tondi e le cinque feritoie, frecce rotonde
  cubo(.04,.27,1.34,m.N,1.655,.87,0); for(let i=0;i<5;i++) cubo(.02,.17,.045,m.G,1.678,.87,(i-2)*.1);
  const tondo=(q,x,y,z,mat,sp=.03)=>{ const g=new THREE.CylinderGeometry(q,q,sp,24); g.rotateZ(Math.PI/2); agg(g,mat,x,y,z); };
  due(s=>{ tondo(.108,1.672,.88,s*.47,m.M); tondo(.094,1.684,.88,s*.47,m.F); tondo(.042,1.68,.9,s*.62,m.A); tondo(.045,1.79,.56,s*.58,m.F); });
  // paraurti neri, quello davanti tagliato verso le ruote; fanali dietro dentro il paraurti
  agg(estr([[1.58,.47],[1.72,.46],[1.79,.52],[1.79,.66],[1.74,.71],[1.58,.71]],1.5,.02),m.G); cubo(.04,.1,.7,m.N,1.785,.6,0);
  agg(estr([[-1.58,.5],[-1.68,.5],[-1.74,.55],[-1.74,.68],[-1.7,.71],[-1.58,.71]],1.5,.02),m.G); due(s=>{ cubo(.03,.075,.14,m.R,-1.738,.63,s*.66); cubo(.032,.075,.07,m.A,-1.738,.63,s*.55); cubo(.032,.075,.06,m.B,-1.738,.63,s*.48); });
  // codolini e soglie di plastica nera, porte, maniglie, specchi squadrati
  for(const x of [-A,A]) passaruota(x,Y,r,.73,m.G,m.N,.085,.062); due(s=>{ cubo(1.34,.13,.06,m.G,0,.49,s*.755); for(const x of [.6,-.5]) cubo(.01,.55,.01,m.N,x,.8,s*.742); cubo(.13,.03,.028,m.N,-.37,1.0,s*.75); cubo(.1,.15,.17,m.N,.5,1.2,s*.86); cubo(.05,.04,.1,m.N,.52,1.13,s*.76); });
  targa(.34,.075,scritta('SUZUKI','','#d5d8da',256,56,54),1.692,.985,0,Math.PI/2); due(s=>targa(.24,.06,scritta('ALLGRIP','','#d0d3d5',256,60,54),.84,.93,s*.744,s>0?0:Math.PI)); targa(.3,.08,scritta('Jimny','','#e9ece9',256,64,58),-1.702,.78,-.45,-Math.PI/2); targa(.4,.09,scritta('JIMNY 1.5','#f4f4ee','#16181a',256,64,46),1.808,.6,0,Math.PI/2); targa(.34,.09,scritta('JIMNY','#f4f4ee','#16181a',256,64,46),-1.755,.6,0,-Math.PI/2);
  // telaio a longheroni, motore per lungo, cambio, riduttore, marmitta
  due(s=>cubo(3.1,.1,.065,m.T,0,.47,s*.36)); for(const x of [1.45,.45,-.5,-1.55]) cubo(.07,.07,.7,m.T,x,.47,0); cubo(.6,.28,.45,m.T,.95,.62,0); cubo(.6,.18,.28,m.T,.35,.46,0); cubo(.3,.17,.34,m.T,-.12,.44,.06); cubo(.5,.16,.5,m.T,-.72,.5,-.08); tubo([[.3,.43,.28],[-1.2,.43,.3],[-1.66,.45,.3]],.025,m.M);
  compatta(S);
  const ponti=[ponte(.2,true,1.2),ponte(.05,false,1.22)],molle=[A,-A].map(x=>[-1,1].map(s=>molla(x-(x<0?.08:0),s*.44))),ruota=fai(VJ.R,.098,.197,5,.07,26);
  const ruote=[0,1,2,3].map(i=>{ const p=new THREE.Group(),l=i%2?1:-1,w=ruota(l); p.add(w); p.position.set(i<2?A:-A,.33,l*VJ.c/2); S.add(p); return {p,w}; }); { const s=ruota(-1); s.rotation.y=Math.PI/2; s.position.set(-1.815,1.0,0); S.add(s); cubo(.1,.12,.12,m.T,-1.72,1.0,0); }
  const pe=VJ.m*9.81/2,riposo=[VJ.R-pe*VJ.ant/VJ.kt,VJ.R-pe*(1-VJ.ant)/VJ.kt];
  return {G,S,ruote,sporco,tinta:colora(m.C),stop:v=>m.R.emissiveIntensity=v?2.4:.15,retro:v=>m.B.emissiveIntensity=v?1.6:0,
    posa(r,sa){ for(let k=0;k<2;k++){ const s=riposo[k]+r[k*2].c,d=riposo[k]+r[k*2+1].c,a=Math.atan2(d-s,VJ.c),p=ponti[k]; p.position.set(k?-A:A,(s+d)/2,0); p.rotation.x=-a; for(let j=0;j<2;j++){ const o=ruote[k*2+j],y=(s+d)/2+(j?1:-1)*Math.tan(a)*.44,q=molle[k][j]; o.p.position.y=j?d:s; o.p.rotation.x=-a; o.p.rotation.y=k?0:-sa[j]; o.w.rotation.z=-r[k*2+j].giro; q.position.y=y+.04; q.scale.y=Math.max(.1,.62-y); } } } };
}
Object.assign(self,{creaJimny});
}
