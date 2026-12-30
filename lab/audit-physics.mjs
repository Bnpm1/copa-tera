import assert from 'node:assert/strict'
import {fixture} from './fixtures.mjs'
import {play} from './continuous.mjs'
const count=Number(process.argv[2]||300)
const total={games:count,shots:0,goals:0,saves:0,parries:0,second:0,otherRecovery:0,attackRecovery:0,curved:0,low:0,claims:0,posts:0}
for(let i=0;i<count;i++){
 const {teams}=fixture(1008+Math.floor(i/2)*10+i%2)
 let last,parry
 const {events,score}=play(...teams,'recuo-'+i,{onFrame:({flight,ball})=>{
  assert.ok(Number.isFinite(ball.x+ball.y+ball.z)&&ball.z>=0)
  if(flight&&last!==flight&&flight.shot&&flight.bend)total.curved++
  last=flight
 }})
 assert.equal(events.filter(e=>e.type==='goal').length,score[0]+score[1])
 for(const e of events){
  if(['goal','save','block','post','shot','var','penaltyMiss'].includes(e.type))total.shots++
  if(e.type==='goal')total.goals++
  if(e.type==='save')total.saves++
  if(e.type==='claim')total.claims++
  if(e.type==='post')total.posts++
  if(e.style==='cruzamento rasteiro')total.low++
  if(e.saveStyle==='em dois tempos')total.second++
  if(e.saveStyle==='espalmada'){total.parries++;parry=e}
  else if(parry){
   if(e.type==='recovery'&&e.tick-parry.tick<=20&&e.player!==parry.other){
    total.otherRecovery++
    if(e.side===parry.side)total.attackRecovery++
   }
   parry=null
  }
 }
}
console.log(total)
