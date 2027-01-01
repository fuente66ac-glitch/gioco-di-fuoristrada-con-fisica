// Carriera: 150 bacheche di lavori con tutti i mezzi, paghe entro i limiti, posti raggiungibili; modifiche che cambiano davvero i mezzi; usura fino alla rottura del motore.
const D=__dirname+'/../';Object.assign(global,require(D+'terreno.js'),require(D+'solchi.js'));global.Fisica=require(D+'fisica.js');global.Verricello=require(D+'verricello.js');global.Cantiere=require(D+'cantiere.js');global.Carriera=require(D+'carriera.js');
const fs=require('fs'),T=new Terreno(JSON.parse(fs.readFileSync(D+'zona.json')));T.sol=new Solchi();T.piegati=new Set();let male=0;const ok=(n,v,x='')=>{console.log(v?'ok':'NO',n,x);if(!v)male++};
const LUOGHI=eval(fs.readFileSync(D+'gioco.js','utf8').match(/const LUOGHI=(\[\[.*?\]\]);/)[1]).filter(l=>!l[0].startsWith('Garage'));
const R=new Carriera.Strade(T),C=Carriera.nuova();C.seme=5;
{const o=Carriera.offerte(C,T,R,LUOGHI);ok('con la sola Panda',o.length>=3&&o.every(j=>j.tipo==='consegna'),o.map(j=>j.paga).join(' '))}
C.miei=Object.keys(Carriera.LISTINO);C.carri=['carrello','carrello2'];for(const k of C.miei)Carriera.applica(k,['gancio']);
const n={};let rotti=0,min=1e9,max=0;for(let f=0;f<150;f++){C.fatti=f;for(const j of Carriera.offerte(C,T,R,LUOGHI)){n[j.tipo]=(n[j.tipo]||0)+1;min=Math.min(min,j.paga);max=Math.max(max,j.paga);for(const q of [j.a,j.da])if(q&&!(isFinite(q.x+q.z)&&R.metri(R.casa,q.x,q.z)<16000))rotti++}}
ok('tutti i tipi di lavoro',Object.keys(n).length===6,JSON.stringify(n));ok('paghe',min>=200&&max<=2500,min+'-'+max);ok('posti raggiungibili',!rotti,rotti);
{const V=Fisica.AUTO.vitara,h=(Carriera.applica('vitara',[]),V.h),t=V.traino,b=V.blocchi;Carriera.applica('vitara',Object.keys(Carriera.MODIFICHE));ok('Vitara: di serie e modificata',!t&&b===0&&V.traino&&V.blocchi===3&&V.h>h+.04);const m=V.m;Carriera.applica('vitara',Object.keys(Carriera.MODIFICHE),170);ok('carico',V.m===m+170);Carriera.applica('vitara',[]);ok('torna di serie',V.h===h&&!V.traino)}
{const c={gas:.5,freno:0},S={vx:10,vz:0,we:250,r:[0,1,2,3].map(()=>({N:3000,pol:.4,fondo:1,acqua:0})),Tf:[60,60],tFr:60};Carriera.applica('panda',[]);let km=0,rk=0;const D_=Carriera.nuova();for(let i=0;i<120000&&!rk;i++){const u=Carriera.consuma(D_,'panda',S,c,1);if(!km&&u.olio>=1)km=u.km;if(Carriera.effetti(u,S)==='rotto')rk=u.km}ok('tagliando e rottura, km',km>120&&km<300&&rk>km*1.3,km.toFixed(1)+' '+rk.toFixed(1))}
{const L={paga:500,chi:'io',danni:100};const c=Carriera.conto({debito:200},L);ok('conto',c.lordo===650&&c.netto+c.tr===550&&c.tr===200,JSON.stringify(c))}
process.exit(male?1:0);
