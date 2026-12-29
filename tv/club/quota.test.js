import { test } from 'node:test'
import assert from 'node:assert/strict'
import { daily, reserveReading, settleReading } from './quota.js'
const start = Date.parse('2026-12-12T13:00Z')
const run=(c,key,now=start)=>reserveReading(c,'KMK','user',{action:'image'},now,key)
test('falha devolve só a vaga pessoal e o estorno é idempotente',()=>{
 const c=daily(null,start)
 for(let i=1;i<=3;i++){
  run(c,String(i),start+i*16000)
  assert.equal(settleReading(c,'KMK',String(i),false),true)
  assert.equal(settleReading(c,'KMK',String(i),false),false)
 }
 assert.equal(c.total,3)
 assert.equal(c.users.KMK,0)
 run(c,'ok',start+64000)
 assert.equal(settleReading(c,'KMK','ok',true),true)
 assert.equal(c.users.KMK,1)
 assert.equal(c.total,4)
})
test('reserva expirada não pode consumir ou devolver uma leitura posterior',()=>{
 const c=daily(null,start)
 run(c,'old')
 assert.throws(()=>run(c,'other',start+20000),e=>e.status===409)
 const next=daily(c,start+61000)
 run(next,'current',start+61000)
 assert.equal(settleReading(next,'KMK','old',false),false)
 assert.equal(next.users.KMK,1)
 assert.equal(next.total,2)
 assert.equal(daily(next,start+86400000).total,0)
})
