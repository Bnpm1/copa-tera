import {fixture} from './fixtures.mjs'
import {play} from './continuous.mjs'
import {v2Window} from '../src/v2-match.js'
const shots=new Set(['goal','save','block','post','shot','var','penaltyMiss'])
for(let i=0;i<Number(process.argv[2]||100);i++){
 const {teams}=fixture(1008+Math.floor(i/2)*10+i%2),seed=(process.argv[3]||'copa-compare-v3-')+i
 let far=0,peak=0,active=0,lead=0,trailing=0,goals=0,saves=0,outside=0,total=0,a=0,b=0,pass=0
 const attempts=[0,0]
 const since=new Map()
 let last
 const {events}=play(...teams,seed,{onFrame:({players,flight,tick})=>{
  for(const p of players)if(p.aura&&!p.out){
   active++
   if(!since.has(p))since.set(p,tick)
   peak=Math.max(peak,tick-since.get(p)+1)
  }else since.delete(p)
  if(flight?.shot&&flight!==last&&flight.target&&!flight.deflector&&Math.hypot(flight.p.x-(flight.p.side?0:105),flight.p.y-34)>=22)far++
  last=flight
 }})
 for(const e of events){
  if(e.type==='pass')pass++
  if(!shots.has(e.type))continue
  if((e.side?b-a:a-b)>0)lead++
  if((e.side?b-a:a-b)<0)trailing++
  attempts[e.side]++
  total++
  if(e.shotKind==='outside')outside++
  if(e.type==='save')saves++
  if(e.type==='goal'){goals++;if(e.side)b++;else a++}
 }
 let duration
 if(i<4){
  const {playbackBudget}=v2Window(...teams,{seed,draw:true})(true)
  duration=playbackBudget.reduce((a,b)=>a+b,0)/1000
 }
 console.log(JSON.stringify({i,attempts,far,peak,active,total,outside,goals,saves,lead,trailing,pass,duration}))
}
