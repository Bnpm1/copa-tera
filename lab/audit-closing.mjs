// One row per seed. Compare identical fixtures using different closing policies.
import {play} from './continuous.mjs'
import {fixture} from './fixtures.mjs'
const shots=new Set(['goal','save','block','post','shot','var','penaltyMiss'])
for(let i=0;i<Number(process.argv[2]||300);i++){
 const {teams}=fixture(1008+Math.floor(i/2)*10+i%2)
 let previous,starts=0,losses=0,building=false
 const {events,score,firstEnd}=play(...teams,'recuo-'+i,{onFrame:({owner,ball,action,tick,periodStart})=>{
  if(action||tick===periodStart){previous=null;building=false}
  if(!owner)return
  const side=owner.side,x=side?105-ball.x:ball.x
  if(side!==previous){
   if(building&&x>=70)losses++
   building=x<=35
   if(building)starts++
   previous=side
  }
  if(x>35)building=false
 }})
 const start=(firstEnd+30)*60
 const at=[0,0],attempts=[0,0],late=[0,0]
 let far=0,converted=0,saves=0,passes=0,crosses=0,headers=0
 for(const e of events){
  if(e.type==='goal'&&e.tick<start)at[e.side]++
  if(e.type==='pass')passes++
  if(e.type==='cross')crosses++
  if(e.type==='header')headers++
  if(!shots.has(e.type))continue
  attempts[e.side]++
  if(e.tick>=start)late[e.side]++
  if(e.type==='save')saves++
  if(e.style==='de longe'){far++;if(e.type==='goal')converted++}
 }
 console.log(JSON.stringify({i,starts,losses,at,score,attempts,late,far,converted,saves,passes,crosses,headers}))
}
