// Unimog U 1300 L, costruito a pezzi: cabina corta e alta col muso spiovente, fari nel paraurti, cassone con sponde e centine, telaio curvo, ponti a portale con la scatola degli ingranaggi sul mozzo.
// Origine: a terra, a metà del passo. X avanti, Y su, Z destra.
'use strict';
{
const {banco,materiali,due,fuoriZ,gambe,curva}=bancoModelli;
function creaUnimog(tinta,env){
  const O=officina(env,1.625,.36),{G,S,sporco,agg,cubo,estr,colora}=O,V=Fisica.AUTO.unimog,A=1.625,m=materiali(O,TINTE[tinta]||TINTE.verde,'#2a2c2e'),B=banco(O,m.M,m.T,m.Go,m.Ce),{compatta,tubo,scritta,targa}=B,mTelo=O.fango(O.std('#5d604a',.95,0)),mLeg=O.fango(O.std('#7a5f40',.9,0));
  const piega=g=>fuoriZ(g,(x,y)=>1-(y>1.85?(y-1.85)*.13:0)-(x>2?(x-2)**2*.35:0));
  // cabina: parte bassa col passaruota alto, muso corto inclinato, tetto piatto
  agg(piega(estr([[.52,.98],[.86,.98],[1.0,1.24],[1.24,1.4],[1.98,1.4],[2.2,1.24],[2.3,1.0],[2.5,1.02],[2.54,1.18],[2.48,1.46],[2.26,1.7],[1.98,1.8],[.52,1.8]],1.96,.045)),m.C);
  agg(piega(estr([[1.96,1.76],[1.66,2.5],[.56,2.5],[.56,1.76]],1.8,.01)),m.V);
  due(s=>{ const g=estr([[2.03,1.77],[1.7,2.54],[.5,2.54],[.5,1.77]],.055,.012,[[[1.84,1.84],[1.58,2.44],[.84,2.44],[.84,1.84]]]); g.translate(0,0,s*.925); agg(piega(g),m.C); });
  { const g=estr([[.5,1.77],[.5,2.54],[.58,2.54],[.58,1.77]],1.84,.01); agg(piega(g),m.C); cubo(.02,.34,1.1,m.V,.492,2.18,0); } agg(piega(estr([[1.74,2.48],[1.66,2.56],[1.3,2.62],[.56,2.62],[.48,2.56],[.48,2.48]],1.86,.03)),m.C); { const q=new THREE.CylinderGeometry(.24,.24,.03,24); agg(q,m.N,1.05,2.635,.35); }
  // muso: presa d'aria nera, stella, paraurti d'acciaio con i fari
  { const g=estr([[-.52,0],[-.46,.3],[.46,.3],[.52,0]],.03,.008); g.rotateY(Math.PI/2); g.rotateZ(.55); agg(g,m.N,2.53,1.2,0); for(let i=0;i<4;i++){ const b=cubo(.02,.018,.9,m.G,2.527-i*.036,1.255+i*.06,0); b.rotation.z=.55; } const t=new THREE.TorusGeometry(.085,.012,8,28); t.rotateY(Math.PI/2); t.rotateZ(.6); agg(t,m.M,2.44,1.56,0); for(let i=0;i<3;i++){ const b=new THREE.BoxGeometry(.012,.085,.014); b.translate(0,.042,0); b.rotateX(i*2.094); b.rotateZ(.6); agg(b,m.M,2.44,1.56,0); } }
  agg(estr([[2.34,.72],[2.56,.74],[2.6,.82],[2.6,1.0],[2.54,1.05],[2.34,1.05]],2.04,.025),m.G); due(s=>{ const c=new THREE.CylinderGeometry(.1,.1,.03,24); c.rotateZ(Math.PI/2); agg(c,m.M,2.605,.895,s*.74); const f=new THREE.CylinderGeometry(.086,.086,.03,24); f.rotateZ(Math.PI/2); agg(f,m.F,2.615,.895,s*.74); cubo(.03,.08,.13,m.A,2.605,.895,s*.93); const a=new THREE.TorusGeometry(.05,.016,8,18); agg(a,m.R,2.6,.76,s*.42); });
  // parafanghi, gradino, porte, specchi, tergicristalli, scarico e presa d'aria alti dietro la cabina
  due(s=>{ agg(estr([[.86,.98],[1.02,1.25],[1.25,1.42],[1.98,1.42],[2.2,1.26],[2.3,1.02],[2.25,1.0],[2.16,1.22],[1.96,1.37],[1.27,1.37],[1.06,1.22],[.9,.96]],.16,.01),m.G,0,0,s*.98); cubo(.3,.04,.24,m.T,.72,.72,s*.9); for(const x of [.58,.88]) cubo(.03,.3,.04,m.T,x,.86,s*.92); cubo(.012,.7,.012,m.N,.84,1.45,s*.985); cubo(.15,.035,.035,m.N,.96,1.66,s*1.0); cubo(.05,.36,.18,m.N,1.95,2.14,s*1.18); tubo([[1.92,1.92,s*.94],[1.95,1.98,s*1.16],[1.95,2.32,s*1.16],[1.78,2.38,s*.92]],.012,m.N); cubo(.02,.1,.05,m.A,2.1,1.62,s*.985); });
  for(const z of [-.5,.05,.55]){ const w=cubo(.5,.014,.022,m.N,1.86,2.06,z); w.rotation.z=-1.15; w.rotation.y=.2; }
  tubo([[.4,.9,-.82],[.4,2.72,-.82]],.05,m.M); cubo(.16,.9,.16,m.N,.38,1.35,-.82); { const q=new THREE.CylinderGeometry(.1,.1,.3,16); agg(q,m.N,.38,2.5,.78); tubo([[.38,1.1,.78],[.38,2.4,.78]],.055,m.N); }
  // cassone: pianale di legno, sponde a doghe, centine col telo
  const x0=-2.56,x1=.2,cx=(x0+x1)/2,lx=x1-x0; cubo(lx,.1,2.16,m.T,cx,1.15,0); cubo(lx-.06,.03,2.1,mLeg,cx,1.215,0); due(s=>{ for(let i=0;i<3;i++) cubo(lx,.15,.035,m.C,cx,1.31+i*.165,s*1.075); for(const x of [x0+.03,cx,x1-.03]) cubo(.06,.56,.05,m.C,x,1.45,s*1.095); for(const x of [x0+.4,x1-.5]) cubo(.05,.1,.03,m.M,x,1.26,s*1.11); cubo(.03,.06,.1,m.A,cx,1.15,s*1.085); }); for(const x of [x0,x1]) for(let i=0;i<3;i++) cubo(.035,.15,2.12,m.C,x,1.31+i*.165,0);
  { const P=curva([[-1.06,1.72],[-1.05,2.3],[-.92,2.62],[0,2.74],[.92,2.62],[1.05,2.3],[1.06,1.72]],4),g=estr([...P,...P.map(([a,b])=>[a*.975,b-.03]).reverse()],lx-.04,.006); g.rotateY(Math.PI/2); agg(g,mTelo,cx,0,0); for(const x of [x0+.03,x1-.03]){ const q=estr(P,.02,.004); q.rotateY(Math.PI/2); agg(q,mTelo,x,0,0); } for(let i=0;i<4;i++){ const q=estr([...P.map(([a,b])=>[a*1.008,b+.012]),...P.map(([a,b])=>[a*.99,b-.01]).reverse()],.05,.005); q.rotateY(Math.PI/2); agg(q,mTelo,x0+.25+i*(lx-.5)/3,0,0); } cubo(.02,.8,.9,m.N,x0-.0,2.15,0).visible=false; }
  due(s=>{ cubo(.05,.12,.34,m.R,-2.62,.98,s*.8); cubo(.052,.12,.1,m.A,-2.62,.98,s*.97); cubo(.052,.12,.08,m.B,-2.62,.98,s*.62); cubo(.02,.34,.42,m.G,-2.42,.86,s*.9); }); cubo(.08,.12,1.9,m.T,-2.58,.98,0);
  targa(.5,.1,scritta('UNIMOG','','#e8eaea',290,62,58),2.625,1.0,0,Math.PI/2); due(s=>targa(.42,.09,scritta('U 1300 L','','#e8eaea',290,62,56),1.2,1.55,s*1.012,s>0?0:Math.PI)); targa(.5,.11,scritta('U 1300','#f4f4ee','#16181a',290,64,48),2.625,.8,0,Math.PI/2); targa(.5,.11,scritta('U 1300','#f4f4ee','#16181a',290,64,48),-2.648,.98,0,-Math.PI/2);
  // telaio a longheroni che scende al centro, motore, cambio, tubi di spinta ai ponti, serbatoio, scorta
  due(s=>{ const g=estr([[2.35,.98],[2.35,.84],[1.1,.84],[.6,.74],[-.9,.74],[-1.3,.92],[-2.55,.92],[-2.55,1.06],[-1.25,1.06],[-.85,.9],[.6,.9],[1.05,.98]],.07,.006); agg(g,m.T,0,0,s*.38); }); for(const x of [2.2,.9,-.3,-1.3,-2.45]){ const q=new THREE.CylinderGeometry(.045,.045,.76,10); q.rotateX(Math.PI/2); agg(q,m.T,x,x>-1&&x<.8?.82:.95,0); } cubo(1.1,.5,.55,m.T,1.55,1.12,0); cubo(.9,.34,.42,m.T,.35,.88,0); cubo(.8,.36,.34,m.G,-.3,.84,.78); cubo(.5,.34,.3,m.G,-.35,.86,-.76);
  compatta(S);
  const ponte=bar=>{ const p=new THREE.Group(); S.add(p); const c=(q,l,x,y,z,mat=m.T)=>{ const g=new THREE.CylinderGeometry(q,q,l,14); g.rotateX(Math.PI/2); agg(g,mat,x,y,z,p); }; c(.085,1.3,0,0,0); const d=new THREE.SphereGeometry(.19,18,14); d.scale(1,1,.85); agg(d,m.T,0,.01,0,p); for(const s of [-1,1]){ cubo(.2,.36,.13,m.T,0,-.06,s*.69,p); c(.1,.1,0,-.14,s*.76); } if(bar) c(.022,1.4,.25,-.02,0,m.M); { const g=new THREE.CylinderGeometry(.07,.09,1,12); g.rotateZ(Math.PI/2); agg(g,m.T,bar?-.55:.55,.06,0,p); } compatta(p); return p; };
  const g=gambe(O,m,B,V,A,{ruota:B.ruote(V.R,.155,.262,8,.09,22),ponti:[ponte(true),ponte(false)],su:.14,mz:.5,mx:[-.12,.12],alto:1.0});
  return {G,S,ruote:g.ruote,posa:g.posa,sporco,tinta:colora(m.C),stop:v=>m.R.emissiveIntensity=v?2.4:.15,retro:v=>m.B.emissiveIntensity=v?1.6:0};
}
Object.assign(self,{creaUnimog});
}
