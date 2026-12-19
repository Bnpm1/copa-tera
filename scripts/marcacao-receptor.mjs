// Distinguish marking a receiver from standing beside the stationary ball.
import {runRadarRegression} from './radar-regression.mjs'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const root=process.argv[2]||'.'
const read=name=>readFileSync(root+'/src/'+name,'utf8')
const source=runRadarRegression.toString()
const anchor='const t=(q.offBall??={})'
assert.equal(source.split(anchor).length,2)
const run=Function('return '+source.replace(anchor,`
  if(group==='setup'){
   const v=b.players[seg.positionReady.receiver]
   const distance=Math.min(...them.map(id=>radarDistance(v,b.players[id])))
   ;(q.receiverGaps??=[]).push({game:n,minute:event.minute,distance,ball:gap})
  }
  `+anchor))()
for(const progressive of [false,true]){
 const r=run(read('App.jsx'),read('radar-worker.js'),{end:6,stress:true,progressive,seed:progressive?9405824:9234117,renderSpeeds:[.5,1,2,4]})
 assert.deepEqual(r.failures,{})
 assert.equal(r.receiverGaps.length,r.offBall.setup.n)
 console.log(JSON.stringify({progressive,observations:r.receiverGaps}))
}
