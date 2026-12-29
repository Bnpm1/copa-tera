import {fixture} from './fixtures.mjs'
import assert from 'node:assert/strict'
const [engine='current',offset='0',stride='1',count='1000']=process.argv.slice(2)
const {play}=await import('./'+engine+'.mjs')
for(let n=+offset;n<+count;n+=+stride){
 const {teams,focus,side,role,boost,seed}=fixture(n)
 const involved=id=>focus?id===focus.id:teams[side].players.some(x=>x.id===id)
 const r=play(...teams,seed)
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
   if(e.type==='goal')row.goals++
   if(e.type==='dribble')row.dribbles++
   if(e.type==='tackle')row.lost++
  }
  if(involved(e.other)){
   if(e.type==='save')row.saves++
   if(e.type==='tackle')row.tackles++
   if(e.type==='block')row.blocks++
  }
 }
 console.log(JSON.stringify(row))
}
