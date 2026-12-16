// node scripts/balance.mjs 5000 0 5 10 15 20 25 27 28 35 44
// SEED controls repeatability. DRAMA=0 uses the calmer match mode.
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../src/App.jsx',import.meta.url),'utf8');
const line=p=>s.split('\n').find(l=>l.startsWith(p));
const cut=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)+1));
const source=cut("const GROUNDS=","const Stadium=")+["const SECTOR=","const AURAS=","const clamp=","const uid=","const pick=","const shuffle=","const weighted="].map(line).join("\n")+"\n"+cut("const DETAIL_GROUPS=","function athlete(")+line("function athlete(")+"\n"+cut("const TACTICS=","const classic=")+line("function fieldPositions(")+"\n"+cut("function simulate(","\nfunction ");
let seed=Number(process.env.SEED||1234);
const rng=Object.create(Math);
rng.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const {TACTICS,athlete,simulate,strength}=Function('Math',source+'\nreturn {TACTICS,athlete,simulate,strength}')(rng);
const formation='4-3-3';
function club(id,ovr){
 return {id,name:id,formation,players:TACTICS[formation].map(([pos],i)=>athlete(id+i,'Atleta '+i,pos,ovr))};
}
const n=Number(process.argv[2]||1000);
if(!Number.isSafeInteger(n)||n<1)throw Error('Número de partidas inválido');
const gaps=process.argv.length>3?process.argv.slice(3).map(Number):[27];
for(const gap of gaps){
 if(!Number.isInteger(gap)||gap<0||gap>44)throw Error('Use diferenças de 0 a 44 para a base 55');
 const a=club('a',55),b=club('b',55+gap);
 if(strength(a).ovr!==55||strength(b).ovr!==55+gap)throw Error('OVR dos titulares fora da referência');
 let w=0,d=0,l=0,gf=0,ga=0;
 for(let i=0;i<n;i++){
  const r=simulate(i%2?b:a,i%2?a:b,{draw:true,drama:process.env.DRAMA!=="0"});
  const x=r.score[i%2],y=r.score[1-i%2];
  if(r.stats.reduce((v,p)=>v+p.g,0)!==x+y||r.pen)throw Error('placar inválido');
  gf+=x;ga+=y;
  if(x>y)w++;else if(x===y)d++;else l++;
 }
 console.log({gap,w,d,l,gf:gf/n,ga:ga/n});
 // Statistical regression guard, never used by the engine.
 if(gap===27&&n>=5000){
  for(const [count,p] of [[w,.029],[d,.051],[l,.92]]){
   const tolerance=.006+4*Math.sqrt(p*(1-p)/n);
   if(Math.abs(count/n-p)>tolerance)throw Error('Distribuição de resultados fora da tolerância');
  }
 }
}
