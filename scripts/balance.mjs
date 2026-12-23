// node scripts/balance.mjs 5000 0 5 10 15 20 25 27 28 35 44
// SEED controls repeatability. DRAMA=0 uses the calmer match mode.
import {readFileSync} from 'node:fs';
import * as rules from '../src/match-rules.js';
import * as extra from '../src/extra-time.js';
const s=readFileSync(new URL('../src/App.jsx',import.meta.url),'utf8');
const line=p=>s.split('\n').find(l=>l.startsWith(p));
const cut=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)+1));
const source=cut("const GROUNDS=","const Stadium=")+["const SECTOR=","const AURAS=","const clamp=","const uid=","const pick=","const shuffle=","const weighted="].map(line).join("\n")+"\n"+cut("const DETAIL_GROUPS=","function athlete(")+line("function athlete(")+"\n"+cut("const TACTICS=","const classic=")+line("function fieldPositions(")+"\n"+line("const lerpRadar=")+"\n"+cut("function simulate(","\nfunction ");
let seed=Number(process.env.SEED||1234);
const rng=Object.create(Math);
rng.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const {TACTICS,athlete,simulate,strength}=Function('Math','defensiveScale','inPenaltyArea','foulAreaBoost','penaltyFlight','advanceMatchEnd','shouldPlayExtraTime',source+'\nreturn {TACTICS,athlete,simulate,strength}')(rng,rules.defensiveAI,rules.isPenaltyArea,rules.foulAreaBoost,rules.penaltyFlight,extra.advanceMatchEnd,extra.shouldPlayExtraTime);
let formation='4-3-3';
function club(id,ovr){
 return {id,name:id,formation,players:TACTICS[formation].map(([pos],i)=>({...athlete('base'+i,'Atleta '+i,pos,ovr),id:id+i}))};
}
const n=Number(process.argv[2]||1000);
if(!Number.isSafeInteger(n)||n<1)throw Error('Número de partidas inválido');
const args=process.argv.slice(3).filter(a=>!a.startsWith("--"));
const gaps=args.length?args.map(Number):[0,1,2,3,4,5,8,10,15,20,27,35];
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
 if(n>=3000&&gap<=5&&Math.abs(l-w)/n>.18)throw Error('Favoritismo excessivo');
 if(n>=3000&&gap>=20&&(l/n<.60||l===n))throw Error('Extremos sem equilíbrio');
}
const repetitions=Number(process.argv.find(a=>a.startsWith('--formations='))?.split('=')[1]||process.env.FORMATIONS||0);
if(repetitions>0){
 const all=Object.keys(TACTICS);
 const scores=[];
 for(const f of all){
  formation=f;
  const a=club('a',65);
  let pts=0,goals=0,games=0;
  for(const opp of all){
   formation=opp;
   const b=club('b',65);
   for(let i=0;i<repetitions;i++)for(const h of [0,1]){
    const r=simulate(h?b:a,h?a:b,{draw:true,drama:true});
    const diff=r.score[h]-r.score[1-h];
    pts+=diff>0?1:diff===0?.5:0;goals+=diff;games++;
   }
  }
  scores.push({formation:f,games,share:pts/games,margin:goals/games});
 }
 console.table(scores);
 if(scores.some(x=>Math.abs(x.share-.5)>.13))throw Error('Revisar formação fora da faixa de equilíbrio');
}
