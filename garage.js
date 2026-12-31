// Il garage a Limonetto (Limone Piemonte): capannone aperto davanti con nove posti e piazzale asfaltato. Le misure stanno in T.garage: u va dal capannone verso la strada, v di lato.
'use strict';
function creaGarage(T){ const g=T.garage,G=new THREE.Group(),su=new THREE.Group(),mat=(c,o={})=>new THREE.MeshLambertMaterial({color:c,...o}),mM=mat('#d9d3c4'),mT=mat('#8b3a2b'),mF=mat('#39424a'),mR=mat('#d8231f'),mS=mat('#6d7479'),W=g.w/2,D0=g.dietro,D1=g.davanti;
  G.position.set(g.x,g.h,g.z); G.rotation.y=-g.a; G.add(su);
  const cubo=(l,h,p,m,x,y,z,o=G)=>{ const b=new THREE.Mesh(new THREE.BoxGeometry(l,h,p),m); b.position.set(x,y,z); b.castShadow=b.receiveShadow=true; o.add(b); return b; };
  // pareti con zoccolo e lesene, pilastri davanti
  cubo(.3,5.3,g.w+.3,mM,D0,2.65,0); cubo(.36,.9,g.w+.36,mS,D0,.45,0); for(const s of [-1,1]){ cubo(D1-D0,5.5,.3,mM,(D0+D1)/2,2.75,s*W); cubo(D1-D0+.06,.9,.36,mS,(D0+D1)/2,.45,s*W); }
  for(const v of g.pilastri){ cubo(.36,5.9,.36,mF,D1-.3,2.95,v); cubo(.5,.5,.5,mR,D1-.3,.25,v); } for(let i=0;i<=g.n;i+=1) cubo(.12,5.2,.3,mF,D0+.2,2.6,-W+i*g.passo);
  // tetto a una falda con travi: sparisce quando sei sotto, così la visuale resta libera
  const L=D1-D0+1.6,te=cubo(L,.14,g.w+1,mT,(D0+D1)/2+.3,5.95,0,su); te.rotation.z=.05; for(let i=0;i<=g.n;i++){ const t=cubo(L-.3,.26,.14,mF,(D0+D1)/2+.2,5.74,-W+i*g.passo,su); t.rotation.z=.05; } cubo(.16,.95,g.w+1,mF,D1+.95,6.05,0,su);
  const scritta=(t,w,h,px,fondo,col)=>{ const c=document.createElement('canvas'); c.width=1024; c.height=Math.round(1024*h/w); const x=c.getContext('2d'); if(fondo){ x.fillStyle=fondo; x.fillRect(0,0,c.width,c.height); } x.fillStyle=col; x.font=`700 ${px}px "Barlow Condensed","Arial Narrow",sans-serif`; x.textAlign='center'; x.textBaseline='middle'; x.fillText(t,512,c.height/2+px*.05); const q=new THREE.CanvasTexture(c); q.colorSpace=THREE.SRGBColorSpace; q.anisotropy=4; return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:q,transparent:!fondo})); };
  { const s=scritta('GARAGE LIMONE PIEMONTE',13,.85,64,'#39424a','#ffffff'); s.rotation.y=Math.PI/2; s.position.set(D1+1.04,6.05,0); su.add(s); }
  // righe e numeri dei posti
  const mL=new THREE.MeshBasicMaterial({color:'#e8e4d6',polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),riga=(l,p,x,z)=>{ const r=new THREE.Mesh(new THREE.PlaneGeometry(l,p),mL); r.rotation.x=-Math.PI/2; r.position.set(x,.025,z); r.receiveShadow=true; G.add(r); }; for(let i=1;i<g.n;i++) riga(D1-D0-1,.12,(D0+D1)/2,-W+i*g.passo); riga(.12,g.w-.6,D1+.4,0);
  for(let i=0;i<g.n;i++){ const s=scritta(String(i+1),1.5,1.5,900,'','#e8e4d6'); s.rotation.set(-Math.PI/2,0,Math.PI/2); s.position.set(D1+1.5,.03,-W+(i+.5)*g.passo); s.material.polygonOffset=true; s.material.polygonOffsetFactor=-2; G.add(s); }
  return {G,su,mostra(S,cam){ const d=Math.hypot(cam.position.x-g.x,cam.position.z-g.z); G.visible=d<1500; if(!G.visible)return; const [u,v]=T.nelGarage(S.x,S.z); su.visible=!(u>D0-1&&u<D1+4.5&&Math.abs(v)<W+1); }}; }
if(typeof module!=='undefined') module.exports={creaGarage};
