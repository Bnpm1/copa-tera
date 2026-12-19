// Fixtures change only the local source string. Never include their outcomes in calibration.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {runRadarRegression} from './radar-regression.mjs'
const read=p=>readFileSync(new URL('../src/'+p,import.meta.url),'utf8')
const app=read('App.jsx'), worker=read('radar-worker.js')
const mode=process.argv[2]||'sequence'
function run(s,o){
 const q=runRadarRegression(s,worker,{stress:true,end:2,renderSpeeds:[.5,1,2,4],...o})
 const saves=q.audit.flatMap(a=>a.saves.flat()).filter(s=>s.chain>1)
 const summary={...o,saves,peak:q.maxPlayerStep1x,extra:q.audit.map(a=>a.extra),fail:q.failures,errors:q.examples.slice(0,2),reds:q.reds,added:q.addedCounts}
 console.log(JSON.stringify(summary))
 assert.deepEqual(q.failures,{})
 assert(q.maxPlayerStep1x<3&&summary.extra.every(t=>Math.abs(t)<.001))
 return q
}
if(mode==='sequence'){
 // Feed shots back towards the striker. Let the normal race, collisions,
 // interceptions, positioning and keeper recovery decide what is possible.
 const s=app.replace("if(type==='block')play.other=marker.id","if(!delivery&&!directFreeKick)type='save';if(type==='block')play.other=marker.id")
 .replace(/if\(!delivery&&!directFreeKick&&Math.random\(\)<clamp\(\.15.*\{/, "if(!delivery&&!directFreeKick){")
 .replace('loose=race(dest,pose.players)','loose=race({x:point.x+(side?-18:18),y:point.y},pose.players)')
 .replace('const corner=!!loose','const corner=false&&!!loose')
 const q=run(s,{seed:85313})
 assert(q.audit.some(a=>a.saves.flat().some(s=>s.chain===3)))
}else if(mode==='pressure'){
 for(const side of [0,1]){
 const s=app.replace('}prev=side;',`}
if(m>=6&&m<38&&!restartInfo&&!offsidePlan&&dismissed[${1-side}]<2&&last?.type!=='goal'){side=${side};type='red'}
prev=side;`)
 .replace('const support=rank(team(side))',`if(team(1-side).length===9&&team(side).length===11){
 if(press.length>(progress<.8?1:2))throw Error('press')
 const margin=(currentPlay.score?.[1-side]||0)-(currentPlay.score?.[side]||0)
 ;(q.pressure??=new Set()).add(Math.sign(margin))
 }
 const support=rank(team(side))`)
 const q=run(s,{seed:92035,progressive:true})
 assert(q.reds>=4);console.log('defence',1-side,[...q.pressure])
 }
}else if(mode==='long'){
 const s=app.replace('function stoppage(events){','function stoppage(events){return 9;')
 assert.notEqual(s,app)
 for(const progressive of [false,true])run(s,{seed:173955,progressive})
}else if(mode==='pairs'){
 const old=readFileSync(process.argv[3],"utf8")
 for(let i=0;i<6;i++){
 const options={seed:511819+7919*i,start:i,end:i+1,progressive:i%2===1}
 const mid=[old,app].map(s=>run(s,options).audit[0].midfield)
 console.log('pair',JSON.stringify(mid))
 }
}
