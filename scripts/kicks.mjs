// node scripts/kicks.mjs 5000 — seeded fresh rosters and rotating fixtures.
import assert from "node:assert/strict";
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../src/App.jsx',import.meta.url),'utf8');
const line=p=>s.split('\n').find(l=>l.startsWith(p));
const cut=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)+1));
const source=cut("const GROUNDS=","const Stadium=")+["const SECTOR=","const AURAS=","const clamp=","const uid=","const pick=","const shuffle=","const weighted="].map(line).join("\n")+"\n"+cut("const DETAIL_GROUPS=","function athlete(")+line("function athlete(")+"\n"+cut("const TACTICS=","const classic=")+line("function fieldPositions(")+"\n"+cut("function shootout(", "function simulate(")+cut("function simulate(","\nfunction ");
let seed=Number(process.env.SEED||1234);
const rng=Object.create(Math);
rng.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const {TACTICS,athlete,simulate,strength,shootout,INITIAL_TEAMS}=Function('Math',cut("const RAW =", "const POS=")+line("const playerPrefix=")+line("function balancedRoster")+line("const INITIAL_TEAMS=")+"\n"+source+'\nreturn {TACTICS,athlete,simulate,strength,shootout,INITIAL_TEAMS}')(rng);
const clubs=INITIAL_TEAMS(),counts={},inc=k=>counts[k]=(counts[k]||0)+1;
const n=+(process.argv[2]||2000);
for(let i=0;i<n;i++){
 const a=clubs[i%12],b=clubs[(i+1+Math.floor(i/12)%11)%12];
 const r=simulate(a,b,{draw:false,drama:true});
 for(const e of r.events){
 if(e.directFreeKick)assert.ok(!e.delivery&&!e.assist&&e.restartInfo.kind==="freeKick");
 const kind=e.directFreeKick?'direct':e.delivery?.kind|| (e.penaltyKick?'penalty':null);
 if(kind){inc(kind);if(e.type==='goal')inc(kind+'Goals')}
 if(e.type==='goal')inc('goals')
 }
 for(const p of r.penalties){
  assert.equal(p.success,p.outcome==="goal");
  assert.equal(Math.abs(p.aimY-275)>45,p.outcome==="wide");
  if(p.outcome==="save")assert.equal(p.diveY,p.aimY);
  inc(p.outcome+(p.aimY<275?"L":"R"));
 }
}
console.log(n,counts)
