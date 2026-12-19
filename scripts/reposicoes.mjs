// Inject fixture inputs in memory only. All contact and restart positions come from baked paths.
import {readFileSync} from 'node:fs'
import {runRadarRegression} from './radar-regression.mjs'
import assert from 'node:assert/strict'
const read=f=>readFileSync(new URL('../src/'+f,import.meta.url),'utf8')
const worker=read('radar-worker.js'),side=Number(process.argv[2]||0)
let source=read('App.jsx')
const patch=(anchor,replacement)=>{
 assert.equal(source.split(anchor).length,2,anchor)
 source=source.replace(anchor,replacement)
}
const forms=' if(m>=46&&m%5===0)for(const i of [0,1]){'
patch(forms,` if(m>=2&&m<=34&&m%2===0)for(const i of [0,1]){`)
patch('  if(m-lastSwitch[i]<15)continue;','')
patch(source.split('\n').find(l=>l.startsWith('  const next=chase&&')),`  const next=Object.keys(TACTICS)[(m/2+3*i)%17];`)
patch('  formations=[...formations];formations[i]=next;',`  globalThis.scenario.shapes[i].add(next);formations=[...formations];formations[i]=next;`)
const corners=process.argv[3]==='corner'
if(corners){
 const begin="prev=side;"
 patch(begin,` if(opts.radar&&[45,firstEnd,firstEnd+1,end].includes(m)){
   side=${side};type='corner';offsidePlan=null
   const exit={x:side?-1:101,y:m%2?22:78}
   restartInfo={...refereeBoundary(exit,1-side),exit,alreadyOut:true,lastTouch:active[1-side].find(x=>x.pos==='GOL').id}
   globalThis.scenario.corners.push({m,firstEnd,end})
  }
 `+begin)
 patch(' function finish(penalties){',` function finish(penalties){
  if(stream)settle()
  for(const c of globalThis.scenario.corners){
   const group=frames.slice((c.m-1)*4,c.m*4).flatMap(x=>x.segments)
   c.kinds=group.map(x=>x.kind)
   // A short corner can be intercepted before the cross.
   const kick=group.find(x=>x.shortCorner||x.kind==='cross')
   c.origin=kick?.ballStart
   c.restart=group.find(x=>x.kind==='reset')?.ballEnd
   c.short=!!kick?.shortCorner
  }`)
}else{
const anchor="prev=side;" 
patch(anchor,` if([12,25,45,firstEnd,firstEnd+45,end].includes(m)&&!last?.penaltyAwarded&&!restartInfo){
   type='foul';side=${side};restartInfo=null;offsidePlan=null
  }
`+anchor)
patch("else if(physical&&duelOpponent){const p=state.ball;carry(b,side,actor.id,bound(p.x+d*18,p.y+clamp(y-p.y,-12,12))",`else if(physical&&duelOpponent){const p=state.ball;carry(b,side,actor.id,[12,25,45,e.firstEnd,e.firstEnd+45].includes(e.minute)?bound(side?1000-(e.minute===25?855:770):e.minute===25?855:770,275):bound(p.x+d*18,p.y+clamp(y-p.y,-12,12))`)
patch(' if(m===45)firstEnd+=stoppage(ev)',` if(opts.radar&&['foul','yellow','red'].includes(action.type))globalThis.scenario.fouls.push({m,side,target:action.target,pen:action.penaltyAwarded})
 if(m===45)firstEnd+=stoppage(ev)`)
patch(' function finish(penalties){',` function finish(penalties){
  if(stream)settle()
  for(const f of globalThis.scenario.fouls){
   const group=frames.slice(f.m*4,f.m*4+4).flatMap(x=>x.segments)
   const restart=group.find(x=>x.kind==='reset')
   const release=group.find(x=>['pass','cross','shot','carry','miss','intercept'].includes(x.kind))
   f.contact={x:f.target.x*10,y:f.target.y*5+25}
   f.reset=restart?.ballEnd;f.touch=release?.ballStart
   f.restartLabel=restart?.label;f.kinds=group.map(x=>x.kind)
   if(!f.pen&&restart&&release&&restart.label.startsWith('Tiro livre')){
    f.gap=radarDistance(f.contact,f.reset);f.releaseGap=radarDistance(f.contact,f.touch)
   }
  }`)
}
globalThis.scenario={corners:[],shapes:[new Set(),new Set()],fouls:[]}
const q=runRadarRegression(source,worker,{start:0,end:1,stress:true,seed:890400+side,renderSpeeds:[1]})
console.log(JSON.stringify({corners:scenario.corners,formations:scenario.shapes.map(s=>s.size),fouls:scenario.fouls,fail:q.failures,examples:q.examples.slice(0,2),peak:q.maxPlayerStep1x}))
assert.deepEqual(q.failures,{})
assert.ok(scenario.shapes.every(s=>s.size===17))

if(corners){
 const events=scenario.corners
 assert.ok(events.some(c=>c.m===45)&&events.some(c=>c.m===c.firstEnd+1)&&events.at(-1).m===events.at(-1).end)
 for(const c of events){
  assert.ok(c.origin&&c.restart,'Missing corner reset or kick at '+c.m)
  assert.ok(Math.hypot(c.origin.x-c.restart.x,c.origin.y-c.restart.y)<.01)
  assert.ok(Math.abs(c.origin.x-(side?32:968))<.01)
  assert.ok(Math.abs(c.origin.y-(c.m%2?25:525))<.01)
 }
}else{
 const kicks=scenario.fouls.filter(f=>f.gap!=null)
 assert.ok(kicks.length>=2&&kicks.some(f=>f.m<=45)&&kicks.some(f=>f.m>50))
 for(const f of kicks)assert.ok(f.gap<1&&f.releaseGap<1)
}
