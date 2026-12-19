// Compare two identical deliveries. Only the keeper's previous dive changes.
import {createRadarStream} from '../src/radar-worker.js'
import assert from 'node:assert/strict'
const players={k:{x:936,y:275},a:{x:780,y:275}}
const bodies=Object.fromEntries(['k','a'].map(id=>[id,{height:186,agility:70,react:83,mass:76,acc:65,balance:75,fatigue:.1}]))
function trial(first,y,ms,technique){
 const make=(target,duration)=>({kind:'shot',duration,ids:['k','a'],sides:{k:1,a:0},v0:{},v1:{},
  start:{players,ball:{x:796,y:275},owner:'a'},end:{players,ball:{x:936,y:target},owner:null},bodies,finishStyle:technique})
 const prior=make(287,420)
 if(first)Object.assign(prior,{diver:'k',keeperAction:{part:'mãos',style:'espalmada'}})
 const shot={...make(y,ms),diver:'k',testLine:true,reversed:y<275}
 const returnBall={...make(275,240),kind:'clear',end:{players,ball:{x:796,y:275},owner:null}}
 const frames=[prior,returnBall,shot].map(s=>({duration:s.duration,segments:[s]}))
 createRadarStream(frames).ensure(2)
 return {impact:shot.lineStop?.k,target:shot.end.ball,origin:shot.ballStart,stop:!!shot.lineStop,delay:shot.wristPlan.begin,path:shot.xyz}
}
let rows=[]
for(const technique of ['rasteira','forte','colocada'])for(const y of [258,269,281,292])for(const ms of [360,620,1050,1750]){
 const a=trial(false,y,ms,technique),b=trial(true,y,ms,technique)
 assert.deepEqual(a.target,b.target);assert.deepEqual(a.origin,b.origin);assert.deepEqual(a.origin,{x:796,y:275})
 // A parry changes subsequent samples. Only the incoming arc must match.
 const limit=3*(Math.min(a.impact??Infinity,b.impact??Infinity)+1)
 assert.equal(a.path.length,b.path.length)
 assert.deepEqual(a.path.slice(0,limit),b.path.slice(0,limit))
 assert.ok(a.delay<=b.delay)
 rows.push({technique,y,ms,rest:a.stop,repeat:b.stop,delay:Math.round(b.delay)})
}
console.log(JSON.stringify(rows))
