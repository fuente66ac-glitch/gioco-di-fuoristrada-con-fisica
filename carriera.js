// La carriera, senza grafica: listino, modifiche ai mezzi, usura e guasti, percorsi sulle strade vere, lavori e paghe.
'use strict';
{
// prezzo, tagliando, soccorso fino al garage, f: quanto costano i danni rispetto a un'auto media
const LISTINO={trattore:{prezzo:3500,tag:160,socc:200,f:1.1},niva:{prezzo:1900,tag:120,socc:130,f:.8},cinquecento:{prezzo:4500,tag:90,socc:80,f:.6},impreza:{prezzo:9500,tag:280,socc:200,f:1.6},unimog:{prezzo:16000,tag:420,socc:400,f:2.4},panda:{prezzo:1200,tag:100,socc:100,f:.6},vitara:{prezzo:2500,tag:140,socc:150,f:1},toyota:{prezzo:6000,tag:240,socc:220,f:1.5},patrol:{prezzo:4200,tag:200,socc:200,f:1.4},transit:{prezzo:7000,tag:260,socc:260,f:1.7},jimny:{prezzo:5500,tag:180,socc:150,f:1.1},panda2:{prezzo:600,tag:80,socc:80,f:.5},crawler:{prezzo:8000,tag:280,socc:250,f:1.5},cassonato:{prezzo:12000,tag:480,socc:450,f:3},draga:{prezzo:15000,tag:600,socc:500,f:3},camion:{prezzo:20000,tag:500,socc:450,f:3}};
// sono tutti mezzi usati: km già fatti quando li compri (ore di motore per l'escavatore)
const KM={trattore:5230,niva:132600,cinquecento:64300,impreza:158900,unimog:87400,panda:148200,jimny:38400,panda2:121700,vitara:171500,toyota:212300,patrol:236800,transit:61400,crawler:189600,cassonato:298400,draga:6240,camion:324700};
const CARRELLI={carrello:{prezzo:1500,nota:'Porta un’auto: ci si sale guidando dalle rampe.'},carrello2:{prezzo:2000,nota:'Come il giallo, e col suo verricello carica anche le auto guaste.'}};
// modifiche: nome, cosa fa, prezzo per ogni mezzo che la può montare
const MODIFICHE={
 gancio:{nome:'Gancio di traino',nota:'Serve per i carrelli.',p:{niva:500,impreza:700,unimog:1500,panda:400,panda2:400,vitara:500,jimny:600,patrol:500,transit:700,cassonato:1800,camion:1800}},
 gomme:{nome:'Gomme da fango',nota:'Più presa su fango e terra, meno su asfalto.',p:{trattore:900,niva:600,cinquecento:250,impreza:800,unimog:1900,panda:400,panda2:300,vitara:600,jimny:650,toyota:900,patrol:850,transit:900,cassonato:2000,camion:2000}},
 assetto:{nome:'Assetto rialzato',nota:'Passa più alto e le ruote scendono di più; in curva piega di più.',p:{niva:800,cinquecento:400,impreza:1400,unimog:2400,panda:600,panda2:500,vitara:900,jimny:1000,toyota:1300,patrol:1200,transit:1500,camion:2500}},
 blocchi:{nome:'Blocchi dei differenziali',nota:'Le ruote di un ponte girano unite: si passa anche con una ruota in aria.',p:{niva:1700,impreza:1900,panda:800,vitara:1800,jimny:1800,toyota:2200,patrol:1200,transit:1500},di:{niva:'Blocchi davanti e dietro',impreza:'Blocco dietro',panda:'Blocco dietro',transit:'Blocco dietro',patrol:'Blocco davanti',vitara:'Blocchi davanti e dietro',jimny:'Blocchi davanti e dietro',toyota:'Blocchi davanti e dietro'}},
 verricello:{nome:'Verricello potente',nota:'Tira il 60% in più.',p:{niva:650,unimog:1900,panda:500,vitara:700,jimny:750,toyota:1000,patrol:950,crawler:900,cassonato:2000,camion:2000}},
 scudo:{nome:'Protezioni sotto',nota:'Radiatore, ruote e sterzo più difficili da rompere, fondo che si ammacca meno; pesa un po’.',p:{niva:450,cinquecento:200,impreza:700,unimog:1300,panda:300,panda2:300,vitara:450,jimny:500,toyota:700,patrol:650,transit:700,crawler:700,cassonato:1500,camion:1500}},
 presa:{nome:'Presa d’aria alta',nota:'Guadi più profondi e filtro che dura il doppio.',p:{panda:300,vitara:450,niva:400,jimny:450,patrol:500}},
 motore:{nome:'Motore potenziato',nota:'Il 22% di coppia in più, ma l’olio dura meno.',p:{trattore:1500,niva:1300,cinquecento:700,impreza:2600,unimog:3600,panda:1000,panda2:900,vitara:1500,jimny:1700,toyota:2200,patrol:1900,transit:2100,crawler:2200,cassonato:4000,camion:4000}},
 kitcr:{kit:true,ha:['assetto','blocchi'],nome:'Allestimento crawler',nota:'Molle lunghe e morbide, barre antirollio staccate, gomme da 35 pollici, ridotte più corte e blocco anche davanti: le ruote scendono a cercare il terreno. Su strada è lento e si corica, col carrello molleggia. Prende il posto dell’assetto rialzato. Apre le prove della zona crawler.',p:{patrol:3200}},
 kittr:{kit:true,ha:['gancio'],nome:'Allestimento da traino',nota:'Gancio compreso, molle rinforzate, soffietti ad aria dietro che tengono il mezzo in piano sotto carico, rapporti al ponte più corti, motore che spinge di più in basso, freni e frizione maggiorati. Fuori strada le ruote si allungano meno.',p:{patrol:2600}},
 lama:{nome:'Lama davanti',nota:'Spinge via terra e neve e spiana i solchi; si alza, si abbassa e si gira. Pesa sul muso: 320 kg sul trattore, quasi una tonnellata su Unimog e MAN. Apre i lavori di sgombero delle strade.',p:{trattore:1400,unimog:4200,cassonato:4800,camion:4800}},
 benna:{nome:'Benna grande',nota:'Da 0,5 a 0,75 m³, un po’ più lenta.',p:{draga:3000}}};
// lame: x dal centro del passo, larghezza, altezza, kg in più, quanto si alza e quanto si gira. Trattore: 320 kg al posto di 160 di zavorre. Unimog e MAN: misure degli spazzaneve Schmidt (2,74 m e circa 850 kg, 3,2 m e 870 kg, 32 gradi), più la piastra d'attacco
const LAME={trattore:{x:2.25,w:2.3,kg:160},unimog:{x:3.2,w:2.74,h:1,kg:930,su:.5,gira:.56,cavo:1.25},camion:{x:4.05,w:3.2,h:1.04,kg:970,su:.5,gira:.56,cavo:1.3}}; LAME.cassonato=LAME.camion;
const copia=o=>JSON.parse(JSON.stringify(o)), STOCK=copia(Fisica.AUTO), ALZA={niva:.05,cinquecento:.04,impreza:.05,unimog:.07,panda:.04,panda2:.04,jimny:.05,vitara:.05,toyota:.06,patrol:.06,transit:.05,camion:.07}, BENNA=copia(Cantiere.B);
STOCK.vitara.blocchi=0; STOCK.toyota.blocchi=0; // di serie la Vitara ha l'autobloccante dietro, il Toyota niente
for(const k of ['niva','impreza','unimog','panda','panda2','vitara','jimny','patrol','transit','cassonato','camion']) STOCK[k].traino0=STOCK[k].traino, delete STOCK[k].traino;
STOCK.panda.traino0=[-1.86,.42]; STOCK.panda2.traino0=[-1.86,.38];
// dove sta il carico (dal centro del passo, da terra) e quanto ne porta ogni mezzo, kg; m: quanto rende in più
const CARICO={trattore:{x:-1.75,y:.85,kg:300,m:1.2},niva:{x:-1.15,y:.8,kg:170,m:1.1},cinquecento:{x:-.35,y:.55,kg:60,m:1},impreza:{x:-1.6,y:.65,kg:150,m:1.1},unimog:{x:-1.2,y:1.6,kg:2000,m:2.2},panda:{x:-.72,y:.72,kg:100,m:1},panda2:{x:-.72,y:.68,kg:100,m:1},jimny:{x:-.95,y:.85,kg:200,m:1.15},vitara:{x:-.85,y:.85,kg:170,m:1.1},crawler:{x:-1.2,y:1.15,kg:250,m:1.15},toyota:{x:-1.75,y:1.1,kg:650,m:1.5},patrol:{x:-1.3,y:1.05,kg:350,m:1.25},transit:{x:-1,y:1.05,kg:1000,m:1.9},camion:{x:-1.1,y:1.7,kg:2000,m:2.2}};
// I due allestimenti del Patrol: uno alla volta, sulla base di serie
const KIT={
 kitcr(o){ const dR=.053,L=.035; o.alza=dR+L; o.R+=dR; o.h+=dR+L; o.m+=130; o.Iw=4.8; o.mw=108; o.c=1.72; o.kt=215000; o.N0=6400; o.orma=.23; o.schiaccia=.21; o.largo=.75; o.cerchio=.15; o.taglia=36000; o.tallone=true; o.massi=true; o.bar=[1.6,.5]; o.presa=[1.05,1.02,1.1,1.22,.9];
  o.kS=[18500,18500]; o.rollio=[1.15,.95]; o.cB=[1900,1850]; o.cR=[3100,2950]; o.su=[.14,.15]; o.giu=[-.29,-.31]; o.rid=4; o.blocchi=3; o.sterzo=.61; o.CxA=1.6; o.tenuta=7.4; o.alberi=[135000,.025]; o.alb=9000; o.frizione[0]*=1.1; o.telaio=220000; o.aspira=[o.aspira[0],o.aspira[1]+o.alza];
  o.punti=o.punti.map(p=>p.length>3?[p[0],p[1]+dR,...p.slice(2)]:[p[0],p[1]+o.alza,p[2]]); if(o.traino) o.traino[1]+=o.alza*.45; },
 kittr(o,b){ o.m+=70; o.ant-=.008; o.traino=[...b.traino0]; o.kS=[40000,70000]; o.soffietti=4500; o.rollio=[1.4,.95]; o.cB=[3200,4200]; o.cR=[5600,7600]; o.su=[.1,.12]; o.giu=[-.135,-.15]; o.cop=o.cop.map(([g,c])=>[g,c*(g<800?1:g<=3000?1.16:g<=3600?1.08:1)]); o.fin=4.9; o.turbo=.25; o.frizione[0]*=1.35; o.disco=[11500,34]; o.frA*=1.12; o.frP*=1.3; o.fren=[[13500,20,6,420,720],[11500,18,5,400,700]]; o.guida=[27000,.05]; o.telaio=330000; o.presa=o.presa.map((v,i)=>v*[.99,1,1,.97,1.04][i]); o.tiro=46000; } };
// Rimette un mezzo com'è di serie e ci monta le modifiche e il carico
function applica(k,mod=[],kg=0){ const b=STOCK[k]; if(!b)return; const o=copia(b),ha=m=>mod.includes(m);
  if(k==='draga'){ const g=ha('benna'); Cantiere.B.cap=BENNA.cap*(g?1.5:1); Cantiere.B.giro=BENNA.giro*(g?.88:1); Cantiere.B.vel=BENNA.vel.map(v=>v.map(q=>q*(g?.88:1))); }
  if(ha('gancio')&&b.traino0) o.traino=[...b.traino0]; const kit=mod.find(m=>KIT[m]); if(kit){ KIT[kit](o,b); o.kit=kit; }
  if(ha('gomme')) o.presa=o.presa.map((v,i)=>v*[1.08,1.05,1.03,1.4,.9][i]);
  if(ha('blocchi')){ if(b.senzaBlocchi){ o.senzaBlocchi=false; o.blocchi=1; } else o.blocchi=3; }
  if(ha('motore')){ o.cop=o.cop.map(([g,c])=>[g,c*1.22]); o.frizione[0]*=1.12; }
  if(ha('verricello')) o.tiro=(o.tiro||b.m*15.6)*1.6;
  if(ha('scudo')){ o.scudo=true; o.m+=35*LISTINO[k].f; }
  if(ha('presa')){ o.presaAlta=true; o.aspira=[b.aspira[0]-.75,Math.max(...b.punti.map(p=>p[1]))+.06+(o.alza||0)]; }
  if(ha('assetto')&&kit!=='kitcr'){ const L=o.alza=ALZA[k]; o.h+=L; o.giu=o.giu.map(v=>v-L*.6); o.kS=o.kS.map(v=>v*1.06); o.punti=o.punti.map(p=>p.length>3?p:[p[0],p[1]+L,p[2]]); o.aspira[1]+=L; if(o.traino) o.traino[1]+=L; }
  if(ha('lama')&&LAME[k]){ const q=LAME[k],M=q.kg,m=o.m,x0=(o.ant-.5)*o.L,xm=q.x+.25,X=(m*x0+M*xm)/(m+M),H=(m*o.h+M*.5)/(m+M),coda=x0-o.ing[2]-o.ing[0],testa=q.x+.17; o.I[1]+=M*(xm-X)**2; o.I[2]+=M*(xm-X)**2; o.m=m+M; o.ant=X/o.L+.5; o.h=H; o.lama={...q}; const c=(testa+coda)/2; o.ing=[(testa-coda)/2,Math.max(o.ing[1],Math.min(q.w/2,1.36)+.02),X-c]; o.gancio=[o.gancio[0]+x0-X,(q.cavo||.7)-H]; o.punti=[...o.punti,[q.x+.1,.45,-q.w/2+.03],[q.x+.1,.45,q.w/2-.03]]; }
  if(!o.cingoli) o.vuoto={m:o.m,ant:o.ant,h:o.h,frP:o.frP,I:[...o.I]};
  Fisica.modifica(k,o); const c=CARICO[k]; if(kg&&c){ const [dx,dy]=Fisica.pesa(k,kg,c.x,c.y+(o.alza||0),1,.9),V=Fisica.AUTO[k]; V.gancio=[V.gancio[0]-dx,V.gancio[1]-dy]; } }
// auto dei clienti: di serie, senza gancio
const CLIENTI=['panda','vitara','toyota']; for(const k of CLIENTI){ const o=copia(Fisica.AUTO[k]); delete o.traino; Fisica.AUTO['c_'+k]=o; }

// ---------- usura ----------
const nuova=()=>({soldi:0,debito:0,miei:['panda','trattore'],trattore:true,carri:[],mod:{},usura:{},lavoro:null,offerte:null,fatti:0,guadagno:0,casa:false});
const usura=(C,k)=>C.usura[k]||(C.usura[k]={olio:0,filtro:0,freni:0,friz:0,rotto:false,km:0,ore:0});
// quanto ti danno: il 70% del prezzo, un po' meno coi km fatti da te, più il 40% delle modifiche, meno quello che c'è da riparare
// Transit, Panda 1000, 500 e Impreza non hanno più il verricello: chi l'aveva potenziato riprende i soldi
function senzaArgano(C){ let r=0; for(const [k,p] of Object.entries({transit:900,panda2:500,cinquecento:400,impreza:900})) for(const D of [C.mod,C.smontati]){ const i=D?.[k]?.indexOf('verricello')??-1; if(i>=0){ D[k].splice(i,1); r+=p; } } C.soldi+=r; return r; }
function valore(C,k,rovinato){ const u=usura(C,k),L=LISTINO[k],M=[...(C.mod[k]||[]),...(C.smontati?.[k]||[])],usato=Math.min(.3,k==='draga'||k==='trattore'?(u.ore||0)/100:u.km/1500),pezzi=M.reduce((s,m)=>s+(MODIFICHE[m].p[k]||0),0)*.4,lavori=(rovinato||0)+Math.min(1,Math.max(u.olio,u.filtro,u.freni,u.friz))*L.tag+(u.rotto?motoreNuovo(k):0); return Math.max(Math.round(L.prezzo*.1/10)*10,Math.round((L.prezzo*.7*(1-usato)+pezzi-lavori)/10)*10); }
// dt secondi di guida del mezzo k nello stato S; piste: polvere e fango sotto le ruote
function consuma(C,k,S,c,dt){ const u=usura(C,k),V=Math.hypot(S.vx,S.vz),VI=Fisica.AUTO[k],mod=C.mod[k]||[],km=V*dt/1000; u.km+=km; if(!S.spento&&!S.rotto) u.ore=(u.ore||0)+dt/3600; if(VI.cingoli){ const l=Math.min(1,Math.abs(S.br?.vg||0)*2+(S.scavando?1:0)+V); if(!S.rotto){ u.olio+=dt*(.25+l)/15600; u.filtro+=dt*(.1+l)/12800; } return u; }
  if(S.spento) return u; const giri=S.we*9.549/VI.limite,sforzo=c.gas*(.5+giri),carico=(VI.m+(S.traino?.m||0))/((VI.vuoto||VI).m||VI.m)-1; let sporco=0; for(const r of S.r) if(r.N>50) sporco+=(r.pol*.9+(r.fondo===3?1.6:0)+(r.acqua>.1?.8:0))/4;
  /* olio: sui duecento km guidando normale, sette o otto consegne lunghe tirando forte */ u.olio+=(km/300+dt*.35/22000)*(.7+sforzo*.7+carico*.5+sporco*.15)*(mod.includes('motore')?1.3:1); u.filtro+=km/136*(.35+sporco*1.5)*(mod.includes('presa')?.5:1);
  u.freni+=c.freno*V*dt/5200*(1+Math.max(0,Math.max(...S.Tf)-250)/150); if(S.tFr>140) u.friz=Math.min(1.6,u.friz+dt*(S.tFr-140)/52000); return u; }
// effetti sul mezzo: 1 è il limite del tagliando
function effetti(u,S){ const o=Math.max(0,u.olio-1); S.forza=(1-.4*Math.min(1,o/.5))*(1-.18*Math.min(1,Math.max(0,u.filtro-1)/.4)); S.pastiglie=1-.4*Math.min(1,Math.max(0,u.freni-1)/.4); S.disco=1-.4*Math.min(1,Math.max(0,u.friz-1)/.4); if(!u.rotto&&u.olio>=1.5){ u.rotto=true; return 'rotto'; } S.rotto=u.rotto; return ''; }
const motoreNuovo=k=>Math.round(LISTINO[k].prezzo*.25/10)*10;

// ---------- percorsi ----------
class Strade{
  constructor(T){ this.T=T; const N=this.N=new Map(),k=(p,i)=>p[i]+','+p[i+1]; for(const v of T.vie){ const p=v.p; for(let i=0;i<p.length;i+=3){ const q=k(p,i); if(!N.has(q)) N.set(q,{x:p[i]/10,z:p[i+1]/10,c:v.c,L:[]}); const n=N.get(q); if(v.pista) n.pista=true; n.c=Math.min(n.c,v.c); if(i){ const m=N.get(k(p,i-3)),d=Math.hypot(n.x-m.x,n.z-m.z),g=d>1.5?Math.abs(v.q[i/3]-v.q[i/3-1])/d:0; n.L.push([m,d,g]); m.L.push([n,d,g]); } } } const g=T.garage; this.casa=this.da(...g.punto(g.l-3,0)); }
  vicino(x,z){ let b=1e18,r=null; for(const n of this.casa?this.casa.keys():this.N.values()){ /* solo strade collegate al garage */ const d=(n.x-x)**2+(n.z-z)**2; if(d<b){ b=d; r=n; } } return r; }
  // dal punto x,z a tutti i nodi per la via più dolce: {c: costo, che cresce sugli strappi, d: metri, g: pendenza massima, p: nodo prima}
  da(x,z){ const s=this.vicino(x,z),D=new Map([[s,{c:0,d:0,g:0,p:null}]]),H=[[0,s]],su=e=>{ let i=H.push(e)-1; while(i){ const p=i-1>>1; if(H[p][0]<=e[0])break; H[i]=H[p]; i=p; } H[i]=e; },giu=()=>{ const r=H[0],e=H.pop(); if(H.length){ let i=0; for(;;){ let c=2*i+1; if(c>=H.length)break; if(c+1<H.length&&H[c+1][0]<H[c][0])c++; if(H[c][0]>=e[0])break; H[i]=H[c]; i=c; } H[i]=e; } return r; }; while(H.length){ const [c,n]=giu(),o=D.get(n); if(c>o.c)continue; for(const [m,l,g] of n.L){ const e=c+l*(1+Math.max(0,g-.2)*25+(g>.33?250:0)); if(e<(D.get(m)?.c??1e18)){ D.set(m,{c:e,d:o.d+l,g:Math.max(o.g,g),p:n}); su([e,m]); } } } return D; }
  metri(D,x,z){ return D.get(this.vicino(x,z))?.d??Infinity; }
  // la strada da fare da a verso b, elenco di punti; null se non c'è
  percorso(ax,az,bx,bz){ const D=this.da(bx,bz); let n=this.vicino(ax,az),o=D.get(n); if(!o)return null; const L=[]; while(n){ L.push([n.x,n.z]); n=D.get(n).p; } return L; }
  // distanza dall'asse della strada più vicina, entro una sessantina di metri
  scarto(x,z){ const T=this.T,W=T.w/2,ci=v=>Math.floor((v+W)/T.C); let b=99; for(let j=ci(z)-1;j<=ci(z)+1;j++) for(let i=ci(x)-1;i<=ci(x)+1;i++) for(const q of T.celle[j*T.G+i]||[]){ const s=T.seg[q]; if(s[6]>2)continue; const a=s[3]-s[0],c=s[4]-s[1],t=clamp(((x-s[0])*a+(z-s[1])*c)/(a*a+c*c||1),0,1); b=Math.min(b,Math.hypot(s[0]+a*t-x,s[1]+c*t-z)); } return b; }
}
// ---------- lavori ----------
const MERCI=[['Viveri per il rifugio',1],['Legna per la stufa',.4],['Bombole di gas',.8],['Bottiglie di vino',2],['Vetri per le finestre',2.4],['Attrezzi da lavoro',.5],['Medicinali',1.4],['Forme di formaggio',.9]];
const sorte=s=>()=>{ s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
const tondo=v=>Math.round(v/10)*10;
const PROVE={facile:300,medio:500,difficile:900,estremo:1500};
// luoghi: [nome,x,z]; nomi per i punti senza nome presi dal luogo più vicino
function offerte(C,T,R,LUOGHI){ const rnd=sorte(C.fatti*7919+(C.seme||1)),L=[],ha=k=>C.miei.includes(k),nodi=[...R.casa].map(([n,o])=>[n,o.d,o.g]).filter(([n,d,g])=>n.c<3&&!n.pista&&g<.29&&d>900&&d<7000&&Math.max(Math.abs(n.x),Math.abs(n.z))<T.w/2-150),pesca=(a,b,gm=1)=>{ for(let i=0;i<400;i++){ const [n,d,g]=nodi[rnd()*nodi.length|0]; if(d>=a&&d<=b&&g<gm) return [n,d,g]; } return nodi[0]; };
  const nome=(x,z)=>{ let b=1e9,r; for(const l of LUOGHI){ const d=Math.hypot(l[1]-x,l[2]-z); if(d<b){ b=d; r=l[0]; } } return b<80?r:b<1500?`vicino a ${r}`:`verso ${r}`; }, metti=o=>{ o.id=C.fatti+'-'+L.length; o.paga=tondo(o.paga); L.push(o); };
  const posti=LUOGHI.filter(l=>!/Garage|Campo prova|Pista|Zona|Limonetto$/.test(l[0])).map(l=>[l,R.metri(R.casa,l[1],l[2]),R.casa.get(R.vicino(l[1],l[2]))?.g]).filter(([l,d,g])=>d<13500&&g<.33&&Math.hypot(R.vicino(l[1],l[2]).x-l[1],R.vicino(l[1],l[2]).z-l[2])<20);
  // consegne: una vicina, una media, una a un luogo con nome
  const cons=(x,z,d,n,g)=>{ const [m,fr]=MERCI[rnd()*MERCI.length|0]; metti({tipo:'consegna',titolo:m,dove:n,a:{x,z},km:d/1000,fr,g,paga:Math.min(1400,90+110*d/1000+fr*25+(g>.3?80:0))}); };
  for(const [a,b] of [[900,2300],[2300,4600]]){ const [q,d,g]=pesca(a,b),n=nome(q.x,q.z); cons(q.x,q.z,d,/^v/.test(n)?'Casa '+n:n,g); } if(posti.length){ const [l,d,g]=posti[rnd()*posti.length|0],p=R.vicino(l[1],l[2]); cons(p.x,p.z,d,l[0],g); } { const [q,d,g]=pesca(4200,7000),n=nome(q.x,q.z); if(C.miei.filter(k=>k!=='trattore').length<2) cons(q.x,q.z,d,/^v/.test(n)?'Casa '+n:n,g); }
  // recupero: auto finita fuori strada, sotto o sopra, a portata di cavo
  if(C.miei.some(k=>!(Fisica.AUTO[k].senzaArgano||k==='panda'||k==='draga'))) for(let g=0,n=0;g<900&&n<2;g++){ const [q,d]=pesca(900,6000),p=fuori(T,R,q,rnd); if(!p)continue; n++; const k=CLIENTI[rnd()*(ha('toyota')||ha('patrol')||ha('camion')||ha('cassonato')?3:2)|0]; metti({tipo:'recupero',titolo:'Auto fuori strada',dove:nome(q.x,q.z),cli:'c_'+k,da:p,km:d/1000,paga:320+80*d/1000+p.pen*900+(k==='toyota'?250:0)}); }
  // trasporto: serve un mezzo col gancio e un carrello. Più pesa l'auto, più dolce deve essere la strada: tirano solo le ruote del mezzo davanti
  if(C.carri.length&&C.miei.some(k=>Fisica.AUTO[k].traino)) for(let n=0;n<2;n++){ const guasta=C.carri.includes('carrello2')&&rnd()<.6,k=CLIENTI[rnd()*(ha('toyota')||ha('patrol')||ha('camion')||ha('cassonato')?3:2)|0],gm=k==='toyota'?.2:.25,p=inStrada(T,R,()=>pesca(900,6500,gm),rnd); if(!p)continue; let b=null; if(rnd()<.6){ const D=R.da(p.x,p.z); for(let i=0;i<30&&!b;i++){ const [q]=pesca(900,6500,gm),o=D.get(q); if(o&&o.g<gm&&o.d>1500&&o.d<9000) b={x:q.x,z:q.z,d:o.d}; } } const g0=T.garage.punto(6,0),n1=b&&nome(b.x,b.z),km2=b?b.d:p.d; metti({tipo:'trasporto',titolo:guasta?'Auto guasta da portare via':'Auto da trasportare',dove:b?(/^v/.test(n1)?'officina '+n1:n1):'al garage',cli:'c_'+k,guasta,da:p,a:b?{x:b.x,z:b.z}:{x:g0[0],z:g0[1]},km:(p.d+km2)/1000,paga:Math.min(1600,(280+(p.d+km2)/1000*85)*(guasta?1.25:1))}); }
  if(ha('crawler')||ha('patrol')&&(C.mod.patrol||[]).includes('kitcr')){ const i=rnd()*PASSAGGI.length|0; for(const j of [i,(i+3+(rnd()*4|0))%PASSAGGI.length]){ const q=PASSAGGI[j]; metti({tipo:'prova',titolo:`Prova: ${q[0]}`,dove:`zona crawler, ${q[3]}`,pass:j,tmax:Math.round((q[2]*2/({facile:1.4,medio:.9,difficile:.55,estremo:.4}[q[3]])+15)/5)*5,km:0,paga:PROVE[q[3]]}); } }
  if(ha('cassonato')){ const c=cava(T,R,rnd,400,2500),s=c&&cava(T,R,rnd,900,5000); if(s){ const km=R.metri(R.da(c.x,c.z),s.x,s.z)/1000,mc=km<2&&rnd()<.6?12:6; if(km>.6&&km<5) metti({tipo:'terra',titolo:`Porta ${mc} m³ di terra`,dove:nome(s.x,s.z),mc,da:c,a:s,km,paga:Math.min(2500,mc*105+mc*km*28+(ha('draga')?mc*25:0))}); } }
  if(ha('draga')){ const s=cava(T,R,rnd,500,5000); if(s){ const mc=5+(rnd()*6|0); metti({tipo:'scavo',titolo:`Scavo di ${mc} m³`,dove:nome(s.x,s.z),mc,a:s,km:0,paga:mc*170}); } }
  // sgombero: terra franata sulla strada, da spingere di lato con la lama
  if(Object.keys(LAME).some(k=>ha(k)&&(C.mod[k]||[]).includes('lama'))) for(let n=0;n<2;n++){ const p=inStrada(T,R,()=>pesca(600,4500,.2),rnd); if(!p)continue; const mc=3+(rnd()*4|0); metti({tipo:'sgombero',titolo:`Strada da liberare, ${mc} m³`,dove:nome(p.x,p.z),mc,a:{x:p.x,z:p.z,ang:p.ang},km:p.d/1000,paga:190+mc*45+75*p.d/1000}); }
  return L; }
const sgombro=(T,x,z,r)=>{ const y=T.suolo(x,z); return T.acqua<y-.1&&T.fango<.3&&!T.inMuro(x,z,r)&&!T.ostacoli(x,z,r).length; };
// un punto fuori strada a portata di cavo, col terreno libero fino alla strada
function fuori(T,R,q,rnd){ if(!q.L.length)return null; const m=q.L[0][0],l=Math.hypot(m.x-q.x,m.z-q.z)||1,s=rnd()<.5?1:-1,nx=-(m.z-q.z)/l*s,nz=(m.x-q.x)/l*s,D=10+rnd()*6,x=q.x+nx*D,z=q.z+nz*D,pen=T.griglia2(T.P,x,z); if(pen<.1||pen>.42||R.scarto(x,z)<D-1.5) return null; const h0=T.suolo(q.x,q.z)+.6,h1=T.suolo(x,z)+.5; if(Math.abs(h1-h0)>7) return null; for(let i=0;i<=8;i++){ const e=i/8,X=q.x+nx*D*e,Z=q.z+nz*D*e; if(e>.25&&!sgombro(T,X,Z,2.2)) return null; const y=T.suolo(X,Z); if(T.inMuro(X,Z,2)||y>h0+(h1-h0)*e+.35) return null; } return {x,z,ang:Math.atan2(-nz,-nx)+(rnd()<.5?Math.PI:0)+(rnd()-.5)*.5,pen}; }
// un'auto ferma sulla strada, dove c'è posto diritto per mettersi in fila col carrello
function inStrada(T,R,pesca,rnd){ for(let g=0;g<600;g++){ const [q,d]=pesca(); if(q.L.length!==2||q.c<1&&rnd()<.7)continue; const [a,b]=q.L.map(e=>e[0]),d1=Math.atan2(q.z-a.z,q.x-a.x),d2=Math.atan2(b.z-q.z,b.x-q.x); if(Math.abs(Math.atan2(Math.sin(d1-d2),Math.cos(d1-d2)))>.12)continue; let ok=true; const h=T.suolo(q.x,q.z); for(let u=-16;u<=16&&ok;u+=2){ const x=q.x+Math.cos(d2)*u,z=q.z+Math.sin(d2)*u; if(R.scarto(x,z)>1.2||T.inMuro(x,z,1.9)||Math.abs(T.suolo(x,z)-h)>.12*Math.abs(u)+.15||T.ostacoli(x,z,1.7).length) ok=false; } if(ok) return {x:q.x,z:q.z,ang:d2,d}; } return null; }
// uno spiazzo quasi piano di terra, vicino a una strada, dove si può scavare o scaricare
function cava(T,R,rnd,a,b){ const N=[...R.casa].map(([n,o])=>[n,o.d,o.g]).filter(([n,d,g])=>n.c<3&&g<.28&&d>=a&&d<=b),pe=[]; for(let g=0;g<1500&&N.length;g++){ const [q,d]=N[rnd()*N.length|0],an=rnd()*6.283,D=11+rnd()*9,x=q.x+Math.cos(an)*D,z=q.z+Math.sin(an)*D; if(T.griglia2(T.P,x,z)>.13||R.scarto(x,z)<8.5||!sgombro(T,x,z,6)) continue; T.pesi(x,z,pe); if((pe[2]||0)+(pe[4]||0)+(pe[3]||0)>.25)continue; const h=T.suolo(x,z); let ok=Math.hypot(x-T.garage.x,z-T.garage.z)>60&&Math.hypot(x-T.pista.x,z-T.pista.z)>100; for(let i=1;i<=6&&ok;i++){ const e=i/6,X=x+(q.x-x)*e,Z=z+(q.z-z)*e; if(Math.abs(T.suolo(X,Z)-h)>D*e*.17+.3||T.inMuro(X,Z,2)||T.ostacoli(X,Z,2.2).length) ok=false; } if(ok) return {x,z,ang:Math.atan2(q.z-z,q.x-x),d}; } return null; }
// conto finale: {lordo, danni, netto, trattenuta}
function conto(C,L){ const lordo=tondo(L.paga*(L.molt||1)*(L.qual??1)*(L.chi==='io'?1.3:1)),danni=L.chi==='io'?Math.round(L.danni||0):0,netto=lordo-danni-(L.spese||0),tr=Math.max(0,Math.min(C.debito,netto*.5|0)); return {lordo,danni,netto:netto-tr,tr}; }
const Carriera={senzaArgano,LISTINO,KM,valore,CARRELLI,MODIFICHE,CARICO,STOCK,applica,nuova,usura,consuma,effetti,motoreNuovo,Strade,offerte,conto,tondo};
if(typeof module!=='undefined') module.exports=Carriera; else self.Carriera=Carriera;
}
