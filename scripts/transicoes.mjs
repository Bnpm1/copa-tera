// Observe actual changes of control on the compiled timeline, in simulation ms.
import {runRadarRegression} from './radar-regression.mjs'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const src=name=>readFileSync(new URL('../src/'+name,import.meta.url),'utf8')
const worker=src('radar-worker.js'),app=src('App.jsx')
const hook='const ownerAt=ms=>'
const render=runRadarRegression.toString()
assert.equal(render.split(hook).length,2)
const anchor='const dives=frames.flatMap'
assert.equal(render.split(anchor).length,2)
const run=Function('return '+render.replace(anchor,`
 const sideOf=new Map(r.stats.map(p=>[p.id,p.team]))
 const roleOf=new Map(r.stats.map(p=>[p.id,p.pos]))
 const t=q.transition??={loss:0,return5:0,wide:0,wideReturn:0,vol:0,volNext:0}
 let prev
 for(const [j,x] of changes.entries()){
  if(!x.id||!sideOf.has(x.id))continue
  const owner=sideOf.get(x.id)
  if(prev&&prev.team!==owner){
   const i=Math.floor((clock.findIndex(v=>v>x.at)-1)/4)
   const action=r.events[i]
   if(action&&!action.restartInfo&&x.at+5000<=possessionEnd(i)){
    let end=x.at+5000
    for(let n=i+1;clock[n*4]<=end;n++)if(r.events[n]?.restartInfo){end=clock[n*4]-1;break}
    const regained=changes.slice(j+1).some(y=>y.at<=end&&sideOf.get(y.id)===prev.team)
    t.loss++;t.return5+=Number(regained)
    if(['LD','LE'].includes(roleOf.get(prev.id))){t.wide++;t.wideReturn+=Number(regained)}
   }
  }
  prev={id:x.id,team:owner}
 }
 for(const [i,e] of r.events.entries()){
  if(e.type!=='pass'||roleOf.get(e.player)!=='VOL')continue
  t.vol++
  const next=r.events[i+1]
  if(next&&next.side===e.side&&!next.restartInfo&&(next.type==='pass'||next.xG))t.volNext++
 }
 `+anchor))()
const q=run(app,worker,{seed:Number(process.argv[2]||9234117),end:Number(process.argv[3]||6),stress:true,auditOnly:true})
assert.deepEqual(q.failures,{})
console.log(q.transition)
