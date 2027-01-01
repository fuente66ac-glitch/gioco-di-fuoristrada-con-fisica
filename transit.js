// Ford Transit a trazione integrale, furgone a tetto basso, costruito a pezzi: muso corto e spiovente, mascherina alta, parabrezza molto inclinato, porta scorrevole, ante dietro.
// Origine: a terra, a metà del passo. X avanti, Y su, Z destra.
'use strict';
{
function creaTransit(tinta,env){
  const {banco,materiali,due,fuoriZ}=bancoModelli,O=officina(env,1.65,.42),{G,S,sporco,agg,cubo,estr,colora}=O,VT=Fisica.AUTO.transit,A=1.65,m=materiali(O,TINTE[tinta]||TINTE.bianco,'#3a3e42'),{compatta,tubo,scritta,targa,ruote:fai,passaruota,ponte}=banco(O,m.M,m.T,m.Go,m.Ce),mP=O.fango(O.std('#25282b',.85,.05)),mL=O.std('#eef4f6',.1,.3,{emissive:'#eaf4ff',emissiveIntensity:.8}),mO=O.std('#69757c',.12,.5);
  const Y=.41,r=.445,y0=.42,su=y=>Math.asin((y-Y)/r),arco=x=>[[x-r*Math.cos(su(y0)),y0],[x,Y,r,Math.PI-su(y0),su(y0),true]],piega=g=>fuoriZ(g,(x,y)=>1-(y>1.2?(y-1.2)*.075:0)-(x>1.9?(x-1.9)**2*.2:0));
  // parte bassa fino alla cintura, col muso che scende
  agg(piega(estr([[-2.8,y0],...arco(-A),...arco(A),[2.48,y0],[2.62,.6],[2.62,.84],[2.56,.98],[2.4,1.1],[1.98,1.27],[1.6,1.33],[-2.82,1.33],[-2.83,.5]],1.98,.045)),m.C);
  due(s=>{ const g=estr([[2.42,1.06],[2.36,1.125],[1.98,1.285],[1.86,1.27],[2.2,1.1]],.16,.02); g.translate(0,0,s*.52); agg(piega(g),m.C); });
  // cabina: blocco dei vetri, fianchi interi con i due finestrini della porta, vano di carico chiuso, tetto basso
  agg(piega(estr([[1.9,1.28],[1.09,1.95],[.1,1.95],[.1,1.28]],1.86,.01)),m.V);
  due(s=>{ const g=estr([[2.0,1.27],[1.94,1.3],[1.14,1.97],[.86,2.06],[.3,2.09],[-2.72,2.09],[-2.8,2.0],[-2.82,1.27]],.06,.015,[[[1.38,1.36],[.98,1.86],[.3,1.87],[.3,1.34]],[[1.72,1.35],[1.46,1.58],[1.48,1.35]]]); g.translate(0,0,s*.955); agg(piega(g),m.C); });
  agg(piega(estr([[.2,1.3],[.2,2.08],[-2.7,2.08],[-2.79,1.99],[-2.81,1.3]],1.88,.01)),m.C);
  agg(piega(estr([[1.17,1.93],[1.1,2.01],[.84,2.095],[.3,2.13],[-2.68,2.13],[-2.79,2.07],[-2.79,2.0],[.2,2.0],[1.0,1.93]],1.9,.035)),m.C); for(const z of [-.6,-.3,0,.3,.6]) cubo(2.5,.016,.06,m.C,-1.25,2.135,z);
  cubo(.09,.03,1.66,m.N,1.95,1.305,0); for(const z of [-.42,.3]){ const w=cubo(.56,.014,.022,m.N,1.68,1.5,z); w.rotation.z=-.69; w.rotation.y=.25; }
  // muso: mascherina esagonale, fari a boomerang con la luce a led, paraurti grezzo, piastra
  { const g=estr([[-.46,.97],[-.58,.8],[-.5,.6],[.5,.6],[.58,.8],[.46,.97]],.05,.01); g.rotateY(Math.PI/2); agg(g,m.N,2.625,0,0); for(let i=0;i<4;i++) cubo(.014,.018,.98-Math.abs(i-2)*.05,m.G,2.656,.65+i*.085,0); targa(.66,.17,scritta('FORD','','#eef1f1',256,66,74),2.668,.785,0,Math.PI/2); }
  due(s=>{ const g=estr([[2.63,.86],[2.58,1.0],[2.36,1.17],[2.12,1.24],[2.3,1.02],[2.45,.84]],.07,.015); const p=g.attributes.position; for(let i=0;i<p.count;i++) p.setZ(i,p.getZ(i)+s*(.885-Math.max(0,p.getX(i)-2.1)**2*.36)); g.computeVertexNormals(); agg(g,mO); cubo(.03,.03,.26,mL,2.6,.985,s*.64); cubo(.03,.14,.03,mL,2.55,.92,s*.775); cubo(.05,.05,.1,m.A,2.43,.79,s*.835); });
  agg(fuoriZ(estr([[2.3,.33],[2.5,.34],[2.68,.44],[2.7,.58],[2.6,.62],[2.3,.62]],1.98,.03),x=>1-Math.max(0,x-2.2)**2*.34),mP); { const g=estr([[2.66,.36],[2.3,.25],[2.28,.27],[2.63,.39]],.8,.006); agg(g,m.M); } cubo(.05,.12,.8,m.N,2.69,.52,0); { const c=new THREE.CylinderGeometry(.05,.05,.26,16); c.rotateX(Math.PI/2); agg(c,m.M,2.69,.52,0); cubo(.03,.06,.26,m.M,2.725,.45,0); } due(s=>{ cubo(.03,.07,.15,m.F,2.655,.47,s*.66); const t=new THREE.TorusGeometry(.036,.012,8,16); t.rotateX(Math.PI/2); agg(t,m.R,2.73,.38,s*.34); });
  // barra di luci sul tetto della cabina
  cubo(.07,.07,1.1,m.N,.96,2.16,0); for(let i=-4;i<5;i++) cubo(.02,.045,.09,m.F,1.0,2.16,i*.118); due(s=>cubo(.04,.14,.04,m.N,.94,2.1,s*.5));
  // fascia di plastica sui fianchi, codolini, pedana, rotaia e linee delle porte
  for(const x of [-A,A]) passaruota(x,Y,r,.975,mP,m.N,.03,.055); due(s=>{ cubo(2.24,.17,.03,mP,0,.72,s*.998); cubo(.66,.17,.03,mP,-2.48,.72,s*.998); cubo(.36,.14,.03,mP,2.2,.72,s*.985); cubo(2.3,.09,.05,mP,0,.44,s*.985); for(const [x,h,y] of [[.24,1.95,1.45],[1.5,.5,1.07]]) cubo(.012,h>1?.85:h,.01,m.N,x,h>1?.95:y,s*.992); cubo(.012,.66,.01,m.N,.24,1.71,s*.972).rotation.x=-s*.075; });
  { const a=cubo(.012,.85,.01,m.N,-1.08,.95,.992),b=cubo(.012,.62,.01,m.N,-1.08,1.69,.972); b.rotation.x=-.075; cubo(1.6,.035,.02,m.N,-1.95,1.42,.99); cubo(1.3,.012,.01,m.N,-.42,2.0,.945); cubo(.15,.045,.035,m.N,.12,1.16,1.0); due(s=>cubo(.15,.045,.035,m.N,.4,1.16,s*1.0)); }
  due(s=>{ cubo(.14,.34,.2,m.N,1.5,1.55,s*1.13); cubo(.02,.28,.16,m.M,1.425,1.56,s*1.13); cubo(.07,.07,.16,m.N,1.5,1.42,s*1.02); });
  // coda: due ante, cerniere, fanali alti, paraurti con gradino
  cubo(.012,1.5,.014,m.N,-2.838,1.24,0); cubo(.03,.09,.16,m.N,-2.845,1.12,.14); due(s=>{ for(const y of [.85,1.8]) cubo(.05,.07,.05,m.N,-2.83,y,s*(y>1.3?.9:.95)); cubo(.06,.62,.13,m.R,-2.815,1.34,s*.9); cubo(.062,.12,.13,m.A,-2.815,1.22,s*.9); cubo(.062,.09,.13,m.B,-2.815,1.09,s*.9); cubo(.012,.02,.8,m.N,-2.838,.62,s*.45); }); cubo(.19,.17,1.94,mP,-2.87,.5,0); cubo(.17,.02,1.1,m.M,-2.88,.592,0);
  targa(.34,.13,scritta('TRANSIT','','#cfd4d6',256,70,64),-2.846,1.32,-.45,-Math.PI/2); targa(.24,.1,scritta('AWD','','#cfd4d6',160,66,62),-2.846,1.32,.5,-Math.PI/2); due(s=>targa(.36,.1,scritta('TRAIL','','#4b5155',220,60,58),1.9,1.1,s*.993,s>0?0:Math.PI)); targa(.46,.1,scritta('TR 170 4X4','#f4f4ee','#16181a',290,62,46),2.735,.57,0,Math.PI/2); targa(.44,.1,scritta('TR 170 4X4','#f4f4ee','#16181a',290,62,46),-2.846,.98,-.45,-Math.PI/2);
  // sotto: motore, cambio, albero centrale con la frizione della trazione, serbatoio, scarico
  due(s=>cubo(4.9,.11,.07,m.T,-.25,.46,s*.48)); for(const x of [1.0,-.5,-2.5]) cubo(.07,.08,.94,m.T,x,.46,0); cubo(.7,.36,.6,m.T,1.75,.6,0); cubo(.8,.24,.3,m.T,1.0,.48,0); cubo(.34,.22,.36,m.T,.45,.46,.08); { const t=new THREE.CylinderGeometry(.035,.035,1.9,10); t.rotateZ(Math.PI/2); agg(t,m.M,-.65,.43,0); const q=t.clone(); q.scale(1.1,1,1); agg(q,m.M,-1.4,.38,.6); } cubo(.9,.2,.34,m.T,-.3,.44,-.62);
  compatta(S);
  const asse=ponte(.0,false,1.5),semi=[-1,1].map(()=>{ const g=new THREE.CylinderGeometry(.024,.024,1,8); g.translate(0,.5,0); return agg(g,m.T); }),bal=[-1,1].map(s=>{ const g=new THREE.Group(); S.add(g); for(let i=0;i<3;i++) cubo(.7-i*.16,.013,.07,m.T,0,-i*.015,0,g); for(const q of [-1,1]){ const o=cubo(.44,.013,.07,m.T,q*.54,.03,0,g); o.rotation.z=q*.15; } compatta(g); g.position.set(-A,.44,s*.56); return g; }),ruota=fai(VT.R,.115,.205,5,.06,30),su_=O.V3(0,1,0),d=O.V3(0,0,0);
  const ruote=[0,1,2,3].map(i=>{ const p=new THREE.Group(),l=i%2?1:-1,w=ruota(l); p.add(w); p.position.set(i<2?A:-A,.34,l*VT.c/2); S.add(p); return {p,w}; });
  const pe=VT.m*9.81/2,riposo=[VT.R-pe*VT.ant/VT.kt,VT.R-pe*(1-VT.ant)/VT.kt];
  return {G,S,ruote,sporco,tinta:colora(m.C),stop:v=>m.R.emissiveIntensity=v?2.4:.15,retro:v=>m.B.emissiveIntensity=v?1.6:0,
    posa(r,sa){ for(let j=0;j<2;j++){ const o=ruote[j],y=riposo[0]+r[j].c,s=j?1:-1; o.p.position.y=y; o.p.rotation.set((y-riposo[0])*-s*.12,-sa[j],0); o.w.rotation.z=-r[j].giro; semi[j].position.set(A,.42,s*.18); d.set(0,y-.42,s*(VT.c/2-.27)); semi[j].scale.y=d.length(); semi[j].quaternion.setFromUnitVectors(su_,d.normalize()); }
      const s=riposo[1]+r[2].c,e=riposo[1]+r[3].c,a=Math.atan2(e-s,VT.c); asse.position.set(-A,(s+e)/2,0); asse.rotation.x=-a; for(let j=0;j<2;j++){ const o=ruote[2+j],y=(s+e)/2+(j?1:-1)*Math.tan(a)*.56; o.p.position.y=j?e:s; o.p.rotation.x=-a; o.w.rotation.z=-r[2+j].giro; bal[j].position.y=y+.08; bal[j].scale.y=clamp(1+(.34-y)*5,.2,2.2); } } };
}
Object.assign(self,{creaTransit});
}
