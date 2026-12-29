import assert from 'node:assert/strict'
import {broadcast} from './live.mjs'
import {fixture} from './fixtures.mjs'
import {decoder} from '../tv/public/wire.js'
import {ids} from '../tv/club/model.js'
import {change} from '../tv/club/state.js'
import {book,shootout} from './referee.mjs'
import {randomStream} from '../src/engine-random.js'
const player={}
assert.equal(book(player),'yellow')
assert.equal(book(player),'red')
assert.ok(player.out)
const clubs=ids.map((id,i)=>({...fixture(0).teams[0],id,name:id,
 players:fixture(0).teams[0].players.map(p=>({...p,id:id+p.id,name:id+' '+p.name}))}))
const options={matchId:'lab1',windowId:'lab-window',index:0,run:'lab',version:1}
let state={clubs,version:1,phase:'running',run:'lab',offers:[],report:{games:[{clubIds:ids.slice(0,2)}]}}
const admin={role:'admin'}
const send=(cmd,actor=admin)=>{
 state=change(state,cmd,actor).state
 return state.halftime
}
const plan={...options,action:'halfPlan',formation:'3-5-2',strategy:{press:.4,width:0,risk:.6}}
let last,info,frames=0
const decode=decoder()
function packet(raw){
 const d=decode(JSON.parse(raw))
 if(d.type==='info'){info=d;return}
 assert.equal(d.xy.length,44)
 assert.equal(d.seq,++frames)
 assert.equal(info.halftime,false)
 assert.equal(info.teams[0].formation,d.half===1?'4-3-3':'3-5-2')
 assert.ok(d.xy.every(Number.isFinite))
 last=d
}
let intervalFrame
const result=await broadcast(clubs.slice(0,2),'lab-test',{...options,send,packet,pace:async tick=>assert.equal(tick,frames-1),waitForOrganizer:async()=>{
 assert.ok(info.halftime)
 intervalFrame=last.seq;assert.ok(intervalFrame>=2700)
 assert.throws(()=>send(plan,{role:'president',club:ids[2]}))
 for(const club of ids.slice(0,2))send(plan,{role:'president',club})
 await new Promise(resolve=>setTimeout(resolve,20))
 assert.equal(last.seq,intervalFrame)
}})
assert.equal(frames,result.end*60)
assert.equal(intervalFrame,result.firstEnd*60)
assert.ok(info.finished)
assert.deepEqual(info.score,result.score)
assert.throws(()=>send(plan,{role:'president',club:ids[0]}))
assert.equal(clubs[0].formation,'4-3-3')
const t=clubs.slice(0,2).map(team=>team.players.map(p=>({id:p.id,s:{keeper:70,finish:70}})))
for(let n=0;n<100;n++){
 const {pen,penalties}=shootout(t,randomStream(n))
 assert.notEqual(...pen)
 assert.deepEqual(pen,penalties.at(-1).score)
}
console.log('Intervalo, permissões, frames e 100 desempates OK')

const {play}=await import('./continuous.mjs')
const {readFileSync}=await import('node:fs')
const rows=readFileSync(new URL('./results/continuous.jsonl',import.meta.url),'utf8').trim().split('\n').map(JSON.parse)
for(const type of ['review','penalty','red']){
 const row=rows.find(x=>x[type])
 const {teams,seed}=fixture(row.n)
 let waiting=0,aura=false
 const result=play(...teams,seed,{onFrame:({players,action})=>{
  if(players.some(p=>p.aura))aura=true
  if(action?.includes(type==='review'?'VAR':'Pênalti'))waiting++
 }})
 assert.ok(aura)
 if(type!=='red')assert.ok(waiting>=20)
 assert.deepEqual(result.score,row.side?[row.ga,row.gf]:[row.gf,row.ga])
 for(const e of result.events.filter(e=>e.type==='red')){
  assert.ok(!result.events.some(z=>z.tick>e.tick&&[z.player,z.passer,z.other].includes(e.player)))
 }
}
console.log('VAR, aura, pênalti e expulsão OK')
