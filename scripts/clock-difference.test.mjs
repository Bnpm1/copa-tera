import test from 'node:test'
import assert from 'node:assert/strict'
import {seconds,measureClocks} from './clock-difference.mjs'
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
