// Fixtures only. Instrument an in-memory copy, without enabling test flags in games.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {runRadarRegression} from './radar-regression.mjs'
const read=f=>readFileSync(new URL('../src/'+f,import.meta.url),'utf8')
const app=read('App.jsx'),worker=read('radar-worker.js')
function inject(source,anchor,patch){
 assert.equal(source.split(anchor).length,2,anchor)
 return source.replace(anchor,patch)
}
const mode=process.argv[2]||'decoy',index=Number(process.argv[3]||0)
const run=src=>{
 const q=runRadarRegression(src,worker,{start:0,end:1,seed:Number(process.env.PRESS_SEED||723580)+(mode==="decoy"?index:Math.floor(index/2)),stress:true,auditOnly:true})
 assert.deepEqual(q.failures,{})
 return q.audit[0]
}
if(mode==='decoy'){
 const tag='guard,runner:runner.id,sameGuard:'
 const src=inject(app,tag,'k,peer:pair[1]?.id,room,minute:currentPlay.minute,'+tag)
 const record=inject(src,' action.profile=profiles[side]',` for(const l of action.lures||[]){
   l.received=!!l.peer&&action.type==='pass'&&action.player===l.peer
   const settled=opts.radar?.field?.players
   if(settled?.[l.peer])l.peerSpace=Math.min(...rivals.map(x=>distance(settled[l.peer],settled[x.id])))
  }
 action.profile=profiles[side]`)
 const on=run(record),off=run(inject(record,'if(k-lure.k<=2&&','if(false&&k-lure.k<=2&&'))
 const matched=[]
 for(const [i,a] of on.decoys.entries()){
  const b=off.decoys[i]
  if(!b||['k','guard','runner','peer','minute'].some(k=>a[k]!==b[k]))break
  if(a.sameGuard&&b.sameGuard&&a.peer&&a.peerSpace!=null&&b.peerSpace!=null)matched.push([a.room,b.room,a.received,b.received,a.peerSpace,b.peerSpace,a.following,b.following])
 }
 console.log(JSON.stringify(matched))
}else{
 const side=index%2,margin=Math.floor(index/2)-1
 const hook=' const field=m===firstEnd+1?null:opts.radar?.field'
 const src=inject(app,hook,` if(m===2&&opts.radar){
   const lost=active[${side}].splice(${process.env.RED_PAIR==="defesa"?"2,2":"-2"})
   for(const p of lost)opts.radar.dismiss(p.id)
   dismissed[${side}]=2
  }
  score[${side}]=${1+margin};score[${1-side}]=1
 `+hook)
 const mark='  const support=rank(team(side))'
 const trial=inject(src,mark,`  if(1-side===${side}&&team(1-side).length===9&&team(side).length===11&&!restart&&currentPlay.minute<=45){
   const lineX=role=>avg(team(1-side).filter(z=>SECTOR(z.slot||z.p.pos)===role).map(z=>state.players[z.id].x))
   const gap=Math.abs(lineX('ZAG')-lineX('MEI'))
   if(press.length>(progress<.8?1:2))throw Error('press')
   if(Number.isFinite(gap))globalThis.lineSamples.push(gap)
  }
`+mark)
 globalThis.lineSamples=[]
 try{
  run(trial)
  assert.ok(lineSamples.length)
  console.log(JSON.stringify({side,margin,n:lineSamples.length,gap:lineSamples.reduce((a,b)=>a+b)/lineSamples.length}))
 }finally{delete globalThis.lineSamples}
}
