// Fiat Panda 4x4 del 1983, costruita a pezzi: scatola squadrata a tre porte, vetri piatti, fascioni di plastica grigia, ruotine alte, balestre dietro.
// Origine: a terra, a metà del passo. X avanti, Y su, Z destra.
'use strict';
{
function creaPanda(tinta,env){
  const {G,S,sporco,V3,std,fango,agg,cubo,estr,colora}=officina(env,1.085,.7), VIT_=Fisica.AUTO.panda,A=1.085,R=VIT_.R,due=f=>{ f(1); f(-1); };
  const mC=fango(std(TINTE[tinta]||TINTE.rosso,.42,.15)),mG=fango(std('#33363a',.88,.05)),mN=std('#0d0e10',.7,.1),mV=std('#0c1216',.08,.6,{envMapIntensity:1.5}),mM=std('#b9bdc1',.34,.85),mGo=fango(std('#17181a',.95,0)),mF=std('#eef2f2',.12,.4,{emissive:'#fff2cf',emissiveIntensity:.35}),mA=std('#e2721a',.35,.1),mR=std('#8e0f12',.35,.1,{emissive:'#ff1408',emissiveIntensity:.15}),mT=fango(std('#1b1c1e',.6,.45)),mB=std('#e8e8e2',.5,.1,{emissive:'#ffffff',emissiveIntensity:0}),mCe=fango(std('#d3d6d8',.45,.5)); mCe.side=THREE.DoubleSide;
  const Y=.32,r=.355,su=y=>Math.asin((y-Y)/r),arco=(x,y0)=>[[x-r*Math.cos(su(y0)),y0],[x,Y,r,Math.PI-su(y0),su(y0),true]];
  // sopra la cintura i fianchi si stringono, il muso è appena rastremato
  const piega=g=>{ const p=g.attributes.position; for(let i=0;i<p.count;i++){ const x=p.getX(i),y=p.getY(i); let k=1; if(y>.9) k-=(y-.9)*.22; if(x>1.1) k-=(x-1.1)*.07; p.setZ(i,p.getZ(i)*k); } g.computeVertexNormals(); return g; };
  // scocca bassa con i passaruota, cofano corto quasi piatto
  agg(piega(estr([[-1.6,.36],...arco(-A,.36),...arco(A,.36),[1.6,.36],[1.66,.44],[1.66,.79],[1.6,.835],[.74,.94],[-1.64,.94],[-1.655,.5]],1.46,.022)),mC);
  { const g=estr([[1.56,.82],[1.5,.862],[.8,.955],[.74,.94],[.74,.88]],1.2,.012); agg(piega(g),mC); cubo(.05,.012,1.1,mN,.735,.955,0); }
  // vetri in un blocco scuro, poi montanti e fianchi con le aperture
  agg(piega(estr([[.7,.92],[.27,1.39],[-1.4,1.39],[-1.58,.92]],1.4,.01)),mV);
  due(s=>{ const g=estr([[.76,.92],[.3,1.42],[-1.42,1.42],[-1.63,.92]],.045,.008,[[[.6,.965],[.235,1.355],[-.33,1.355],[-.33,.965]],[[-.42,.965],[-.42,1.355],[-1.33,1.355],[-1.44,.965]]]); g.translate(0,0,s*.708); agg(piega(g),mC); });
  { const g=estr([[.32,1.385],[.25,1.43],[0,1.452],[-1.3,1.452],[-1.44,1.425],[-1.45,1.385]],1.45,.016); agg(piega(g),mC); for(let i=-3;i<4;i++) cubo(1.2,.01,.03,mC,-.6,1.455,i*.15); }
  { const l=estr([[-.7,.92],[-.655,1.41],[.655,1.41],[.7,.92]],.035,.006,[[[-.57,.99],[-.54,1.34],[.54,1.34],[.57,.99]]]); l.rotateY(Math.PI/2); const p=l.attributes.position; for(let i=0;i<p.count;i++) p.setX(i,p.getX(i)-1.6+(p.getY(i)-.92)*.4); l.computeVertexNormals(); agg(l,mC); }
  // portapacchi con ruota di scorta: due barre e un cestello leggero
  for(const x of [-.05,-1.15]){ cubo(.035,.03,1.2,mN,x,1.53,0); due(s=>cubo(.05,.09,.04,mN,x,1.49,s*.585)); } due(s=>cubo(1.2,.025,.03,mN,-.6,1.555,s*.52)); for(let i=0;i<5;i++) cubo(.022,.02,1.04,mN,-.1-i*.25,1.55,0);
  // fascioni di plastica grigia sui fianchi, paraurti spessi, codolini
  due(s=>{ cubo(1.44,.2,.03,mG,0,.47,s*.742); cubo(1.46,.018,.012,mN,0,.585,s*.742); });
  { const p=estr([[1.6,.34],[1.735,.36],[1.75,.42],[1.735,.56],[1.6,.58]],1.5,.02); agg(p,mG); const q=estr([[-1.58,.36],[-1.58,.58],[-1.71,.56],[-1.725,.42],[-1.7,.38]],1.5,.02); agg(q,mG); due(s=>{ cubo(.24,.2,.03,mG,1.52,.47,s*.735); cubo(.16,.2,.03,mG,-1.53,.47,s*.742); }); const pr=estr([[1.3,.215],[1.62,.31],[1.62,.335],[1.3,.24]],.8,.008); agg(pr,mM); }
  for(const x of [-A,A]) due(z=>{ const s=new THREE.Shape(); s.absarc(0,0,r+.035,.1,Math.PI-.1,false); s.absarc(0,0,r-.008,Math.PI-.1,.1,true); const g=new THREE.ExtrudeGeometry(s,{depth:.03,bevelEnabled:true,bevelSize:.006,bevelThickness:.008,bevelSegments:1,curveSegments:18}); agg(g,mG,x,Y,z>0?.722:-.752); const i=new THREE.CylinderGeometry(r-.006,r-.006,.26,18,1,true,Math.PI/2,Math.PI); i.rotateX(Math.PI/2); const o=agg(i,mN,x,Y,z*.59); o.material=mN.clone(); o.material.side=THREE.DoubleSide; });
  // muso: fari quadrati, mascherina in lamiera con le feritoie da una parte sola, frecce; dietro fanali verticali
  cubo(.02,.17,1.36,mN,1.662,.7,0); cubo(.02,.13,.78,mC,1.672,.7,0); for(let i=0;i<5;i++) cubo(.012,.011,.3,mN,1.684,.655+i*.022,.18);
  due(s=>{ cubo(.03,.14,.2,mF,1.672,.7,s*.53); cubo(.04,.14,.055,mA,1.655,.7,s*.665); cubo(.03,.14,.11,mR,-1.665,.72,s*.64); cubo(.032,.06,.11,mA,-1.665,.82,s*.64); cubo(.032,.05,.11,mB,-1.665,.62,s*.64); });
  { const t=(txt,bg,fg,w,h,f)=>{ const q=new THREE.CanvasTexture(tela(w,h,g=>{ if(bg){ g.fillStyle=bg; g.fillRect(0,0,w,h); } g.fillStyle=fg; g.font=`700 ${f}px "Barlow Condensed",sans-serif`; g.textAlign='center'; g.textBaseline='middle'; g.fillText(txt,w/2,h/2+2); })); q.colorSpace=THREE.SRGBColorSpace; return q; },pl=(w,h,map,x,y,z,ry)=>{ const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map,transparent:true,roughness:.5})); o.position.set(x,y,z); o.rotation.y=ry; S.add(o); };
    pl(.17,.06,t('FIAT','#17181a','#e4e7e8',128,46,38),1.688,.7,-.2,Math.PI/2); due(s=>pl(.42,.13,t('4x4','','#f0f0ea',220,68,66),-.62,.76,s*.7345,s>0?0:Math.PI)); pl(.3,.09,t('Panda 4x4','','#f0f0ea',256,72,58),-1.668,.84,.36,-Math.PI/2); pl(.34,.09,t('PANDA 83','#f4f4ee','#16181a',256,64,46),1.755,.46,0,Math.PI/2); pl(.3,.18,t('PANDA','#f4f4ee','#16181a',220,130,70),-1.668,.7,0,-Math.PI/2); }
  // porte, maniglie, specchi, tergicristalli
  due(s=>{ for(const x of [.62,-.38]) cubo(.01,.52,.01,mN,x,.68,s*.732); cubo(.12,.028,.022,mN,-.27,.86,s*.738); const b=cubo(.06,.1,.15,mN,.56,1.02,s*.79); b.rotation.y=s*.15; });
  for(const z of [-.3,.22]){ const w=cubo(.36,.01,.016,mN,.6,1.05,z); w.rotation.z=-.83; w.rotation.y=.25; }
  // fondo e meccanica: motore di traverso davanti, albero lungo fino al ponte, marmitta
  cubo(2.9,.05,1.15,mT,0,.36,0); cubo(.42,.3,.7,mT,1.18,.42,.05); { const a=new THREE.CylinderGeometry(.028,.028,1.95,8); a.rotateZ(Math.PI/2); agg(a,mT,-.05,.31,0); const m=new THREE.CylinderGeometry(.07,.07,.45,12); m.rotateZ(Math.PI/2); agg(m,mM,-1.42,.34,.3); const t=new THREE.CylinderGeometry(.02,.02,1.9,8); t.rotateZ(Math.PI/2); agg(t,mM,-.3,.31,.3); }
  // un pezzo solo per materiale
  const unisci=L=>{ const g=new THREE.BufferGeometry(); for(const k of ['position','normal']){ const a=new Float32Array(L.reduce((s,q)=>s+q.attributes[k].array.length,0)); let i=0; for(const q of L){ a.set(q.attributes[k].array,i); i+=q.attributes[k].array.length; } g.setAttribute(k,new THREE.BufferAttribute(a,3)); } return g; };
  const compatta=dove=>{ const per=new Map(); for(const o of [...dove.children]) if(o.isMesh&&!o.material.map){ o.updateMatrix(); const g=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrix); (per.get(o.material)||per.set(o.material,[]).get(o.material)).push(g); dove.remove(o); } for(const [m,L] of per) agg(unisci(L),m,0,0,0,dove); }; compatta(S);
  // dietro ponte rigido su balestre, davanti bracci e semiassi indipendenti
  const ponte=new THREE.Group(); S.add(ponte); { const a=new THREE.CylinderGeometry(.034,.034,1.12,12); a.rotateX(Math.PI/2); agg(a,mT,0,0,0,ponte); const d=new THREE.SphereGeometry(.1,16,12); d.scale(.95,1,.8); agg(d,mT,0,0,0,ponte); compatta(ponte); }
  const bracci=[-1,1].map(()=>{ const g=new THREE.CylinderGeometry(.018,.018,1,8); g.rotateX(Math.PI/2); return agg(g,mT,A,.29,0); }), bal=[-1,1].map(s=>{ const g=new THREE.Group(); S.add(g); for(let i=0;i<3;i++) cubo(.46-i*.1,.01,.05,mT,0,-i*.012,0,g); for(const q of [-1,1]){ const o=cubo(.3,.01,.05,mT,q*.36,.022,0,g); o.rotation.z=q*.15; } g.position.set(-A,.33,s*.48); return g; });
  // ruote 145 R13 da neve su cerchi in acciaio
  const gG=new THREE.LatheGeometry([[.165,-.055],[.19,-.07],[.24,-.076],[.262,-.068],[.271,-.055],[.273,0],[.271,.055],[.262,.068],[.24,.076],[.19,.07],[.165,.055]].map(p=>new THREE.Vector2(...p)),36); gG.rotateX(Math.PI/2);
  const gT=(()=>{ const P=[],n=26; for(let i=0;i<n;i++) for(const [z,o,inc] of [[-.052,0,.12],[0,.5,.35],[.052,0,-.12]]){ const b=new THREE.BoxGeometry(.022,.038,.036); b.rotateX(inc); b.translate(R-.011,0,z); b.rotateZ((i+o)/n*Math.PI*2); P.push(b.toNonIndexed()); } return unisci(P); })();
  const gC=(()=>{ const s=new THREE.Shape(); s.absarc(0,0,.162,0,7,false); s.holes=Array.from({length:8},(_,i)=>{ const a=i/8*Math.PI*2,h=new THREE.Path(); h.absarc(Math.cos(a)*.122,Math.sin(a)*.122,.016,0,7,true); return h; }); return new THREE.ExtrudeGeometry(s,{depth:.015,bevelEnabled:true,bevelSize:.004,bevelThickness:.006,bevelSegments:2,curveSegments:20}); })();
  const ruota=l=>{ const w=new THREE.Group(); agg(gT.clone(),mGo,0,0,0,w); agg(gG.clone(),mGo,0,0,0,w); const b=new THREE.CylinderGeometry(.168,.168,.12,26,1,true); b.rotateX(Math.PI/2); agg(b,mCe,0,0,0,w); const c=agg(gC.clone(),mCe,0,0,l*.02,w); if(l<0)c.rotation.y=Math.PI; const h=new THREE.CylinderGeometry(.034,.042,.05,14); h.rotateX(Math.PI/2); agg(h,mN,0,0,l*.05,w); const d=new THREE.CylinderGeometry(.14,.14,.02,18); d.rotateX(Math.PI/2); agg(d,mT,0,0,-l*.02,w); for(let i=0;i<4;i++){ const a=i/4*6.283,v=new THREE.CylinderGeometry(.009,.009,.02,6); v.rotateX(Math.PI/2); agg(v,mM,Math.cos(a)*.062,Math.sin(a)*.062,l*.045,w); } compatta(w); return w; };
  const ruote=[0,1,2,3].map(i=>{ const p=new THREE.Group(),l=i%2?1:-1,w=ruota(l); p.add(w); p.position.set(i<2?A:-A,.28,l*VIT_.c/2); S.add(p); return {p,w}; }); { const s=ruota(1); s.rotation.x=-Math.PI/2; s.position.set(-.62,1.64,0); S.add(s); }
  const pe=VIT_.m*9.81/2,riposo=[VIT_.R-pe*VIT_.ant/VIT_.kt,VIT_.R-pe*(1-VIT_.ant)/VIT_.kt];
  return {G,S,ruote,sporco,tinta:colora(mC),stop:v=>mR.emissiveIntensity=v?2.4:.15,retro:v=>mB.emissiveIntensity=v?1.6:0,
    posa(r,sa){ for(let j=0;j<2;j++){ const l=j?1:-1,y=riposo[0]+r[j].c,o=ruote[j],b=bracci[j],z0=.2,y0=.3,z1=VIT_.c/2-.05,L=Math.hypot(z1-z0,y-y0); o.p.position.y=y; o.p.rotation.y=-sa[j]; o.w.rotation.z=-r[j].giro; b.position.set(A,(y+y0)/2,l*(z0+z1)/2); b.scale.z=L; b.rotation.x=-l*Math.atan2(y-y0,z1-z0); }
      const s=riposo[1]+r[2].c,d=riposo[1]+r[3].c,a=Math.atan2(d-s,VIT_.c); ponte.position.set(-A,(s+d)/2,0); ponte.rotation.x=-a; for(let j=0;j<2;j++){ const o=ruote[2+j],y=(s+d)/2+(j?1:-1)*Math.tan(a)*.48; o.p.position.y=j?d:s; o.p.rotation.x=-a; o.w.rotation.z=-r[2+j].giro; bal[j].position.y=y+.06; bal[j].scale.y=clamp(1+(.28-y)*6,.2,2.2); } } };
}
Object.assign(self,{creaPanda});
}
