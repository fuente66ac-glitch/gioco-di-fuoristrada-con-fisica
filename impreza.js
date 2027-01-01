// Subaru Impreza GT Turbo del 1999, berlina, costruita a pezzi: presa d'aria sul cofano, due fendinebbia grandi, alettone alto, cerchi dorati, assetto basso, quattro ruote indipendenti.
// Origine: a terra, a metà del passo. X avanti, Y su, Z destra.
'use strict';
{
const {banco,materiali,due,fuoriZ,gambe,curva}=bancoModelli;
function creaImpreza(tinta,env){
  const O=officina(env,1.26,.75),{G,S,sporco,agg,cubo,estr,colora}=O,V=Fisica.AUTO.impreza,A=1.26,m=materiali(O,TINTE[tinta]||TINTE.blu,'#c79a35'),B=banco(O,m.M,m.T,m.Go,m.Ce),{compatta,tubo,scritta,targa,passaruota}=B,mO=O.std('#7d8990',.12,.5);
  const Y=.32,r=.35,y0=.25,su=Math.asin((y0-Y)/r),arco=x=>[[x-r*Math.cos(su),y0],[x,Y,r,Math.PI-su,su,true]],piega=g=>fuoriZ(g,(x,y)=>1-(y>.82?(y-.82)*.36:0)-(y<.42?(.42-y)*.16:0)-(x>1.35?(x-1.35)**2*.26:0)-(x<-1.5?(-1.5-x)**2*.3:0));
  agg(piega(estr([[-2.02,y0],...arco(-A),...arco(A),[2.02,y0],...curva([[2.12,.34],[2.15,.5],[2.1,.62],[1.7,.76],[1.2,.85],[.86,.9]],4),[-1.18,.95],...curva([[-1.3,.955],[-1.9,.95],[-2.1,.88],[-2.14,.6],[-2.1,.34],[-2.02,.25]],4).slice(0,-1)],1.68,.045)),m.C);
  // abitacolo: parabrezza inclinato, quattro porte, lunotto lungo
  agg(piega(estr([[.9,.88],[.12,1.37],[-.72,1.37],[-1.42,.93]],1.5,.01)),m.V);
  due(s=>{ const g=estr([[.98,.88],[.86,.93],[.16,1.4],[-.1,1.425],[-.72,1.41],[-1.5,.94],[-1.5,.9]],.05,.01,[[[.7,.93],[.12,1.335],[-.24,1.35],[-.24,.94]],[[-.32,.94],[-.32,1.35],[-.68,1.34],[-.92,1.16],[-.92,.945]]]); g.translate(0,0,s*.765); agg(piega(g),m.C); });
  agg(piega(estr([...curva([[.2,1.365],[.05,1.41],[-.3,1.432],[-.65,1.415],[-.8,1.365]],4)],1.52,.015)),m.C);
  // cofano con la presa d'aria e i due sfoghi
  { const g=estr([[1.22,.84],[1.2,.93],[1.14,.95],[.86,.945],[.82,.89]],.6,.02); agg(g,m.C); cubo(.03,.055,.48,m.N,1.215,.9,0); due(s=>{ const q=cubo(.2,.012,.12,m.N,1.35,.84,s*.45); q.rotation.z=-.19; }); }
  // muso: fari larghi, mascherina con lo scudetto, paraurti con bocca e fendinebbia tondi
  due(s=>{ const g=estr([[2.11,.55],[2.1,.665],[1.9,.72],[1.82,.69],[1.9,.56]],.36,.02); g.translate(0,0,s*.56); agg(piega(g),mO); for(const [z,l] of [[.47,.15],[.66,.13]]) cubo(.03,.075,l,m.F,2.1-(z-.4)*.18,.6,s*z); const q=estr([[2.06,.55],[2.03,.655],[1.84,.71],[1.8,.58]],.1,.015); q.translate(0,0,s*.785); agg(piega(q),m.A); });
  cubo(.05,.1,.6,m.N,2.12,.615,0); cubo(.02,.02,.58,m.C,2.15,.615,0); targa(.14,.07,scritta('★ ★','#17356e','#e9edf2',128,64,44),2.165,.618,0,Math.PI/2);
  cubo(.05,.12,.84,m.N,2.145,.36,0); due(s=>{ const c=new THREE.CylinderGeometry(.095,.095,.03,24); c.rotateZ(Math.PI/2); agg(c,m.N,2.1,.37,s*.57); const f=new THREE.CylinderGeometry(.08,.08,.03,24); f.rotateZ(Math.PI/2); agg(f,m.F,2.117,.37,s*.57); }); { const g=estr([[2.17,.19],[2.17,.235],[1.9,.25],[1.9,.2]],1.5,.01); agg(piega(g),m.N); }
  // coda: fanali a tutta larghezza, alettone alto, scarico grosso
  due(s=>{ cubo(.04,.15,.34,m.R,-2.135,.76,s*.56); cubo(.042,.06,.3,m.A,-2.137,.8,s*.56); cubo(.042,.045,.18,m.B,-2.137,.715,s*.5); }); cubo(.02,.13,.72,m.N,-2.15,.755,0); cubo(.02,.012,1.3,m.N,-2.11,.9,0);
  { const g=estr([[-1.72,1.195],[-1.78,1.225],[-1.98,1.235],[-2.06,1.22],[-1.9,1.195]],1.42,.008); agg(g,m.C); due(s=>{ const q=estr([[-1.78,.94],[-1.82,1.21],[-2.0,1.21],[-2.03,.94]],.045,.01); q.translate(0,0,s*.66); agg(q,m.C); }); cubo(.02,.02,.4,m.R,-2.05,1.212,0); }
  { const q=new THREE.CylinderGeometry(.055,.055,.2,18,1,true); q.rotateZ(Math.PI/2); agg(q,m.M,-2.14,.26,.5); q.clone(); cubo(.05,.1,1.3,m.N,-2.1,.3,0); }
  // minigonne, specchi, maniglie, linee delle porte
  for(const x of [-A,A]) passaruota(x,Y,r,.805,m.C,m.N,.03,.025); due(s=>{ cubo(1.72,.09,.05,m.C,0,.23,s*.8); cubo(1.7,.03,.016,m.N,0,.53,s*.845); for(const x of [.84,-.28,-1.04]) cubo(.008,x<-1?.3:.52,.008,m.N,x,x<-1?.76:.6,s*.842); for(const x of [-.14,-.92]) cubo(.14,.03,.028,m.C,x,.8,s*.845); cubo(.13,.11,.17,m.C,.66,.99,s*.86); cubo(.06,.03,.1,m.N,.68,.94,s*.76); });
  for(const z of [-.3,.28]){ const w=cubo(.46,.012,.016,m.N,.66,1.06,z); w.rotation.z=-.56; w.rotation.y=.25; }
  due(s=>targa(.5,.1,scritta('TURBO 2000','','#e0c065',300,60,56),-.1,.38,s*.845,s>0?0:Math.PI)); targa(.3,.07,scritta('IMPREZA','','#e6e8ea',256,60,52),-2.162,.845,.42,-Math.PI/2); targa(.14,.07,scritta('AWD','','#d84a55',128,60,50),-2.162,.845,-.5,-Math.PI/2); targa(.46,.1,scritta('GT 1999','#f4f4ee','#16181a',290,62,46),2.176,.47,0,Math.PI/2); targa(.46,.1,scritta('GT 1999','#f4f4ee','#16181a',290,62,46),-2.164,.75,0,-Math.PI/2);
  // sotto: pianale, boxer basso, cambio, albero, scarico
  cubo(3.8,.04,1.3,m.T,0,.24,0); cubo(.5,.22,.8,m.T,1.55,.38,0); cubo(.8,.2,.34,m.T,.9,.3,0); tubo([[.5,.24,0],[-1.2,.27,0]],.032); cubo(.28,.18,.3,m.T,-A,.3,0); tubo([[1.1,.2,.2],[-1.0,.2,.22],[-1.7,.25,.45]],.035,m.M);
  compatta(S);
  const g=gambe(O,m,B,V,A,{ruota:B.ruote(V.R,.1,.215,10,.035,0),mz:.56,yc:.3,zc:.18,alto:.72});
  return {G,S,ruote:g.ruote,posa:g.posa,sporco,tinta:colora(m.C),stop:v=>m.R.emissiveIntensity=v?2.4:.15,retro:v=>m.B.emissiveIntensity=v?1.6:0};
}
Object.assign(self,{creaImpreza});
}
