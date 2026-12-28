import * as rules from "../src/match-rules.js";
import * as extraTime from "../src/extra-time.js";
import {createRadarStream} from "../src/radar-worker.js";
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
const live=process.argv.includes("--live");
const pitch=["const screenPos=","const LIVE_PHASE_MS=","const radarDistance=","const radarFoot=","const attackDepth="].map(line).join("\n")+"\n"+cut("const lerpRadar=","function LivePitch(");
const {simulate,radarPlanner,makePlaybackBudget,INITIAL_TEAMS}=Function('Math','defensiveScale','inPenaltyArea',...Object.keys(rules),...Object.keys(extraTime),cut("const RAW =", "const POS=")+line("const playerPrefix=")+line("function balancedRoster")+line("const INITIAL_TEAMS=")+"\n"+source+'\n'+pitch+'\nreturn {simulate,radarPlanner,makePlaybackBudget,INITIAL_TEAMS}')(rng,rules.defensiveAI,rules.isPenaltyArea,...Object.values(rules),...Object.values(extraTime));
const clubs=INITIAL_TEAMS(),counts={},inc=k=>counts[k]=(counts[k]||0)+1;
const n=+(process.argv[2]||2000);
for(let i=0;i<n;i++){
 const a=clubs[i%12],b=clubs[(i+1+Math.floor(i/12)%11)%12];
 const radar=live?radarPlanner(a,b,true,createRadarStream):null;
 const r=simulate(a,b,{radar,draw:false,drama:true});
 if(radar){
  const frames=radar.finish(r.penalties),budget=makePlaybackBudget(frames,r.events);
  assert.equal(budget.slice(0,360).reduce((x,y)=>x+y,0),180000);
  assert.equal(budget.reduce((x,y)=>x+y,0),2000*r.events.length);
  assert.equal(frames.length,4*r.events.length+3*r.penalties.length);
  for(const e of r.events){
   const shot=frames[(e.minute-1)*4+2].segments,after=frames[(e.minute-1)*4+3].segments.at(-1);
   if(e.contactRead){
    const seg=shot.find(x=>x.kind==='shot'||(e.type==='block'&&x.kind==='intercept'));
    assert.ok(seg&&Math.hypot(seg.ballStart.x-e.contactRead.x,seg.ballStart.y-e.contactRead.y)<.01,'Contato divergente');
    inc('contact');if(e.contactRead.before!==e.type)inc('recalculated');
   }
   if(e.formations?.some((f,j)=>f!==(j?b:a).formation))inc('formationMinutes');
   if(e.finishStyle&&e.type!=='passMiss')assert.ok(shot.some(seg=>seg.finishStyle===e.finishStyle));
   if(e.loose)assert.equal(after.end.owner,e.loose.id);
   if(e.type==='goal')assert.equal(shot.at(-1).start.owner,e.player);
  }
 }
 assert.equal(r.score[0]+r.score[1],r.stats.reduce((sum,p)=>sum+p.g,0));
 for(const e of r.events){
 if(e.rush)inc('rush');
 if(e.loose)inc(e.type==='save'?'rebounds':'secondBalls');
 if(e.finishStyle)inc(e.finishStyle);
 if(e.delivery?.routine)inc(e.delivery.routine);
 if(e.choice)inc('choice_'+e.choice);
 if(e.directFreeKick)assert.ok(!e.delivery&&!e.assist&&e.restartInfo.kind==="freeKick");
 const kind=e.directFreeKick?'direct':e.delivery?.kind|| (e.penaltyKick?'penalty':null);
 if(kind){inc(kind);if(e.type==='goal')inc(kind+'Goals')}
 if(e.type==='goal')inc('goals')
 }
 for(const p of r.penalties){
  assert.equal(p.success,p.outcome==="goal");
  assert.equal(Math.abs(p.aimY-275)>45,p.outcome==="wide");
  if(p.outcome==="save"){
   if(live)assert.ok(p.contact?.at>0&&p.contact.at<=1&&p.contact.part)
   else assert.equal(p.diveY,p.aimY)
  }
  inc(p.outcome+(p.aimY<275?"L":"R"));
 }
}
console.log(n,counts)
