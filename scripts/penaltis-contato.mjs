import * as extraTime from '../src/extra-time.js'
import * as rules from '../src/match-rules.js'
// Reuse the seeded official squads and planner from the existing kick test.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {createRadarStream} from '../src/radar-worker.js'
const fixture=readFileSync(new URL('kicks.mjs',import.meta.url),'utf8')
const app=readFileSync(new URL('../src/App.jsx',import.meta.url),'utf8')
const setup=fixture.slice(fixture.indexOf('const line='),fixture.indexOf('const n=+'))
 .replaceAll('simulate,radarPlanner,makePlaybackBudget,INITIAL_TEAMS','simulate,radarPlanner,makePlaybackBudget,INITIAL_TEAMS,penaltyFlight,lineup')
function trial(source){
 const {clubs,penaltyFlight,radarPlanner,lineup}=Function('s','rules','extraTime',setup+'\nreturn {clubs,penaltyFlight,radarPlanner,lineup}')(source,rules,extraTime)
 let seed=619493
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const results=[]
 for(let i=0;i<13;i++){
  const teams=[clubs[i],clubs[(i+1)%13]]
  const planner=radarPlanner(...teams,true,createRadarStream)
  const kicks=[]
  for(let j=0;j<16;j++){
   const side=j%2,p=lineup(teams[side])[1+(j>>1)]
   const kick={side,round:1+(j>>1),player:p.id,...penaltyFlight(.76,random,true)}
   planner.resolveKick(kick)
   kicks.push(kick)
  }
  const frames=planner.finish(kicks)
  assert.equal(frames.length,kicks.length*3)
  for(const [j,p] of kicks.entries()){
   const shot=frames[j*3+1].segments.at(-1)
   assert.equal(shot.kind,'shot')
   assert.equal(p.success,p.outcome==='goal')
   assert.equal(p.outcome==='save',!!shot.lineStop)
   assert.equal(p.outcome==='wide',Math.abs(p.aimY-275)>45)
   assert.equal(p.outcome==='save',shot.ballEnd.x<975)
   if(shot.lineStop)assert.ok(shot.lineStop.surfaceContact)
   results.push([i,j,p.side,p.aimY,p.diveY,p.outcome,p.contact?.part,shot.duration])
  }
 }
 return results
}
const test=process.argv[2]==='short'?app.replace(",'shot',1000,true);b.at(-1).diver",",'shot',390,true);b.at(-1).diver").replace('phase(b,1200)\n  if(resolve)','phase(b,540)\n  if(resolve)'):app
console.log(JSON.stringify(trial(test)))
