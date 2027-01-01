// Lada Niva a tre porte, costruita a pezzi: scatola compatta con la linea di cintura dritta, fari tondi con le frecce sopra, cofano a conchiglia, montante largo con le feritoie, ruote da 16 alte e strette.
// Origine: a terra, a metà del passo. X avanti, Y su, Z destra.
'use strict';
{
const {banco,materiali,due,fuoriZ,gambe}=bancoModelli;
function creaNiva(tinta,env){
  const O=officina(env,1.1,.62),{G,S,sporco,agg,cubo,estr,colora}=O,V=Fisica.AUTO.niva,A=1.1,m=materiali(O,TINTE[tinta]||TINTE.verde,'#c6c9cb'),B=banco(O,m.M,m.T,m.Go,m.Ce),{compatta,tubo,scritta,targa,passaruota}=B; m.V.envMapIntensity=.45; m.V.roughness=.4; m.V.metalness=.1;
  const Y=.36,r=.405,su=y=>Math.asin((y-Y)/r),arco=x=>[[x-r*Math.cos(su(.46)),.46],[x,Y,r,Math.PI-su(.46),su(.46),true]],piega=g=>fuoriZ(g,(x,y)=>1-(y>1.0?(y-1)*.26:0)-(y<.7?(.7-y)*.1:0)-(x>1.2?(x-1.2)**2*.16:0)-(x<-1.5?(-1.5-x)*.1:0));
  agg(piega(estr([[-1.76,.46],...arco(-A),...arco(A),[1.7,.46],[1.76,.56],[1.77,.9],[1.73,.97],[.72,1.06],[-1.78,1.03],[-1.83,.9],[-1.82,.55]],1.62,.035)),m.C);
  // cofano a conchiglia, con la bordatura e le due nervature
  agg(piega(estr([[1.74,.93],[1.68,1.0],[.76,1.085],[.68,1.06],[.68,.98]],1.5,.02)),m.C); due(s=>cubo(.92,.014,.035,m.C,1.2,1.05,s*.42).rotation.z=-.085); cubo(.06,.014,1.2,m.N,.71,1.08,0);
  agg(piega(estr([[.7,1.03],[.27,1.57],[-1.3,1.57],[-1.76,1.02]],1.53,.01)),m.V);
  due(s=>{ const g=estr([[.76,1.03],[.31,1.6],[-1.33,1.6],[-1.82,1.01]],.05,.009,[[[.6,1.09],[.25,1.55],[-.4,1.55],[-.4,1.08]],[[-.56,1.08],[-.56,1.55],[-1.1,1.55],[-1.28,1.08]]]); g.translate(0,0,s*.775); agg(piega(g),m.C); for(let i=0;i<4;i++) cubo(.018,.17,.012,m.N,-1.4-i*.045,1.17,s*.752).rotation.z=.62; });
  agg(piega(estr([[.34,1.565],[.27,1.612],[0,1.635],[-1.2,1.63],[-1.34,1.6],[-1.36,1.565]],1.57,.02)),m.C); for(const z of [-.36,0,.36]) cubo(1.15,.012,.05,m.C,-.52,1.638,z);
  // coda: lunotto inclinato, portellone fino alla soglia, fanali verticali
  { const l=estr([[-.7,1.03],[-.62,1.6],[.62,1.6],[.7,1.03]],.035,.006,[[[-.57,1.1],[-.51,1.53],[.51,1.53],[.57,1.1]]]); l.rotateY(Math.PI/2); const p=l.attributes.position; for(let i=0;i<p.count;i++) p.setX(i,p.getX(i)-1.8+(p.getY(i)-1.03)*.82); l.computeVertexNormals(); agg(l,m.C); }
  due(s=>{ cubo(.03,.3,.15,m.R,-1.835,.84,s*.64); cubo(.032,.085,.15,m.A,-1.836,.95,s*.64); cubo(.032,.07,.15,m.B,-1.836,.74,s*.64); }); cubo(.02,.1,.12,m.N,-1.83,.98,0);
  // muso: pannello nero con la mascherina a listelli, fari tondi, frecce larghe sopra i fari
  cubo(.03,.24,1.36,m.N,1.765,.765,0); for(let i=0;i<7;i++) cubo(.014,.013,.72,m.M,1.786,.68+i*.029,0);
  const tondo=(q,x,y,z,mat,sp=.03)=>{ const g=new THREE.CylinderGeometry(q,q,sp,26); g.rotateZ(Math.PI/2); agg(g,mat,x,y,z); };
  due(s=>{ tondo(.108,1.775,.765,s*.53,m.M); tondo(.095,1.788,.765,s*.53,m.F); cubo(.03,.06,.2,m.A,1.757,.925,s*.52); cubo(.032,.06,.07,m.B,1.757,.925,s*.66); });
  // paraurti di alluminio coi cantonali neri
  for(const [x,l] of [[1.84,1],[-1.89,-1]]){ cubo(.06,.13,1.42,m.M,x,.52,0); due(s=>{ cubo(.22,.15,.06,m.N,x-l*.08,.52,s*.73); cubo(.07,.15,.06,m.N,x+l*.01,.52,s*.42); }); }
  for(const x of [-A,A]) passaruota(x,Y,r,.775,m.C,m.N,.035,.035);
  due(s=>{ cubo(1.3,.022,.02,m.N,0,.64,s*.815); for(const x of [.62,-.5]) cubo(.01,.5,.01,m.N,x,.76,s*.808); cubo(.13,.03,.03,m.M,-.34,.96,s*.81); cubo(.07,.11,.17,m.N,.5,1.14,s*.9); cubo(.03,.03,.1,m.N,.52,1.1,s*.8); targa(.2,.055,scritta('4x4','','#e6e8e8',128,46,44),1.42,.84,s*.796,s>0?0:Math.PI); });
  for(const z of [-.32,.3]){ const w=cubo(.38,.012,.018,m.N,.58,1.22,z); w.rotation.z=-.9; w.rotation.y=.25; }
  targa(.18,.07,scritta('LADA','#17181a','#e4e7e8',128,50,42),1.796,.77,0,Math.PI/2); targa(.3,.07,scritta('NIVA 1.7i','','#e4e6e6',256,60,54),-1.848,.96,-.36,-Math.PI/2); targa(.4,.09,scritta('NIVA 4X4','#f4f4ee','#16181a',256,64,46),1.874,.52,0,Math.PI/2); targa(.36,.1,scritta('NIVA 4X4','#f4f4ee','#16181a',256,64,46),-1.846,.79,0,-Math.PI/2);
  // sotto: scocca portante, motore per lungo, cambio, riduttore staccato in mezzo, scarico
  cubo(3.3,.05,1.2,m.T,-.05,.43,0); cubo(.6,.3,.45,m.T,1.05,.6,0); cubo(.55,.18,.28,m.T,.5,.44,0); cubo(.3,.2,.34,m.T,-.05,.4,0); tubo([[-.2,.39,0],[-1.02,.36,0]],.028); tubo([[.1,.39,.1],[1.0,.33,.1]],.022); tubo([[.9,.38,-.3],[-.5,.37,-.32],[-1.75,.4,-.34]],.024,m.M); cubo(.5,.12,.22,m.M,-1.35,.4,-.34);
  compatta(S);
  const g=gambe(O,m,B,V,A,{ruota:B.ruote(V.R,.092,.212,8,.06,26),ponti:[null,B.ponte(0,false,1.24)],mz:.46,mx:[0,-.04],yc:.34,zc:.2,alto:.66});
  return {G,S,ruote:g.ruote,posa:g.posa,sporco,tinta:colora(m.C),stop:v=>m.R.emissiveIntensity=v?2.4:.15,retro:v=>m.B.emissiveIntensity=v?1.6:0};
}
Object.assign(self,{creaNiva});
}
