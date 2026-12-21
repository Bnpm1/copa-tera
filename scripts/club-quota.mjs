import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { ids } from '../tv/club/model.js'
import { daily, balance, schedule } from '../tv/club/quota.js'
import { queuedReading } from '../club/reading-queue.js'

const start = Date.parse('2026-12-21T10:00Z')
const tickets = Object.fromEntries(ids.map(id=>[id,randomUUID()]))
const image = id => ({action:'image',ticket:tickets[id]})
const run = (doc,id,now,cmd=image(id)) => schedule(doc,id,id,cmd,now)
const blocked = fn => assert.throws(fn,e=>e.status===429)
const old = { day:'2026-12-21', total:3, users:{admin:3}, last:start }
const counter = daily(old,start)
assert.equal(balance(counter,ids[0],start).extras,2)
blocked(()=>run(counter,'admin',start+15000))
const batch = daily(null,start)
let now=start
for(const id of ['admin','admin','admin',ids[0],ids[0],ids[0]]) {
  assert.equal(run(batch,id,now),null)
  now+=15000
}
blocked(()=>run(batch,ids[0],now))
assert.equal(balance(batch,ids[1],now).extras,0)
for(const id of ids.slice(1)) {
  assert.equal(run(batch,id,now),null)
  now+=15000
  blocked(()=>run(batch,id,now))
}
assert.equal(batch.total,18)
assert.equal(Object.keys(batch.users).length,14)
const tomorrow=balance(batch,'admin',now).resetAt
batch.last=tomorrow-1000
const next=daily(batch,tomorrow)
assert.equal(next.total,0)
assert.equal(run(next,ids[1],tomorrow).waitMs,14000)
assert.equal(run(next,ids[2],tomorrow).position,2)
assert.throws(()=>run(next,ids[1],tomorrow,{action:'imageWait',ticket:randomUUID()}),/expirou/)
assert.throws(()=>run(next,ids[1],tomorrow,{action:'image',ticket:randomUUID()}),/Já existe/)
run(next,ids[1],tomorrow,{...image(ids[1]),action:'imageCancel'})
assert.equal(next.total,0)
assert.equal(run(next,ids[2],tomorrow+13999).waitMs,1)
assert.equal(run(next,ids[2],tomorrow+14000),null)
run(next,ids[3],tomorrow+14001)
const expired=daily(next,tomorrow+50000)
assert.throws(()=>run(expired,ids[3],tomorrow+50000,{...image(ids[3]),resume:true}),/expirou/)
assert.equal(expired.total,1)
const ctrl=new AbortController()
const calls=[]
await assert.rejects(queuedReading(async cmd=>{
  calls.push(cmd.action)
  return {queued:true,position:2}
},'mock',ctrl.signal,entry=>{if(entry)setTimeout(()=>ctrl.abort(),1)}),/abort/i)
assert.deepEqual(calls,['image','imageCancel'])
console.log('13 reservas + 5 extras, administrador, limite individual, migração, UTC, cancelamento e expiração OK')

if(process.argv.includes('--emulator')) {
  assert.equal(process.env.TERA_PROJECT,'demo-copa-tera')
  assert.equal(process.env.FIRESTORE_EMULATOR_HOST,'127.0.0.1:8787')
  const {db,demo}=await import('../tv/club/service.js')
  assert(demo)
  const ref=db.doc('teraUsage/test-'+randomUUID())
  try {
    const act=(id,time,cmd)=>db.runTransaction(async tx=>{
      const doc=daily((await tx.get(ref)).data(),time)
      const result=run(doc,id,time,cmd)
      tx.set(ref,doc)
      return result
    },{maxAttempts:15})
    const replies=await Promise.all(ids.map(id=>act(id,start)))
    assert.equal(replies.filter(r=>!r).length,1)
    const order=(await ref.get()).data().queue.map(e=>e.id)
    assert.equal(order.length,12)
    assert.deepEqual(order.map(id=>replies[ids.indexOf(id)].position),order.map((_,i)=>i+1))
    for(let i=0;i<order.length;i++){
      const time=start+15000*(i+1)
      for (const id of order.slice(i+1)) {
        const r=await act(id,time,{...image(id),action:'imageWait'})
        assert(r.position>1)
      }
      assert.equal(await act(order[i],time,{...image(order[i]),resume:true}),null)
    }
    const result=(await ref.get()).data()
    assert.equal(result.total,13)
    assert.deepEqual(result.queue,[])
    assert.equal(balance(result,'admin',start+200000).extras,5)
    assert(ids.every(id=>result.users[id]===1))
    console.log('Firestore emulado · 13 envios simultâneos, 1 imediato, 12 na ordem da fila, 5 extras intactas OK')
  } finally { await ref.delete() }
}

const almost=daily({ ...old, users:{admin:3, KMK:2, MBJ:1},total:6 },start)
const held=run(almost,'KMK',start)
assert.equal(held.pendingExtras,1)
assert.equal(held.extras,1)
blocked(()=>run(almost,'MBJ',start))
assert.equal(run(almost,'CFC',start).position,2)
assert.equal(run(almost,'CFC',start+15000).position,2)
assert.equal(run(almost,'KMK',start+15000),null)
assert.equal(run(almost,'CFC',start+30000),null)
assert.equal(balance(almost,'LIM',start+30000).extras,0)
console.log('Última extra protegida na fila, sem ultrapassagem e com primeira leitura do CFC OK')
