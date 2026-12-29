import assert from 'node:assert/strict'
import {current,play as live} from './current.mjs'
import {skills,play} from './continuous.mjs'
import {fixture} from './fixtures.mjs'
import {calculateOverall} from '../tv/club/model.js'

const {teams,seed,focus}=fixture(0)
const snapshot=JSON.stringify(teams)
const base=play(...teams,seed)
assert.deepEqual(base,play(...teams,seed))
const edited=structuredClone(teams)
edited[0].players.find(p=>p.id===focus.id).ovr=77
assert.deepEqual(base,play(...edited,seed))
const original=live(...teams,seed)
assert.deepEqual(original.events,live(...teams,seed).events)
const changed=live(...edited,seed)
console.log('Only CA label, same events (current, experimental)',JSON.stringify(changed.events)===JSON.stringify(original.events),true)
let frames=0
const ids=teams.flatMap(t=>t.players.map(p=>p.id)).sort()
const switched=play(...teams,seed,{
 onHalf:()=>({A:{formation:'3-5-2',strategy:{risk:.6,press:.5,width:-.1}}}),
 onFrame:({players,ball,tick,owner,period,periodStart})=>{
  frames++
  if(period===2&&tick===periodStart){
   assert.deepEqual(players.map(p=>p.id).sort(),ids)
   assert.ok(players.every(p=>p.load>0))
   assert.equal(players.filter(p=>!p.side&&p.back).length,3)
  }
  assert.ok(Number.isFinite(ball.x+ball.y))
  for(const p of players)assert.ok(p.x>=0&&p.x<=105&&p.y>=0&&p.y<=68&&Number.isFinite(p.load))
  if(owner)assert.equal(ball.x,owner.x)
 }
})
assert.equal(frames,switched.end*60)
assert.ok(switched.decisions.every(count=>count>500))
assert.equal(JSON.stringify(teams),snapshot)
assert.throws(()=>play({...teams[0],players:teams[0].players.slice(1)},teams[1],seed))
// Exercise the actual training function, holding performance constant to isolate progression.
const output=[]
for(const [i,skill] of ['finish','pass','defend','keeper'].entries()){
 const {teams,focus,role}=fixture(2*i)
 let clubs=teams
 for(let k=0;k<12;k++){
  const stats=[{id:focus.id,rating:8,minutes:90,g:i===0?1:0,a:i===1?1:0,saves:i===3?3:0}]
  clubs=current.develop(clubs,{id:'test'+k,seed:'training-'+k,score:[1,0],teams:['A','B'],stats},[],'Copa #teste').clubs
 }
 const trained={...clubs[0].players.find(p=>p.id===focus.id),fitness:90,morale:70}
 assert.equal(trained.ovr,calculateOverall(trained.pos,trained.detail))
 const row={role,skill}
 for(const [test,p] of Object.entries({base:focus,number:{...focus,ovr:77},trained,strong:fixture(2*i+1).focus})){
  const a=current.ability(p,skill),b=skills(p)[skill]
  assert.ok(Math.abs(a-b)<1e-8)
  row[test]=[p.ovr,+a.toFixed(2)]
 }
 assert.equal(row.number[1],row.base[1])
 assert.ok(row.trained[1]>row.base[1])
 output.push(row)
}
console.log(JSON.stringify(output,null,1))
// Isolate the end-of-Cup award from per-match training, morale and fitness.
for(const [i,skill] of ['finish','pass','defend','keeper'].entries()){
 const {teams,focus,role}=fixture(2*i)
 const games=Array.from({length:6},()=>({result:{teams:['A','B'],stats:[
  {team:'A',id:focus.id,rating:8,g:i===0?1:0,a:i===1?1:0,saves:i===3?3:0}
 ]}}))
 const after=current.championshipBoost(teams,games,'Copa #teste').clubs[0].players.find(p=>p.id===focus.id)
 assert.ok(current.ability(after,skill)>current.ability(focus,skill))
 assert.ok(skills(after)[skill]>skills(focus)[skill])
 console.log(role,focus.ovr,after.ovr,skill,skills(focus)[skill],skills(after)[skill])
}
