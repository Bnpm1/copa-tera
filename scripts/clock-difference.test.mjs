import test from 'node:test'
import assert from 'node:assert/strict'
import {seconds,measureClocks,byScene} from './clock-difference.mjs'
test('Conta acréscimos no mesmo tempo e mede troca de período separadamente',()=>{
 const a=[[0,'45+03:59',1],[100,'45:00',2],[500,'45:04',2]]
 const b=[[0,'45+04:00',1],[300,'45:00',2],[500,'45:03',2]]
 const {metrics}=measureClocks(a,b)
 assert.equal(metrics.max.delta,1)
 assert.equal(metrics.boundary,2)
 assert.equal(metrics.transitions[0].viewerDelayMs,200)
 assert.equal(seconds('105+01:22'),6382)
 assert.ok(Number.isNaN(seconds('PÊNALTIS')))
})

test('Mede o limite de dois segundos mesmo na troca de cena',()=>{
 const marks=[[100,1,'Gol'],[300,2,'Replay'],[420,3,'VAR']]
 const samples=[{at:420,delta:3},{at:300,delta:0},{at:299,delta:2},{at:50,delta:9}]
 assert.deepEqual(byScene(samples,marks),{
  Gol:{samples:1,withinTwo:1,p95:2,max:2},
  Replay:{samples:1,withinTwo:1,p95:0,max:0},
  VAR:{samples:1,withinTwo:0,p95:3,max:3}
 })
})
