// Isolate one input at a time in the actual source without adding game flags.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runRadarRegression} from './radar-regression.mjs'
const read=name=>readFileSync(new URL('../src/'+name,import.meta.url),'utf8')
const app=read('App.jsx'),worker=read('radar-worker.js')
const line=(s,key)=>{const found=s.split('\n').filter(x=>x.trim().startsWith(key));assert.equal(found.length,1,key);return found[0]}
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
const start=worker.indexOf(line(worker,'const impulse='))
const impulse=Function('clamp','closing','const push=.1,same=false;'+worker.slice(start,worker.indexOf('if(!pa)',start))+';return impulse')(clamp,.06)
const forces=[55,75,95].map(mass=>impulse({mass,balance:65},{mass:75,balance:65}))
assert.ok(forces[0]>forces[1]&&forces[1]>forces[2])
const memory=app.slice(app.indexOf(' const habits=new Map'),app.indexOf(' const byId=',app.indexOf(' const habits=new Map')))
const {habits,recall}=Function(memory+';return {habits,recall}')()
const key=JSON.stringify(['marker','runner'])
const score=repeats=>{
 habits.set(key,{minute:10,side:1,shield:0,chain:0,repeats})
 return recall(key,25).side
}
const single=score(0),repeat=score(4)
assert.ok(repeat>single&&recall(key,45).side<repeat)
assert.equal(recall(JSON.stringify(['other','runner']),25),null)
console.log({forces,single,repeat})
const hook=' const profiles=ts.map((t,i)=>{'
assert.equal(app.split(hook).length,2)
for(const risk of [-1,0,1]){
 const src=app.replace(hook,` home.strategy={risk:${risk},width:0,press:0}\n`+hook)
 const q=runRadarRegression(src,worker,{seed:228196,end:1,auditOnly:true,stress:true})
 assert.deepEqual(q.failures,{})
 const r=q.audit[0]
 console.log({risk,seed:r.startSeed,shots:r.shots.length,goals:r.shots.filter(x=>x.result==='goal').length})
}
