// Recreate the old delivery before applying the new ball-contact code. The
// positions and the shot stay frozen; later match events are not extrapolated.
import {execFileSync} from 'node:child_process'
import {readFileSync,appendFileSync,existsSync} from 'node:fs'
import {runRadarRegression} from './radar-regression.mjs'
import assert from 'node:assert/strict'
const read=f=>readFileSync(f,'utf8')
const old=f=>execFileSync('git',['show','c6385937e56b52846fb0388ace676ff0b8d9212e:src/'+f],{encoding:'utf8',maxBuffer:8e6})
const app=old('App.jsx')
const worker=old('radar-worker.js').replace('function ballPath(seg){',`function ballPath(seg){
 if(seg.kind==='shot'&&seg.diver&&seg.testLine){
  const copy={...seg,keeperAction:seg.keeperAction&&{...seg.keeperAction}}
  globalThis.frozenShot(copy)
  seg.impulseCheck={stop:copy.lineStop?.part||null,margin:copy.wristRead?.handMargin,turned:copy.gloveImpact?.turned}
 }`)
globalThis.frozenShot=Function(read('src/radar-worker.js').replaceAll('export ','')+'\nreturn ballPath')()
const run=Function('return '+runRadarRegression.toString().replace('wrist:flight?.wristRead','recheck:flight?.impulseCheck,wrist:flight?.wristRead'))()
const cases=read('impulso/intersecoes.csv').trim().split('\n').slice(1).map(s=>s.split(','))
const seeds=JSON.parse(read('impulso/sementes.json'))
const out='retorno/revisao-40.jsonl'
const seen=new Set(existsSync(out)?read(out).trim().split('\n').filter(Boolean).map(line=>JSON.parse(line).key):[])
for(const key of new Set(cases.map(s=>s[1]+'-'+s[3]))){
 if(seen.has(key))continue
 const [group,n]=key.split('-').map(Number),{mode,stress}=seeds[group]
 const item=JSON.parse(read('impulso/lotes/'+group+'.jsonl').trim().split('\n')[n]).item
 const q=run(app,worker,{seed:item.startSeed,start:n,end:n+1,stress,progressive:mode==='live',auditOnly:true})
 assert.deepEqual(q.failures,{})
 const shots=cases.filter(s=>+s[1]===group&&+s[3]===n).map(s=>{
  const j=+s[4],a=item.shots[j],b=q.audit[0].shots[j]
  assert.equal(b.result,'goal');assert.equal(b.kind,a.kind)
  assert.deepEqual(b.wrist,a.wrist)
  assert.ok(b.recheck)
  return {j,kind:a.kind,old:a.wrist.handMargin,...b.recheck}
 })
 appendFileSync(out,JSON.stringify({key,seed:item.startSeed,shots})+'\n')
 console.log(key,shots.length)
}
