// Suzuki Vitara JLX 3 porte, costruita a pezzi: scocca, vetri, fascioni grigi, ruote a razze, ruota di scorta, ponte rigido dietro.
// Origine: a terra, a metà del passo. X avanti, Y su, Z destra.
'use strict';
{
const TINTE={nero:'#111316',bianco:'#e6e6e0',rosso:'#a3121a',blu:'#17356e',verde:'#1f4a3a',giallo:'#e3a012',arancio:'#b8481e'};
// Attrezzi comuni: materiali, fango che sale dal basso, pezzi. passo: distanza delle ruote dal centro, alto: quanto il fango cala salendo
function officina(env,passo=1.1,alto=.62){
  const V3=(x,y,z)=>new THREE.Vector3(x,y,z),G=new THREE.Group(),S=new THREE.Group(); G.add(S); const sporco={value:0};
  const std=(c,r,m,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,envMap:env,envMapIntensity:.9,...o});
  // il fango sale dal basso: colore e opacità seguono il livello di sporco
  const fango=M=>{ M.onBeforeCompile=s=>{ s.uniforms.spo=sporco; s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>','#include <begin_vertex>\nvO=(modelMatrix*vec4(position,1.)).xyz-modelMatrix[3].xyz+position;'); s.vertexShader=s.vertexShader.replace('+position;',';vO=position;'); s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vO;uniform float spo;float fh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float fr(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(fh(i),fh(i+vec2(1,0)),f.x),mix(fh(i+vec2(0,1)),fh(i+vec2(1,1)),f.x),f.y);}').replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
float nn=fr(vO.xy*9.+vO.z*5.)*.6+fr(vO.xy*31.+vO.z*17.)*.4;float ruote=max(exp(-pow((abs(vO.x)-${passo.toFixed(3)})*1.9,2.)),.35);float kk=smoothstep(.0,.35,spo*(1.35-vO.y*${alto.toFixed(3)})*(.55+.6*ruote)+nn*.55-.55);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.085,.045)*(.7+.6*nn),kk*.93);roughnessFactor=mix(roughnessFactor,.95,kk);`); }; return M; };
  const agg=(g,m,x=0,y=0,z=0,dove=S)=>{ const o=new THREE.Mesh(g,m); o.position.set(x,y,z); o.castShadow=true; o.receiveShadow=true; dove.add(o); return o; }, cubo=(l,h,p,m,x,y,z,dove)=>agg(new THREE.BoxGeometry(l,h,p),m,x,y,z,dove);
  const forma=P=>{ const s=new THREE.Shape(); P.forEach((q,i)=>q.length>2?s.absarc(q[0],q[1],q[2],q[3],q[4],q[5]):i?s.lineTo(q[0],q[1]):s.moveTo(q[0],q[1])); return s; };
  const estr=(P,sp,b=.02,fori=[])=>{ const s=P instanceof THREE.Shape?P:forma(P); s.holes=fori.map(forma); const g=new THREE.ExtrudeGeometry(s,{depth:sp-2*b,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:2,curveSegments:14,steps:4}); g.translate(0,0,-(sp-2*b)/2); return g; };
  return {G,S,sporco,V3,std,fango,agg,cubo,forma,estr,colora:m=>t=>m.color.set(TINTE[t]||TINTE.nero)};
}
function creaVitara(tinta,env){
  const {G,S,sporco,V3,std,fango,agg,cubo,forma,estr}=officina(env);
  const mC=fango(std(TINTE[tinta]||TINTE.nero,.32,.35)),mG=fango(std('#3a3d41',.78,.05)),mN=std('#0d0e10',.7,.1),mV=std('#0c1216',.08,.6,{envMapIntensity:1.5}),mM=std('#b9bdc1',.34,.85),mGo=fango(std('#17181a',.95,0)),mF=std('#eef2f2',.12,.4,{emissive:'#fff2cf',emissiveIntensity:.35}),mA=std('#e2721a',.35,.1),mR=std('#8e0f12',.35,.1,{emissive:'#ff1408',emissiveIntensity:.15}),mT=fango(std('#23211f',.85,.3)),mB=std('#e8e8e2',.5,.1,{emissive:'#ffffff',emissiveIntensity:0});
  // rastremazione: la cabina si stringe salendo, il muso e la coda si stringono in pianta
  const piega=(x,y,z)=>{ let k=1; if(y>1.02) k-=(y-1.02)*.185; if(x>1.1) k-=(x-1.1)**2*.16; if(x<-1.45) k-=(-x-1.45)*.09; if(y<.62) k-=(.62-y)*.06; return [x,y,z*k]; };
  const piegaG=g=>{ const p=g.attributes.position; for(let i=0;i<p.count;i++) p.setXYZ(i,...piega(p.getX(i),p.getY(i),p.getZ(i))); g.computeVertexNormals(); return g; };
  const A=1.1,r=.425,yc=.36,ang=Math.asin((.5-yc)/r);
  // fiancata bassa con i passaruota, cofano a conchiglia
  agg(piegaG(estr([[-1.7,.5],[-A-r*Math.cos(ang),.5],[-A,yc,r,Math.PI-ang,ang,true],[A-r*Math.cos(ang),.5],[A,yc,r,Math.PI-ang,ang,true],[1.6,.5],[1.63,.62],[1.62,.93],[1.5,.985],[.64,1.075],[-1.7,1.05]],1.56,.035)),mC);
  agg(piegaG(estr([[1.5,.955],[1.44,1.0],[.68,1.1],[.6,1.1],[.6,1.04],[1.4,.95]],1.2,.012)),mC); // bombatura del cofano
  // cabina: vetri scuri dentro, montanti e tetto fuori
  agg(piegaG(estr([[.6,1.04],[.1,1.575],[-1.6,1.585],[-1.69,1.04]],1.47,.01)),mV);
  const fianco=(z)=>{ const g=estr([[.66,1.05],[.13,1.62],[-1.62,1.635],[-1.72,1.05]],.05,.008,[[[.5,1.09],[.08,1.545],[-.44,1.55],[-.44,1.09]],[[-.58,1.12],[-.58,1.55],[-1.5,1.56],[-1.57,1.12]]]); g.translate(0,0,z); return agg(piegaG(g),mC); }; fianco(.765); fianco(-.765);
  { const g=estr([[.14,1.6],[.06,1.645],[-.3,1.665],[-1.45,1.665],[-1.62,1.63],[-1.62,1.6]],1.5,.02); agg(piegaG(g),mC); for(const z of [-.42,-.21,0,.21,.42]) cubo(1.25,.012,.035,mC,-.75,1.668,z); }
  cubo(.05,.05,1.42,mC,.63,1.075,0); { const t=cubo(.03,.035,1.34,mC,.125,1.595,0); t.rotation.z=.8; } // cornici del parabrezza
  // portellone con lunotto, ruota di scorta, targa
  { const g=estr([[-.7,1.05],[-.7,1.62],[.7,1.62],[.7,1.05]],.04,.008,[[[-.58,1.13],[-.55,1.55],[.55,1.55],[.58,1.13]]]); g.rotateY(Math.PI/2); g.translate(-1.68,0,0); agg(piegaG(g),mC); } cubo(.02,.5,.012,mN,-1.722,.8,-.62); cubo(.03,.03,.12,mN,-1.725,.98,-.52);
  // luci di coda, verticali ai lati
  const stop=[]; for(const s of [-1,1]){ stop.push(cubo(.04,.2,.13,mR,-1.7,.86,s*.675)); cubo(.041,.06,.13,mA,-1.7,.99,s*.675); cubo(.041,.05,.13,mB,-1.7,.735,s*.675); }
  // muso: mascherina con listelli, fari rettangolari, frecce
  cubo(.05,.2,1.36,mN,1.605,.83,0); for(let i=0;i<4;i++) cubo(.03,.014,.66,mG,1.632,.76+i*.045,0); for(const s of [-1,1]){ cubo(.03,.155,.24,mM,1.622,.83,s*.47); cubo(.03,.13,.21,mF,1.634,.83,s*.47); cubo(.06,.15,.075,mA,1.585,.83,s*.655); }
  { const t=(w,h,f)=>{ const q=new THREE.CanvasTexture(tela(w,h,f)); q.colorSpace=THREE.SRGBColorSpace; return q; }; const scr=(txt,col,w,h,fs)=>t(w,h,g=>{ g.fillStyle=col; g.font=`700 ${fs}px "Barlow Condensed",sans-serif`; g.textAlign='center'; g.textBaseline='middle'; g.fillText(txt,w/2,h/2+2); });
    const pl=(w,h,tx,x,y,z,ry,tr=true)=>{ const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:tx,transparent:tr,roughness:.5})); o.position.set(x,y,z); o.rotation.y=ry; S.add(o); return o; }; pl(.34,.075,scr('SUZUKI','#d5d8da',256,56,54),1.651,.83,0,Math.PI/2); for(const s of [-1,1]) pl(.3,.07,scr('VITARA','#c9cdd0',256,60,54),-1.33,.985,s*.785,s>0?0:Math.PI);
    const targa=t(256,64,g=>{ g.fillStyle='#f4f4ee'; g.fillRect(0,0,256,64); g.strokeStyle='#222'; g.lineWidth=4; g.strokeRect(3,3,250,58); g.fillStyle='#16181a'; g.font='700 46px "Barlow Condensed",sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('JLX 1.6 4x4',128,35); }); pl(.4,.1,targa,1.79,.54,0,Math.PI/2,false); pl(.36,.09,targa,-1.79,.6,.42,-Math.PI/2,false); }
  // paraurti, soglie, codolini
  for(const [x,s] of [[1.67,1],[-1.68,-1]]){ const g=new THREE.CapsuleGeometry(.105,1.36,4,10); g.rotateX(Math.PI/2); g.scale(1,1.12,1); agg(g,mG,x,.565,0); cubo(.2,.1,1.3,mG,x-s*.02,.47,0); for(const z of [-1,1]) cubo(.34,.21,.09,mG,x-s*.17,.56,z*.745); } for(const z of [-.38,.38]) cubo(.05,.06,.14,mF,1.775,.6,z).material=mA;
  cubo(1.36,.13,.07,mG,0,.5,.775); cubo(1.36,.13,.07,mG,0,.5,-.775);
  for(const x of [-A,A]) for(const z of [-1,1]){ const s=new THREE.Shape(); s.absarc(0,0,r+.065,-.1,Math.PI+.1,false); s.absarc(0,0,r-.012,Math.PI+.1,-.1,true); const g=new THREE.ExtrudeGeometry(s,{depth:.09,bevelEnabled:true,bevelSize:.012,bevelThickness:.018,bevelSegments:2,curveSegments:20}); agg(g,mG,x,yc,z>0?.735:-.825); const i=new THREE.CylinderGeometry(r-.01,r-.01,.3,20,1,true,Math.PI/2,Math.PI); i.rotateX(Math.PI/2); const o=agg(i,mN,x,yc,z*.62); o.material=mN.clone(); o.material.side=THREE.DoubleSide; }
  // porte, maniglie, modanatura, specchi, tergicristalli
  for(const z of [-1,1]){ for(const x of [.6,-.5]) cubo(.012,.5,.01,mN,x,.79,z*.779); cubo(1.1,.012,.01,mN,.05,.565,z*.779); cubo(.13,.035,.03,mN,-.36,.955,z*.785); cubo(1.9,.045,.02,mG,-.0,.79,z*.785).scale.x=.66; const b=cubo(.09,.13,.17,mG,.52,1.16,z*.86); b.rotation.y=z*.15; } for(const z of [-.3,.32]){ const w=cubo(.32,.012,.02,mN,.5,1.2,z); w.rotation.z=-.82; w.rotation.y=.35; }
  cubo(.02,.13,.17,mG,1.05,.93,.78).visible=false; { const a=new THREE.CylinderGeometry(.006,.003,.75,5),o=agg(a,mN,.6,1.42,-.74); o.rotation.z=.5; }
  // telaio e meccanica, visibili da sotto e nei passaggi difficili
  for(const z of [-.42,.42]) cubo(3.1,.11,.07,mT,0,.43,z); cubo(.55,.16,.36,mT,.15,.38,.08); cubo(.6,.2,.5,mT,.95,.42,0); { const a=new THREE.CylinderGeometry(.028,.028,1.05,8); a.rotateZ(Math.PI/2); agg(a,mT,-.5,.37,.05); const t=new THREE.CylinderGeometry(.032,.032,2.1,8); t.rotateZ(Math.PI/2); agg(t,mM,-.55,.4,.3); } cubo(.5,.17,.5,mT,-1.32,.44,-.15);
  const ponte=new THREE.Group(); S.add(ponte); { const a=new THREE.CylinderGeometry(.045,.045,1.2,10); a.rotateX(Math.PI/2); agg(a,mT,0,0,0,ponte); const b=new THREE.SphereGeometry(.125,14,10); agg(b,mT,0,0,.08,ponte); }
  const molle=[]; for(const z of [-.46,.46]){ const c=new THREE.CatmullRomCurve3(Array.from({length:61},(_,i)=>V3(Math.cos(i/60*Math.PI*10)*.055,i/60*.26,Math.sin(i/60*Math.PI*10)*.055))),m=agg(new THREE.TubeGeometry(c,90,.009,5),mM,-A,.4,z); molle.push(m); }
  // ruote: gomma tassellata e cerchio in acciaio a razze
  const R=.348; const profilo=[[.2,-.09],[.235,-.1],[.31,-.1],[.334,-.088],[.344,-.07],[.344,.07],[.334,.088],[.31,.1],[.235,.1],[.2,.09]].map(p=>new THREE.Vector2(p[0],p[1])),gG=new THREE.LatheGeometry(profilo,40); gG.rotateX(Math.PI/2);
  const gT=(()=>{ const P=[],n=30; for(let i=0;i<n;i++) for(const [z,o] of [[-.068,0],[-.023,.5],[.023,0],[.068,.5]]){ const b=new THREE.BoxGeometry(.02,.05,.036); b.translate(R-.007,0,z); b.rotateZ((i+o)/n*Math.PI*2); P.push(b.toNonIndexed()); } const g=new THREE.BufferGeometry(); for(const k of ['position','normal']){ const a=new Float32Array(P.reduce((s,q)=>s+q.attributes[k].array.length,0)); let i=0; for(const q of P){ a.set(q.attributes[k].array,i); i+=q.attributes[k].array.length; } g.setAttribute(k,new THREE.BufferAttribute(a,3)); } return g; })();
  const gC=(()=>{ const s=new THREE.Shape(); s.absarc(0,0,.2,0,7,false); const fori=[]; for(let i=0;i<8;i++){ const a=i/8*Math.PI*2,h=new THREE.Path(); const pt=(rr,t)=>[Math.cos(a+t)*rr,Math.sin(a+t)*rr]; h.moveTo(...pt(.105,-.13)); h.lineTo(...pt(.168,-.2)); h.quadraticCurveTo(...pt(.182,0),...pt(.168,.2)); h.lineTo(...pt(.105,.13)); h.closePath(); fori.push(h); } s.holes=fori; const g=new THREE.ExtrudeGeometry(s,{depth:.02,bevelEnabled:true,bevelSize:.006,bevelThickness:.008,bevelSegments:2,curveSegments:28}); return g; })(), gB=new THREE.CylinderGeometry(.21,.21,.17,28,1,true); gB.rotateX(Math.PI/2); const gH=new THREE.CylinderGeometry(.045,.055,.05,14); gH.rotateX(Math.PI/2); const gD=new THREE.CylinderGeometry(.185,.185,.05,20); gD.rotateX(Math.PI/2);
  const mCe=fango(std('#b4b8bc',.42,.7)); mCe.side=THREE.DoubleSide;
  const ruota=(lato)=>{ const w=new THREE.Group(); agg(gG,mGo,0,0,0,w); agg(gT,mGo,0,0,0,w); agg(gB,mCe,0,0,0,w); const c=agg(gC,mCe,0,0,lato*.035,w); if(lato<0) c.rotation.y=Math.PI; agg(gH,mN,0,0,lato*.085,w); agg(gD,mT,0,0,-lato*.02,w); for(let i=0;i<5;i++){ const a=i/5*6.283,b=new THREE.CylinderGeometry(.009,.009,.03,6); b.rotateX(Math.PI/2); agg(b,mM,Math.cos(a)*.07,Math.sin(a)*.07,lato*.07,w); } return w; };
  const ruote=[0,1,2,3].map(i=>{ const l=i%2?1:-1,p=new THREE.Group(),w=ruota(l); p.add(w); p.position.set(i<2?A:-A,.335,l*.7); S.add(p); return {p,w}; });
  { const s=ruota(1); s.rotation.y=-Math.PI/2; s.position.set(-1.83,.98,-.1); S.add(s); }
  return {G,S,ruote,ponte,molle,sporco,tinta:t=>mC.color.set(TINTE[t]||TINTE.nero),stop:v=>mR.emissiveIntensity=v?2.4:.15,retro:v=>mB.emissiveIntensity=v?1.6:0,
    // c: compressioni delle quattro sospensioni, st sterzo, giro rotazioni
    posa(r,sa){ const y=i=>.3365+r[i].c; for(let i=0;i<4;i++){ ruote[i].p.position.y=y(i)-(i<2?0:.002); ruote[i].w.rotation.z=-r[i].giro; if(i<2) ruote[i].p.rotation.y=-sa[i]; } const a=Math.atan2(y(3)-y(2),1.4); ponte.position.set(-A,(y(2)+y(3))/2,0); ponte.rotation.x=-a; ruote[2].p.rotation.x=ruote[3].p.rotation.x=-a; for(const [i,z] of [[0,-.46],[1,.46]]){ const b=(y(2)+y(3))/2+Math.tan(a)*z+.05; molle[i].position.y=b; molle[i].scale.y=Math.max(.25,(.68-b)/.26); } } };
}
Object.assign(self,{creaVitara,officina,TINTE});
}
