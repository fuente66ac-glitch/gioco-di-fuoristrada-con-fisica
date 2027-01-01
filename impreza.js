// Subaru Impreza GT Turbo del 1999, berlina. La scocca è una pelle curva tirata su tante sezioni, non una sagoma tagliata: muso arrotondato, parafanghi bombati, padiglione che si stringe salendo, alettone ad arco.
// Origine: a terra, a metà del passo. X avanti, Y su, Z destra.
'use strict';
{
const {banco,materiali,due,gambe}=bancoModelli;
const A=1.26,Y=.32,r=.352,MUSO=2.13,CODA=-2.17;
const fra=P=>x=>{ let i=0; while(i<P.length-2&&x>P[i+1][0]) i++; const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)],h=c[0]-b[0],t=clamp((x-b[0])/h,0,1),m=(c[1]-a[1])/(c[0]-a[0]||1)*h,n=(d[1]-b[1])/(d[0]-b[0]||1)*h; return b[1]*(2*t*t*t-3*t*t+1)+m*(t*t*t-2*t*t+t)+c[1]*(3*t*t-2*t*t*t)+n*(t*t*t-t*t); };
// viste di fianco e in pianta: mezzeria del cofano e del baule, spalla, mezza larghezza
const cima=fra([[-2.17,.925],[-2.05,.955],[-1.5,.965],[-1.1,.96],[.6,.935],[.95,.9],[1.3,.845],[1.7,.775],[2.0,.715],[2.13,.675]]);
const spalla=fra([[-2.17,.87],[-1.9,.9],[-1.3,.905],[0,.875],[.9,.835],[1.3,.79],[1.7,.735],[2.0,.68],[2.13,.642]]);
const larga=fra([[-2.17,.785],[-1.9,.82],[-1.3,.84],[0,.838],[1.3,.84],[1.8,.825],[2.13,.79]]);
const tetto=fra([[-1.5,.93],[-1.44,.95],[-.95,1.285],[-.78,1.365],[-.4,1.405],[-.1,1.402],[.1,1.365],[.25,1.285],[.93,.89],[1.0,.86]]);
const bombo=(x,y)=>{ let b=0; for(const a of [-A,A]){ const d=Math.hypot(x-a,y-Y); b+=.026*(1-liscio(.37,.5,d)); } return b; };
const fianco=(x,y)=>larga(x)*(1-.32*(y-.56)**2)+bombo(x,y)-(y<.3?(.3-y)*.15:0);
const sopra=(x,z)=>{ const c=cima(x),s=spalla(x),k=clamp(Math.abs(z)/(larga(x)-.07),0,1); return lerp(c,s+.035,k**2.4); };
const vetro=y=>.735-(y-.88)*.35;
// curva in pianta di muso e coda, gradino sopra i paraurti
function piega(x,y,z){ const q=Math.min(1,Math.abs(z)/.84)**2.7; if(x>1.3){ const u=((x-1.3)/.83)**2; x-=u*(.23*q+(y>.47?.028*liscio(.47,.495,y)+Math.max(0,y-.495)*.3:0)+Math.max(0,.3-y)*.25); } else if(x<-1.5){ const u=((-1.5-x)/.67)**2; x+=u*(.13*q+(y>.5?.03*liscio(.5,.525,y)+Math.max(0,y-.53)*.1:0)+Math.max(0,.32-y)*.35); } return [x,y,z]; }
// griglia di punti -> superficie liscia; f(i,j) dà il punto, w dice da che parte sta il fuori
function pelle(n,m,f,w,curva=true){ const p=[],ix=[]; for(let i=0;i<=n;i++) for(let j=0;j<=m;j++){ const q=f(i,j); p.push(...(curva?piega(...q):q)); } for(let i=0;i<n;i++) for(let j=0;j<m;j++){ const a=i*(m+1)+j,b=a+1,c=a+m+1,d=c+1; ix.push(a,c,b,b,c,d); } const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(p,3)); g.setIndex(ix); g.computeVertexNormals(); const N=g.attributes.normal; let v=0; for(let i=0;i<N.count;i++) v+=N.getX(i)*w[0]+N.getY(i)*w[1]+N.getZ(i)*w[2]; if(v<0){ for(let i=0;i<ix.length;i+=3){ const t=ix[i]; ix[i]=ix[i+1]; ix[i+1]=t; } g.setIndex(ix); g.computeVertexNormals(); } return g; }
function creaImpreza(tinta,env){
  const O=officina(env,1.26,.75),{G,S,sporco,agg,cubo,estr,colora}=O,V=Fisica.AUTO.impreza,m=materiali(O,TINTE[tinta]||TINTE.blu,'#c79a35'),B=banco(O,m.M,m.T,m.Go,m.Ce),{compatta,tubo,scritta,targa,passaruota}=B,mO=O.std('#8b979d',.12,.5); m.V.envMapIntensity=.6;
  // --- scocca: sezioni lungo x, fitte sui passaruota
  const X=[]; for(let i=0;i<=8;i++) X.push(lerp(CODA,-A-r-.001,i/8)); const arco=a=>{ for(let i=0;i<=18;i++) X.push(a-r*Math.cos(i/18*Math.PI)); }; arco(-A); for(let i=0;i<=12;i++) X.push(lerp(-A+r+.001,A-r-.001,i/12)); arco(A); for(let i=0;i<=10;i++) X.push(lerp(A+r+.001,MUSO,i/10));
  const basso=x=>{ for(const a of [-A,A]){ const d=Math.abs(x-a); if(d<=r+1e-6) return Y+Math.sqrt(Math.max(0,r*r-d*d)); } return x>A?.19:x<-A?.25:.2; };
  const anello=(x,giu=0)=>{ const y0=basso(x),s=spalla(x),c=cima(x),w=fianco(x,s-.03),R=[]; for(const y of [y0,lerp(y0,.46,.5),.462,.5,lerp(.5,s-.03,.35),lerp(.5,s-.03,.7),s-.03]){ const q=Math.max(y,y0); R.push([x,q,fianco(x,q)-giu]); } R.push([x,s+.005,w-.014-giu],[x,s+.027,w-.04-giu]); for(const k of [.85,.65,.45,.22,0]){ const z=(larga(x)-.07)*k; R.push([x,sopra(x,z)-giu*.6,Math.max(0,z-giu*k)]); } return R; };
  const T=X.map(x=>[x,0]); T.unshift([CODA-.022,.018],[CODA-.03,.045]); T.sort((a,b)=>a[0]-b[0]); T.push([MUSO+.022,.018],[MUSO+.03,.045]); const R=T.map(([x,g])=>anello(x,g).map(p=>p)),n=R.length-1,mm=R[0].length-1;
  for(const s of [1,-1]) agg(pelle(n,mm,(i,j)=>[R[i][j][0],R[i][j][1],R[i][j][2]*s],[0,0,s]),m.C);
  for(const [q,g] of [[R[0],[-1,0,0]],[R[n],[1,0,0]]]) agg(pelle(mm,16,(i,j)=>[q[i][0],q[i][1],q[i][2]*(1-j/8)],g),m.C);
  // --- pezze che seguono la pelle: davanti/dietro (z,y), fianco (x,y), sopra (x,z)
  const quad=(P,u,v)=>[0,1].map(k=>lerp(lerp(P[0][k],P[1][k],u),lerp(P[3][k],P[2][k],u),v));
  const faccia=(P,mat,su=.006,retro=false)=>agg(pelle(10,4,(i,j)=>{ const [z,y]=quad(P,i/10,j/4); return [retro?CODA-.03-su:MUSO+.03+su,y,z]; },[retro?-1:1,0,0]),mat);
  const lato=(s,P,mat,su=.005)=>agg(pelle(10,4,(i,j)=>{ const [x,y]=quad(P,i/10,j/4); return [x,y,s*(fianco(x,y)+su)]; },[0,0,s]),mat);
  const alto_=(P,mat,su=.006)=>agg(pelle(6,8,(i,j)=>{ const [x,z]=quad(P,i/6,j/8); return [x,sopra(x,z)+su,z]; },[0,1,0]),mat);
  const sp=(P,s)=>P.map(([a,b])=>[a*s,b]);
  // --- padiglione: pelle in tinta, vetri riportati sopra con la guarnizione nera
  const XT=Array.from({length:45},(_,i)=>lerp(-1.5,.98,i/44)),cupola=(x,su=0)=>{ const h=tetto(x),z0=vetro(Math.max(.8,h-.05)),L=[[x,.8,vetro(.8)],[x,Math.max(.8,h-.05),z0],[x,h-.022,z0-.014],[x,h-.006,z0-.045]]; for(const k of [.8,.55,.3,0]) L.push([x,h+(1-k*k)*.022,(z0-.045)*k]); return L; };
  const RT=XT.map(x=>cupola(x)); for(const s of [1,-1]) agg(pelle(44,7,(i,j)=>[RT[i][j][0],RT[i][j][1],RT[i][j][2]*s],[0,0,s],false),m.C);
  const cristallo=(x0,x1,marg,mat,su)=>agg(pelle(10,12,(i,j)=>{ const x=lerp(x0,x1,i/10),h=tetto(x),b=vetro(h)-marg,z=b*(j/6-1),k=Math.min(1,Math.abs(z)/(vetro(h-.05)-.045)); return [x+su*.5*Math.sign(x0),h+(1-k*k)*.022+su,z]; },[0,1,0],false),mat);
  cristallo(.9,.2,.075,m.N,.007); cristallo(.87,.225,.1,m.V,.013); cristallo(-1.4,-.87,.085,m.N,.007); cristallo(-1.375,-.9,.11,m.V,.013);
  const piana=(s,P,mat,su)=>{ const g=new THREE.ShapeGeometry(new THREE.Shape(P.map(p=>new THREE.Vector2(...p)))),p=g.attributes.position; for(let i=0;i<p.count;i++) p.setZ(i,s*(vetro(p.getY(i))+su)); if(s<0){ const q=g.index.array; for(let i=0;i<q.length;i+=3){ const t=q[i]; q[i]=q[i+1]; q[i+1]=t; } } g.computeVertexNormals(); agg(g,mat); };
  due(s=>{ piana(s,[[.8,.9],[.19,1.265],[.07,1.33],[-.1,1.345],[-.72,1.318],[-.86,1.26],[-1.24,1.0],[-1.28,.925]],m.N,.005); piana(s,[[.72,.925],[.17,1.25],[.06,1.305],[-.2,1.322],[-.2,.925]],m.V,.011); piana(s,[[-.265,.925],[-.265,1.322],[-.7,1.295],[-.82,1.25],[-.93,1.175],[-.93,.935]],m.V,.011); piana(s,[[-.965,.935],[-.965,1.15],[-1.2,.985],[-1.22,.94]],m.V,.011); });
  // --- muso: fari che girano sul fianco, mascherina a esagono, bocca larga e fendinebbia grandi
  due(s=>{ faccia(sp([[.335,.505],[.77,.52],[.77,.62],[.335,.632]],s),m.N,.004); faccia(sp([[.345,.513],[.76,.53],[.76,.611],[.345,.623]],s),mO,.01); faccia(sp([[.37,.525],[.51,.53],[.51,.605],[.37,.61]],s),m.F,.016); faccia(sp([[.56,.53],[.71,.537],[.71,.598],[.56,.603]],s),m.F,.016); lato(s,[[2.115,.525],[1.9,.55],[1.94,.635],[2.115,.625]],m.A,.008);
    const tondo=(q,mat,su,sp_=.03)=>{ const g=new THREE.CylinderGeometry(q,q,sp_,28); g.rotateZ(Math.PI/2); g.translate(MUSO+.03+su,.325,s*.585); const p=g.attributes.position; for(let i=0;i<p.count;i++) p.setXYZ(i,...piega(p.getX(i),p.getY(i),p.getZ(i))); g.computeVertexNormals(); agg(g,mat); }; tondo(.1,m.N,.02,.06); tondo(.084,m.F,.05); });
  faccia([[-.315,.508],[.315,.508],[.29,.63],[-.29,.63]],m.N,.004); faccia([[-.31,.562],[.31,.562],[.306,.58],[-.306,.58]],m.C,.012); targa(.13,.062,scritta('★ ★','#17356e','#e9edf2',128,62,42),MUSO+.022,.571,0,Math.PI/2);
  faccia([[-.43,.24],[.43,.24],[.38,.375],[-.38,.375]],m.N,.004); for(let i=0;i<3;i++) faccia([[-.41,.268+i*.033],[.41,.268+i*.033],[.41,.276+i*.033],[-.41,.276+i*.033]],m.G,.009); faccia([[-.74,.462],[.74,.462],[.74,.47],[-.74,.47]],m.N,.003);
  { const g=new THREE.BoxGeometry(.14,.03,1.5,1,1,16); g.translate(MUSO-.01,.18,0); const p=g.attributes.position; for(let i=0;i<p.count;i++) p.setXYZ(i,...piega(p.getX(i),.3,p.getZ(i)).map((v,k)=>k===1?p.getY(i):v)); g.computeVertexNormals(); agg(g,m.N); }
  // --- cofano: taglio dello sportello, presa d'aria, due sfoghi
  due(s=>{ alto_([[2.02,s*.55],[.98,s*.68],[.98,s*.69],[2.02,s*.56]],m.N,.003); for(let i=0;i<3;i++) alto_([[1.42-i*.07,s*.36],[1.46-i*.07,s*.36],[1.44-i*.07,s*.53],[1.4-i*.07,s*.53]],m.N,.006); });
  { const f=(x,z)=>{ const k=Math.min(1,Math.abs(z)/.3),u=clamp((1.3-x)/.42,0,1); return sopra(x,z)+.075*(1-k**6)*(1-u**1.7); }; agg(pelle(10,20,(i,j)=>{ const z=lerp(-.3,.3,j/20),x=1.3-i/10*.42-(i?0:.0)-.05*(z/.3)**2; return [x,f(x,z)+.002,z]; },[0,1,0]),m.C); agg(pelle(1,20,(i,j)=>{ const z=lerp(-.285,.285,j/20),x=1.302-.05*(z/.3)**2; return [x-(i?.0:.012),i?f(x-.01,z)-.012:sopra(x,z)+.004,z]; },[1,0,0]),m.N); agg(pelle(1,20,(i,j)=>{ const z=lerp(-.3,.3,j/20),x=1.3-.05*(z/.3)**2; return [x,i?f(x,z)+.002:f(x,z)-.014,z]; },[1,0,0]),m.C); }
  // --- coda: fanali larghi, targa nel baule, fascia del paraurti
  due(s=>{ faccia(sp([[.33,.63],[.735,.63],[.735,.795],[.36,.795]],s),m.N,.003,true); faccia(sp([[.345,.69],[.725,.69],[.725,.785],[.37,.785]],s),m.R,.01,true); faccia(sp([[.5,.64],[.725,.64],[.725,.685],[.5,.685]],s),m.A,.01,true); faccia(sp([[.345,.64],[.49,.64],[.49,.685],[.345,.685]],s),m.B,.01,true); lato(s,[[-2.16,.64],[-2.03,.66],[-2.03,.775],[-2.16,.785]],m.R,.006); faccia(sp([[.5,.33],[.68,.33],[.68,.37],[.5,.37]],s),m.R,.006,true); });
  faccia([[-.29,.625],[.29,.625],[.27,.755],[-.27,.755]],m.N,.003,true); faccia([[-.75,.5],[.75,.5],[.75,.509],[-.75,.509]],m.N,.003,true); faccia([[-.5,.24],[.5,.24],[.44,.31],[-.44,.31]],m.N,.005,true); alto_([[-1.5,-.665],[-1.49,-.665],[-1.49,.665],[-1.5,.665]],m.N,.003); due(s=>alto_([[-2.1,s*.64],[-1.49,s*.665],[-1.49,s*.673],[-2.1,s*.648]],m.N,.003));
  { const q=new THREE.CylinderGeometry(.052,.052,.2,20,1,true); q.rotateZ(Math.PI/2); const o=agg(q,m.M,-2.12,.235,.5); o.material=m.M.clone(); o.material.side=THREE.DoubleSide; }
  // --- alettone ad arco: la lama scende ai lati fino al baule
  { const P=[]; for(let i=0;i<=32;i++){ const z=lerp(-1,1,i/32),k=Math.abs(z),u=clamp((k-.72)/.28,0,1); P.push([Math.sign(z)*(k<.72?k/.72*.55:.55+.125*Math.sin(u*Math.PI/2)),1.185-.235*(1-Math.cos(u*Math.PI/2)),u]); } const prof=[[.11,0],[.07,.017],[-.03,.02],[-.11,.012],[-.118,.004],[-.03,-.008],[.07,-.01],[.11,0]]; agg(pelle(32,7,(i,j)=>{ const a=P[Math.max(0,i-1)],b=P[Math.min(32,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nz=-(b[1]-a[1])/l,ny=(b[0]-a[0])/l,[z,y,u]=P[i],[dx,t]=prof[j]; return [-1.93+.05*u+dx*(1+.15*u),y+ny*t*1.3-dx*.12*(1-u),z+nz*t*1.3]; },[0,0,0],false),m.C); cubo(.02,.014,.34,m.R,-2.05,1.2,0); }
  // --- fianchi: porte, maniglie, modanatura, minigonne, specchi
  for(const x of [-A,A]) passaruota(x,Y,r,.845,m.C,m.N,.012,.016);
  due(s=>{ const riga=(x0,x1,y0,y1)=>lato(s,[[x0-.004,y0],[x0+.004,y0],[x1+.004,y1],[x1-.004,y1]],m.N,.003); riga(.83,.8,.27,.855); riga(-.24,-.24,.27,.86); riga(-.86,-1.0,.5,.88); lato(s,[[-.9,.265],[.84,.265],[.84,.272],[-.9,.272]],m.N,.003); lato(s,[[-.88,.5],[.88,.5],[.88,.535],[-.88,.535]],m.C,.014); lato(s,[[-.88,.493],[.88,.493],[.88,.5],[-.88,.5]],m.N,.012); for(const x of [-.13,-.86]){ lato(s,[[x-.075,.735],[x+.075,.735],[x+.075,.785],[x-.075,.785]],m.N,.004); cubo(.13,.024,.022,m.C,x,.765,s*(fianco(x,.76)+.016)); }
    lato(s,[[1.58,.6],[1.5,.6],[1.5,.625],[1.58,.625]],m.A,.01); { const g=new THREE.SphereGeometry(.1,18,12); g.scale(.75,.62,1); agg(g,m.C,.66,.985,s*.87); const q=new THREE.CylinderGeometry(.055,.055,.01,18); q.scale(1.35,1,.95); q.rotateZ(Math.PI/2); cubo(.01,.085,.14,m.V,.59,.985,s*.87); cubo(.06,.03,.12,m.N,.66,.94,s*.77); }
    cubo(1.78,.07,.05,m.C,0,.215,s*.8); });
  targa(.3,.06,scritta('IMPREZA','','#e6e8ea',256,52,48),CODA-.008,.835,.42,-Math.PI/2); targa(.13,.06,scritta('AWD','','#d84a55',128,58,48),CODA-.008,.835,-.48,-Math.PI/2); targa(.44,.095,scritta('GT 1999','#f4f4ee','#16181a',290,62,46),MUSO+.045,.418,0,Math.PI/2); targa(.44,.1,scritta('GT 1999','#f4f4ee','#16181a',290,62,46),CODA-.022,.69,0,-Math.PI/2);
  for(const z of [-.32,.22]){ const w=cubo(.5,.01,.016,m.N,.62,1.095,z); w.rotation.z=-.53; w.rotation.y=.3; }
  // --- sotto: la scocca è cava, dentro serve il fondo scuro; boxer, cambio, albero, scarico
  cubo(4.0,.36,.96,m.T,0,.44,0); cubo(1.75,.05,1.56,m.T,0,.215,0); cubo(.5,.1,1.3,m.T,1.83,.25,0); cubo(.4,.1,1.3,m.T,-1.85,.31,0); tubo([[1.1,.2,.2],[-1.0,.2,.22],[-1.7,.24,.45],[-2.05,.235,.5]],.035,m.M);
  compatta(S);
  const g=gambe(O,m,B,V,A,{ruota:B.ruote(V.R,.1,.215,6,.058,0),mz:.56,yc:.3,zc:.18,alto:.72});
  return {G,S,ruote:g.ruote,posa:g.posa,sporco,tinta:colora(m.C),stop:v=>m.R.emissiveIntensity=v?2.4:.15,retro:v=>m.B.emissiveIntensity=v?1.6:0};
}
Object.assign(self,{creaImpreza});
}
