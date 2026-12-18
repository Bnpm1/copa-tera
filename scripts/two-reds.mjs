// Replace only the event draw in memory. Leave team selection and contact physics intact.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {runRadarRegression} from './radar-regression.mjs'
const app=readFileSync(new URL('../src/App.jsx',import.meta.url),'utf8')
const worker=readFileSync(new URL('../src/radar-worker.js',import.meta.url),'utf8')
const patched=app.replace('}prev=side;',`}
// Force two legal open-play challenges against the same side.
if(m>=6&&m<38&&!restartInfo&&!offsidePlan&&dismissed[1]<2&&last?.type!=='goal'){
 side=0;type='red'
}
prev=side;`)
assert.notEqual(app,patched)
for(const progressive of [false,true]){
 const r=runRadarRegression(patched,worker,{end:2,seed:92035,progressive,stress:true,renderSpeeds:[.5,1,2,4]})
 console.log(JSON.stringify({progressive,reds:r.reds,failures:r.failures,peak:r.maxPlayerStep1x,confirmed:r.confirmed,physical:r.physical,press:r.scenarios.press,examples:r.examples.slice(0,2)}))
 assert(r.reds>=4);assert.deepEqual(r.failures,{})
}
