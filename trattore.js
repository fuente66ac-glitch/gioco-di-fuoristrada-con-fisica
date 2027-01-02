// Trattore Fiat 55-66 DT, costruito a pezzi: cofano stretto, cabina a quattro montanti, ruote dietro grandi e davanti piccole, zavorre o lama davanti.
// Origine: a terra, a metà del passo. X avanti, Y su, Z destra.
'use strict';
{
const {banco,materiali,due,gambe}=bancoModelli;
function creaTrattore(tinta,env){
  const V=Fisica.AUTO.trattore,A=V.L/2,RD=.55,giu=V.R-RD,O=officina(env,A,.42),{G,S,sporco,agg,cubo,estr,colora}=O,m=materiali(O,TINTE[tinta]||TINTE.arancio,'#d9d3c0'),B=banco(O,m.M,m.T,m.Go,m.Ce),{compatta,tubo,scritta,targa}=B,cil=(r,l,x,y,z,mat,as='z',r2=r)=>{ const g=new THREE.CylinderGeometry(r,r2,l,18); if(as==='z') g.rotateX(Math.PI/2); if(as==='x') g.rotateZ(Math.PI/2); return agg(g,mat,x,y,z); };
  // blocco motore, cambio e ponte: sono loro il telaio
  cubo(1.0,.42,.42,m.T,.95,.86,0); cubo(.95,.46,.36,m.T,0,.8,0); cubo(.62,.5,.5,m.T,-.95,.78,0); cubo(.5,.16,.36,m.G,1.42,.78,0); cil(.13,.05,.55,.98,-.24,m.M); cubo(.6,.3,.2,m.G,-.12,.62,-.4); cubo(.3,.24,.18,m.N,.12,.64,.4);
  // cofano con la linea spiovente, mascherina nera e fari dentro
  agg(estr([[1.72,.98],[1.7,1.38],[1.6,1.47],[.5,1.56],[.4,1.5],[.4,1.02]],.56,.03),m.C); due(s=>{ cubo(.62,.2,.012,m.N,1.05,1.2,s*.283); for(let i=0;i<4;i++) cubo(.62,.012,.016,m.G,1.05,1.14+i*.04,s*.285); });
  cubo(.03,.42,.46,m.N,1.715,1.16,0); for(let i=0;i<6;i++) cubo(.012,.012,.42,m.G,1.733,1.0+i*.05,0); due(s=>{ cubo(.02,.1,.15,m.F,1.735,1.3,s*.13); });
  // scarico verticale e filtro dell'aria sul cofano
  cil(.03,.85,1.02,1.95,-.16,m.N,'y'); cil(.065,.42,1.02,1.78,-.16,m.T,'y'); cil(.05,.3,.72,1.66,.14,m.N,'y'); cil(.08,.07,.72,1.83,.14,m.N,'y');
  // cabina: vetri scuri, montanti, tetto bombato con i fari da lavoro
  agg(estr([[.36,1.12],[.3,2.28],[-.98,2.28],[-1.12,1.45],[-.9,1.12]],1.2,.01),m.V); due(s=>{ tubo([[.38,1.05,s*.62],[.32,2.3,s*.6]],.03,m.N); tubo([[-.52,1.1,s*.63],[-.5,2.3,s*.6]],.022,m.N); tubo([[-1.13,1.42,s*.62],[-1.0,2.3,s*.6]],.03,m.N); cubo(.02,.24,.14,m.N,.5,1.95,s*.86); tubo([[.34,2.05,s*.61],[.5,2.05,s*.86]],.012,m.N); cubo(.05,.09,.16,m.F,.4,2.3,s*.42); cubo(.05,.09,.16,m.F,-1.1,2.3,s*.42); cubo(.14,.03,.03,m.M,-.42,1.5,s*.625); });
  agg(estr([[.46,2.28],[.44,2.36],[.2,2.42],[-.95,2.42],[-1.12,2.36],[-1.14,2.28]],1.34,.035),m.C); { const g=new THREE.CylinderGeometry(.05,.06,.13,14); agg(g,m.A,-.9,2.49,.45); }
  { const w=cubo(.012,.42,.02,m.N,.375,1.42,.12); w.rotation.x=.5; } cubo(.9,.06,1.1,m.G,-.25,1.06,0);
  // parafanghi dietro larghi, sopra le ruote; gradini, serbatoio e luci
  due(s=>{ agg(estr([[-.28,1.02],[-.42,1.34],[-.72,1.46],[-1.32,1.46],[-1.62,1.32],[-1.8,1.02],[-1.76,1.0],[-1.58,1.27],[-1.3,1.41],[-.74,1.41],[-.46,1.3],[-.32,1.0]],.44,.01),m.C,0,0,s*.8); cubo(1.0,.5,.03,m.C,-1.0,1.2,s*.6); cubo(.05,.1,.2,m.R,-1.68,1.34,s*.84); cubo(.05,.1,.09,m.A,-1.68,1.34,s*1.0-.0); cubo(.05,.06,.14,m.A,-.4,1.42,s*.9); for(const y of [.42,.7]) cubo(.28,.03,.2,m.G,.1,y,s*.62); tubo([[.24,.42,s*.62],[.24,1.02,s*.56]],.014,m.T); });
  // parafanghini davanti che stanno fermi col cofano, zavorre o attacco della lama
  const conLama=!!V.lama; cubo(.34,.14,.4,m.T,1.72,.74,0);
  if(!conLama) for(let i=0;i<6;i++) cubo(.24,.3,.07,m.G,1.92,.76,-.21+i*.084);
  // attacco a tre punti e gancio dietro
  due(s=>{ tubo([[-1.2,.62,s*.26],[-1.72,.5,s*.38]],.028,m.T); tubo([[-1.18,1.05,s*.3],[-1.5,1.02,s*.36],[-1.55,.56,s*.36]],.02,m.T); }); tubo([[-1.2,1.0,0],[-1.62,.96,0]],.02,m.M); cubo(.16,.3,.1,m.T,-1.3,.72,0); cubo(.5,.05,.12,m.T,-1.55,.66,0); due(s=>cubo(.05,.06,.1,m.B,-1.68,1.25,s*.72));
  due(s=>targa(.56,.11,scritta('FIAT','','#f2efe4',290,62,58),.84,1.42,s*.287,s>0?0:Math.PI)); due(s=>targa(.34,.09,scritta('55-66 DT','','#f2efe4',290,76,62),1.38,1.37,s*.287,s>0?0:Math.PI)); targa(.22,.07,scritta('FIAT','','#e8eaea',200,62,56),1.742,1.43,0,Math.PI/2); targa(.34,.1,scritta('CN 55 66','#f4f4ee','#16181a',290,76,56),-1.705,1.2,.84,-Math.PI/2);
  compatta(S);
  // la lama: bracci imperniati sotto la pancia, scudo curvo che si alza e si gira
  let lama=null,scudo=null; if(conLama){ lama=new THREE.Group(); S.add(lama); const pz=(g,mat,x,y,z,d)=>agg(g,mat,x,y,z,d),bx=V.lama.x-.7; lama.position.set(.7,.62,0);
    due(s=>{ const g=estr([[0,.05],[bx-.1,-.28],[bx,-.28],[bx,-.4],[bx-.15,-.42],[0,-.06]],.08,.008); pz(g,m.T,0,0,s*.3,lama); }); pz(new THREE.BoxGeometry(.14,.16,.8),m.T,bx-.04,-.34,0,lama); { const g=new THREE.CylinderGeometry(.035,.035,.55,12); g.rotateZ(-.9); pz(g,m.M,bx-.45,.0,0,lama); }
    scudo=new THREE.Group(); scudo.position.set(bx,-.62,0); lama.add(scudo); const P=[]; for(let i=0;i<=8;i++){ const a=-.95+i/8*1.75; P.push([.5-Math.cos(a)*.5-.02,.40+Math.sin(a)*.46]); } const g=estr([...P,...P.map(([a,b])=>[a-.03,b]).reverse()],V.lama.w,.006); pz(g,m.C,0,0,0,scudo); pz(new THREE.BoxGeometry(.05,.1,V.lama.w),m.M,.2,.05,0,scudo); for(const z of [-.8,-.27,.27,.8]) pz(new THREE.BoxGeometry(.06,.62,.05),m.G,-.05,.42,z,scudo); due(s=>{ pz(new THREE.BoxGeometry(.03,.3,.03),m.A,.2,.95,s*(V.lama.w/2-.03),scudo); }); compatta(lama); compatta(scudo); }
  // ponti e ruote: davanti più piccole, quindi il ponte sta più basso
  const ponte=(y,r)=>{ const p=new THREE.Group(); S.add(p); const g=new THREE.CylinderGeometry(r,r,1.15,14); g.rotateX(Math.PI/2); agg(g,m.T,0,y,0,p); const d=new THREE.SphereGeometry(r*2,16,12); d.scale(1,1,.85); agg(d,m.T,0,y,0,p); due(s=>cubo(.17,.2,.16,m.T,0,y,s*.52,p)); compatta(p); return p; };
  const fai=(R,w,c,n)=>{ // costole agricole a V, grosse e distanziate
    const L=[]; for(let i=0;i<n;i++) for(const s of [-1,1]){ const b=new THREE.BoxGeometry(.045,.045,w*1.12); b.rotateX(s*.72); b.translate(R-.018,0,s*w*.5); b.rotateZ((i+(s>0?.5:0))/n*Math.PI*2); L.push(b); }
    const gG=new THREE.LatheGeometry([[c,-w*.8],[c+.04,-w],[R-.12,-w*1.06],[R-.05,-w*.96],[R-.036,0],[R-.05,w*.96],[R-.12,w*1.06],[c+.04,w],[c,w*.8]].map(p=>new THREE.Vector2(...p)),36); gG.rotateX(Math.PI/2);
    return l=>{ const g=new THREE.Group(); agg(gG.clone(),m.Go,0,0,0,g); for(const b of L) agg(b.clone(),m.Go,0,0,0,g); const d=new THREE.CylinderGeometry(c*.98,c*.72,.1,28); d.rotateX(l*Math.PI/2); agg(d,m.Ce,0,0,l*w*.25,g); const q=new THREE.CylinderGeometry(c+.004,c+.004,w*1.7,28,1,true); q.rotateX(Math.PI/2); agg(q,m.Ce,0,0,0,g); const h=new THREE.CylinderGeometry(c*.3,c*.34,.14,18); h.rotateX(Math.PI/2); agg(h,m.T,0,0,l*w*.5,g); for(let i=0;i<8;i++){ const a=i/8*6.283,v=new THREE.CylinderGeometry(.014,.014,.03,6); v.rotateX(Math.PI/2); agg(v,m.M,Math.cos(a)*c*.55,Math.sin(a)*c*.55,l*w*.62,g); } compatta(g); return g; }; };
  const ra=fai(RD,.13,.31,15),rp=fai(V.R,.185,.36,18); let n=0; const ruota=l=>{ if(n++>1) return rp(l); const g=new THREE.Group(),w=ra(l); w.position.y=-giu; g.add(w); g.userData.vera=w; return g; };
  const g=gambe(O,m,B,V,A,{ruota,ponti:[ponte(-giu,.075),ponte(0,.12)],mz:.4,molle:[0,0]});
  const posa=(r,sa,t,s)=>{ g.posa(r,sa); for(const i of [0,1]){ const w=g.ruote[i].w; w.userData.vera.rotation.z=w.rotation.z*V.R/RD; w.rotation.z=0; } if(lama){ const q=s?.lam||{y:.42,g:0}; lama.rotation.z=Math.asin(clamp((q.y)/(V.lama.x-.7),-.3,.6)); scudo.rotation.set(0,-q.g,-lama.rotation.z,'ZYX'); } };
  return {G,S,ruote:g.ruote,posa,sporco,tinta:colora(m.C),stop:v=>m.R.emissiveIntensity=v?2.4:.15,retro:v=>m.B.emissiveIntensity=v?1.6:0};
}
// Spazzaneve di Unimog e MAN: piastra sul paraurti, parallelogramma con i pistoni, scudo curvo col filo d'acciaio, molle e paline ai lati
function spazzaneve(B,L,k,env){ const O=officina(env,1.6,.3),N=O.S,{agg,estr}=O,m=materiali(O,'#e0701a','#2a2c2e'),q=banco(O,m.M,m.T,m.Go,m.Ce),{compatta,tubo}=q,naso=k==='unimog'?2.58:3.42,h=L.h,x1=L.x,box=(a,b,c,mt,x,y,z,d)=>agg(new THREE.BoxGeometry(a,b,c),mt,x,y,z,d);
  box(.1,.62,1.0,m.T,naso+.03,.82,0,N); due(s=>{ box(.14,.16,.1,m.G,naso+.12,.62,s*.38,N); box(.14,.14,.1,m.G,naso+.12,1.05,s*.38,N); box(.5,.1,.1,m.T,naso-.2,.68,s*.4,N); }); compatta(N); B.S.add(N); N.position.set(0,0,0);
  const bra=new THREE.Group(),sup=new THREE.Group(),pis=new THREE.Group(),sc=new THREE.Group(),l=x1-naso-.2; N.add(bra,sup,pis,sc); bra.position.set(naso+.14,.62,0); sup.position.set(naso+.14,1.05,0); pis.position.set(naso+.14,1.02,0);
  due(s=>{ box(l,.11,.08,m.T,l/2,0,s*.38,bra); box(l,.06,.06,m.T,l/2,0,s*.38,sup); }); box(.09,.1,.84,m.T,l*.75,0,0,bra); { const g=new THREE.CylinderGeometry(.045,.045,l*.62,14); g.rotateZ(Math.PI/2); agg(g,m.T,l*.31,0,0,pis); const a=new THREE.CylinderGeometry(.024,.024,l*.42,10); a.rotateZ(Math.PI/2); agg(a,m.M,l*.6,0,0,pis); }
  const P=[]; for(let i=0;i<=10;i++){ const a=-1.0+i/10*2.0; P.push([.12+.52-Math.cos(a)*.52,h*.46+Math.sin(a)*h*.53]); } const w=L.w,n=4; for(let i=0;i<n;i++) agg(estr([...P,...P.map(([a,b])=>[a-.035,b]).reverse()],w/n-.012,.006),m.C,0,0,(i+.5)*w/n-w/2,sc);
  box(.04,.13,w,m.M,.32,.065,0,sc); for(let i=0;i<=n*2;i++) box(.07,h*.8,.035,m.G,.04,h*.48,(i/(n*2)-.5)*(w-.1),sc); for(const y of [.3,.7]) tubo([[-.0,h*y,-w/2+.05],[-.0,h*y,w/2-.05]],.04,m.T,sc); box(.16,.5,.9,m.T,-.06,.48,0,sc); for(const z of [-.8,-.28,.28,.8]) tubo([[.0,.5,z*w/2.9],[.14,.16,z*w/2.9]],.035,m.M,sc);
  box(.09,.05,w,m.N,.34,h*1.0,0,sc); due(s=>{ tubo([[.25,h*.95,s*(w/2-.04)],[.25,h+.55,s*(w/2-.04)]],.014,m.T,sc); box(.02,.2,.12,m.A,.25,h+.48,s*(w/2-.04),sc); box(.05,.12,.16,m.F,-.02,h+.1,s*(w/2-.35),sc); });
  for(const g of [bra,sup,pis,sc]) compatta(g); const v=s=>{ const p=s?.lam||{y:L.su,g:0},a=Math.asin(clamp(p.y/l,-.6,.8)); bra.rotation.z=sup.rotation.z=a; pis.rotation.z=Math.atan2(l*Math.sin(a)-.36,l*Math.cos(a)); sc.position.set(x1-.14-(1-Math.cos(a))*l,p.y,0); sc.rotation.y=-p.g; }; v(); const posa=B.posa; B.posa=(...a)=>{ posa.apply(B,a); v(a[3]); }; }
Object.assign(self,{creaTrattore,spazzaneve});
}
