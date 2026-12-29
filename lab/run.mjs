import {fixture} from './fixtures.mjs'
import assert from 'node:assert/strict'
const [engine='current',offset='0',stride='1',count='1000']=process.argv.slice(2)
const {play}=await import('./'+engine+'.mjs')
for(let n=+offset;n<+count;n+=+stride){
 const {teams,focus,side,role,boost,seed}=fixture(n)
 const involved=id=>focus?id===focus.id:teams[side].players.some(x=>x.id===id)
 const metrics={controlled:0,mid:0,defending:0,cluster:0,doublePress:0}
 let pairs
 const onFrame=({players,owner})=>{
  if(!owner)return
  metrics.controlled++
  if(!owner.back&&!owner.front&&!owner.gk)metrics.mid++
  pairs??=[0,1].map(side=>players.filter(p=>p.side===side&&p.pos==='ZAG'))
  const [a,b]=pairs[1-owner.side]
  if(!b||a.out||b.out)return
  metrics.defending++
  if((a.x-b.x)**2+(a.y-b.y)**2<25)metrics.cluster++
  if(['pressiona','cobre'].includes(a.action)&&['pressiona','cobre'].includes(b.action))metrics.doublePress++
 }
 const r=play(...teams,seed,engine==='current'?{}:{onFrame})
 const row={n,role,boost,side,ovr:focus?.ovr??teams[side].players.reduce((a,p)=>a+p.ovr,0)/11,
  gf:r.score[side],ga:r.score[1-side],passes:0,misses:0,shots:0,on:0,goals:0,saves:0,tackles:0,blocks:0,dribbles:0,lost:0}
 assert.ok(r.end>=90&&r.score.every(Number.isInteger))
 assert.equal(r.score[0]+r.score[1],r.events.filter(e=>e.type==='goal').length)
 for(const e of r.events){
  if(involved(e.passer)&&e.type==='pass')row.passes++
  if(involved(e.passer)&&e.type==='passMiss')row.misses++
  if(involved(e.player)){
   if(['goal','shot','save','post','block'].includes(e.type))row.shots++
   if(['goal','save'].includes(e.type))row.on++
   if(e.type==='goal'&&!e.ownGoal)row.goals++
   if(e.type==='dribble')row.dribbles++
   if(e.type==='tackle')row.lost++
  }
  if(involved(e.other)){
   if(e.type==='save')row.saves++
   if(e.type==='tackle')row.tackles++
   if(e.type==='block')row.blocks++
  }
 }
 if(engine!=='current')Object.assign(row,metrics)
 if(engine==='continuous'){
  for(const type of ['foul','yellow','red','penalty','corner','review','var','save','header','cross','clear','claim'])row[type]=r.events.filter(e=>e.type===type).length
  const out=new Set()
  for(const e of r.events){
   assert.ok(!out.has(e.player)&&!out.has(e.other)&&!out.has(e.passer))
   if(e.type==='red')out.add(e.player)
  }
 }
 console.log(JSON.stringify(row))
}
