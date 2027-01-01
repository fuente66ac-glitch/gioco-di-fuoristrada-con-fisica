// Fiat 500 F del 1965, costruita a pezzi: guscio tondo, due fari a palla, baffo cromato col marchio, tetto apribile di tela, griglie sul cofano del motore, ruotine da 12 pollici.
// Origine: a terra, a metà del passo. X avanti, Y su, Z destra.
'use strict';
{
const {banco,materiali,due,fuoriZ,gambe,curva}=bancoModelli;
function creaCinquecento(tinta,env){
  const O=officina(env,.92,.8),{G,S,sporco,agg,cubo,estr,colora}=O,V=Fisica.AUTO.cinquecento,A=.92,m=materiali(O,TINTE[tinta]||TINTE.bianco,'#dfe1e0'),B=banco(O,m.M,m.T,m.Go,m.Ce),{compatta,tubo,scritta,targa,passaruota}=B,mTela=O.std('#1a1a1c',.95,0); m.V.envMapIntensity=.45; m.V.roughness=.4; m.V.metalness=.1;
  const Y=.27,r=.3,su=y=>Math.asin((y-Y)/r),arco=x=>[[x-r*Math.cos(su(.24)),.24],[x,Y,r,Math.PI-su(.24),su(.24),true]];
  // in pianta è un uovo: si stringe davanti, dietro e verso l'alto
  const larga=(x,y)=>1-(x>.55?((x-.55)/.95)**2*.3:0)-(x<-.5?((-.5-x)/.98)**2*.24:0)-(y>.72?(y-.72)*.33:0)-(y<.45?(.45-y)**2*.9:0),piega=g=>fuoriZ(g,larga);
  const fitta=(P,sp,b,fori=[])=>estr(P,sp,b,fori);
  agg(piega(fitta([[-1.36,.24],...arco(-A),...arco(A),[1.3,.24],...curva([[1.4,.34],[1.43,.5],[1.38,.68],[1.2,.8],[.9,.865],[.55,.9]]),...curva([[-.9,.9],[-1.15,.82],[-1.34,.64],[-1.43,.42],[-1.36,.24]]).slice(0,-1)],1.3,.05)),m.C);
  // vetri e padiglione tondo
  agg(piega(fitta([...curva([[.58,.86],[.34,1.13],[.12,1.25],[-.25,1.285],[-.65,1.25],[-.88,1.1],[-1.04,.86]])],1.2,.01)),m.V);
  due(s=>{ const g=fitta(curva([[.64,.86],[.38,1.15],[.13,1.275],[-.25,1.31],[-.68,1.275],[-.92,1.12],[-1.1,.84]]),.045,.008,[[[.46,.9],[.27,1.12],[.08,1.215],[-.32,1.235],[-.32,.9]],[[-.42,.9],[-.42,1.23],[-.64,1.205],[-.8,1.08],[-.9,.9]]]); g.translate(0,0,s*.607); agg(piega(g),m.C); });
  { const P=curva([[.15,1.25],[-.05,1.3],[-.3,1.315],[-.6,1.295],[-.8,1.21]]),g=estr([...P,...P.map(q=>[q[0],q[1]-.05]).reverse()],1.19,.012); agg(piega(g),m.C); const T=curva([[.1,1.285],[-.05,1.318],[-.3,1.333],[-.58,1.312]]),t=estr([...T,...T.map(q=>[q[0],q[1]-.03]).reverse()],.86,.01); agg(t,mTela); for(const [x,y] of [[-.02,1.322],[-.2,1.336],[-.38,1.332]]) cubo(.02,.008,.84,m.N,x,y,0); }
  // muso: fari tondi cromati, frecce sotto, baffo col fregio, cofano appena segnato
  const tondo=(q,x,y,z,mat,sp=.03,a=0)=>{ const g=new THREE.CylinderGeometry(q,q*.96,sp,26); g.rotateZ(-Math.PI/2+a); return agg(g,mat,x,y,z); };
  due(s=>{ const g=new THREE.SphereGeometry(.125,22,16); g.scale(.95,1,1); agg(g,m.C,1.31,.665,s*.4); tondo(.108,1.405,.67,s*.4,m.M,.05,.06); tondo(.094,1.432,.672,s*.4,m.F,.02,.06); tondo(.034,1.425,.49,s*.4,m.A,.05); });
  tondo(.045,1.425,.6,0,m.R,.02,.1); due(s=>{ const b=cubo(.014,.018,.17,m.M,1.4,.6,s*.125); b.rotation.y=-s*.16; }); targa(.07,.07,scritta('FIAT','','#f2f3f2',96,96,42),1.438,.601,0,Math.PI/2);
  cubo(.02,.01,.72,m.N,1.16,.823,0); cubo(.5,.012,.014,m.M,.95,.866,0).rotation.z=-.15;
  // paraurti a lama, pedane, maniglie, gocciolatoio, specchietto
  for(const [x,l] of [[1.47,1],[-1.47,-1]]){ cubo(.03,.07,.8,m.M,x,.34,0); due(s=>{ const b=cubo(.03,.07,.26,m.M,x-l*.045,.34,s*.5); b.rotation.y=-s*l*.35; cubo(.05,.1,.03,m.M,x,.35,s*.24); }); }
  for(const x of [-A,A]) passaruota(x,Y,r,.575,m.C,m.N,.022,.02);
  due(s=>{ cubo(1.0,.016,.012,m.M,0,.33,s*.66); for(const x of [.5,-.36]) cubo(.008,.5,.008,m.N,x,.6,s*.658); cubo(.1,.02,.025,m.M,-.26,.76,s*.655); tondo(.014,-.5,.6,s*.655,m.N); }); { const q=tondo(.055,.48,.99,-.68,m.M,.02); q.rotation.y=.1; cubo(.02,.1,.015,m.M,.49,.93,-.64); }
  due(s=>{ const w=cubo(.28,.01,.014,m.N,.5,.99,s*.2); w.rotation.z=-.85; w.rotation.y=.2; });
  // coda: sportello del motore con le feritoie, griglia sotto il lunotto, fanalini
  for(let i=0;i<6;i++){ const y=.5+i*.045,x=-1.425+i*i*.0042; for(const s of [-1,1]) cubo(.022,.014,.2,m.N,x,y,s*.13); } for(let i=0;i<4;i++) cubo(.02,.012,.56,m.N,-1.08-i*.045,.872-i*.018,0); cubo(.03,.02,.09,m.M,-1.44,.44,0); cubo(.01,.008,.66,m.N,-1.235,.765,0);
  due(s=>{ cubo(.05,.13,.07,m.R,-1.325,.56,s*.475); cubo(.052,.04,.07,m.A,-1.326,.615,s*.475); }); cubo(.03,.035,.07,m.B,-1.45,.395,.2); { const q=new THREE.CylinderGeometry(.02,.02,.16,10); q.rotateZ(Math.PI/2); agg(q,m.M,-1.44,.24,-.28); }
  targa(.24,.055,scritta('Nuova 500','','#e9ebea',256,60,54),-1.3,.715,.28,-Math.PI/2); targa(.3,.08,scritta('CN 1965','#17181a','#f4f4ee',230,62,48),1.49,.345,0,Math.PI/2); targa(.27,.17,scritta('CN 1965','#17181a','#f4f4ee',230,130,58),-1.455,.5,0,-Math.PI/2);
  // sotto: pianale, motore e cambio dietro, balestra di traverso davanti
  cubo(2.3,.04,.95,m.T,.05,.22,0); cubo(.45,.28,.5,m.T,-1.1,.33,0); cubo(.4,.2,.26,m.T,-.75,.28,0); cubo(.05,.025,.85,m.T,A,.2,0); { const q=new THREE.CylinderGeometry(.06,.06,.44,12); q.rotateX(Math.PI/2); agg(q,m.M,-1.33,.22,0); }
  compatta(S);
  const g=gambe(O,m,B,V,A,{ruota:B.ruote(V.R,.062,.155,0,.04,0),mz:.36,molle:[0,1],yc:.25,zc:.14,alto:.46});
  // coppa cromata al posto delle razze
  for(const [i,{w}] of g.ruote.entries()){ const l=i%2?1:-1,c=new THREE.CylinderGeometry(.15,.15,.03,24); c.rotateX(Math.PI/2); O.agg(c,m.Ce,0,0,l*.03,w); const q=new THREE.SphereGeometry(.085,18,10); q.scale(1,1,.35); O.agg(q,m.M,0,0,l*.045,w); }
  return {G,S,ruote:g.ruote,posa:g.posa,sporco,tinta:colora(m.C),stop:v=>m.R.emissiveIntensity=v?2.4:.15,retro:v=>m.B.emissiveIntensity=v?1.6:0};
}
Object.assign(self,{creaCinquecento});
}
