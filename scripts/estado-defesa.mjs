// Save raw segment inputs and the integration state before a shot. The replay
// recomputes physics from that point without re-simulating the opening minutes.
import {readFileSync,writeFileSync} from 'node:fs'
import {serialize,deserialize} from 'node:v8'
import assert from 'node:assert/strict'
import {runRadarRegression} from './radar-regression.mjs'
const [path,idx,seed,mode]=process.argv.slice(2)
const source=file=>readFileSync(new URL('../src/'+file,import.meta.url),'utf8')
const worker=source('radar-worker.js')
const anchor='  // A new penalty is a separate broadcast scene'
assert.ok(worker.includes(anchor))
if(seed){
 const segments=[]
 globalThis.collectShot=(seg,state)=>{
  if(seg.kind==='shot'&&seg.keeperAction||segments.length){
   segments.push({raw:structuredClone(seg),seg,state:seg.kind==='shot'&&seg.keeperAction?structuredClone(state):null})
  }
 }
 const instrument=worker.replace(anchor,'  globalThis.collectShot(seg,{momentum,offsets,previous,prevBall,recovery,angles})\n'+anchor)
 const q=runRadarRegression(source('App.jsx'),instrument,{start:+idx,end:+idx+1,seed:+seed,stress:true,progressive:mode==='live',auditOnly:true})
 delete globalThis.collectShot
 const pair=q.audit[0].saves.find(l=>l.some(d=>d.chain===2))
 assert.ok(pair,'No double save in this fixture')
 const i=pair.findIndex(d=>d.chain===2)
 const positions=[pair[i-1],pair[i]].map(d=>segments.findIndex(x=>x.seg.keeperAction?.pose?.x===d.pose.x&&x.seg.keeperAction?.pose?.y===d.pose.y&&x.seg.diver===d.keeper&&x.seg.keeperAction.contact===d.contact&&x.seg.keeperAction.residual===d.residual))
 const [a,b]=positions
 assert.ok(a>=0&&b>a)
 writeFileSync(path,serialize({state:segments[a].state,inputs:segments.slice(a,b+1).map(x=>x.raw),expected:positions.map(j=>segments[j].seg.keeperAction)}))
}
const {state,inputs,expected}=deserialize(readFileSync(path))
const bake=Function('state',worker.replaceAll('export ','').replace(anchor,`
 if(frameIndex===0&&frame.segments[0]===seg){
  momentum=state.momentum;previous=state.previous;prevBall=state.prevBall
  Object.assign(offsets,state.offsets);Object.assign(angles,state.angles);Object.assign(recovery,state.recovery)
 }
`+anchor)+'\nreturn bakeRadarPaths')(state)
const frames=inputs.map(seg=>({segments:[seg],duration:seg.duration}))
for(const ignored of bake(frames)){}
const actual=[inputs[0],inputs.at(-1)].map(s=>s.keeperAction)
for(const [j,action] of actual.entries())for(const k of ['pose','contact','hand','height','reach','residual','recoveryMs'])assert.deepEqual(action[k],expected[j][k],k)
console.log('Two contacts reproduced',actual.map(a=>[a.hand,a.height,a.residual]))
