// Il browser non ottimizza le funzioni oltre 61440 byte di codice: passo() deve starci sotto, altrimenti la fisica rallenta fino al doppio.
const {execFileSync}=require('child_process'),path=require('path');
const o=execFileSync(process.execPath,['--print-bytecode','--print-bytecode-filter=passo','-e',`const F=require(${JSON.stringify(path.join(__dirname,'..','fisica.js'))});F.usa('vitara');const s=F.nuova(0,1,0,0);try{F.passo(s,{gas:0,freno:0,sterzo:0},{quota:()=>0},1/120)}catch(e){}`],{maxBuffer:1e9}).toString();
const n=Math.max(...[...o.matchAll(/Bytecode length: (\d+)/g)].map(m=>+m[1]));
console.log(n>1000&&n<60500?'ok':'TROPPO LUNGA','passo()',n,'byte su 61440'); process.exit(n>1000&&n<60500?0:1);
