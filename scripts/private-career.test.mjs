import { test } from 'node:test'
import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { privateCareer } from '../src/private-career.js'

function fixture() {
  const docs = new Map()
  const api = {
    doc: (...path) => path.join('/'),
    getDocFromServer: async key => ({ data: () => docs.get(key) }),
    Bytes: { fromUint8Array: b => ({ toUint8Array: () => b }) },
    serverTimestamp: Date.now,
    runTransaction: async (_, callback) => {
      const next = new Map(docs)
      await callback({ get: api.getDocFromServer, set: (k,v) => next.set(k,v), delete: k => next.delete(k) })
      docs.clear()
      next.forEach((v,k) => docs.set(k,v))
    },
  }
  return { docs, api, pc: uid => privateCareer(api,'db',uid) }
}
const career = { version:4, teams:[{ id:'LIM', players:[] }], history:[{ edition:8,championId:'LIM' }], updatedAt:1 }

test('empresa → casa, revisão desatualizada e relógio adiantado', async () => {
  const { pc } = fixture(), office=pc('admin-office'), home=pc('admin-home')
  assert.equal(await office.read(),null)
  await office.write(career)
  assert.deepEqual(await home.read(),career)
  await home.write({...career,edition:9})
  await assert.rejects(office.write({...career,updatedAt:99999}), /Outro PC/)
  assert.equal((await pc('admin-third-device').read()).edition,9)
})
test('duas inicializações simultâneas não substituem o primeiro save', async () => {
  const {pc}=fixture(), a=pc(), b=pc()
  await Promise.all([a.read(),b.read()])
  await a.write(career)
  await assert.rejects(b.write(career),/Outro PC/)
})
test('gravações em fila, blocos grandes e remoção de blocos antigos', async () => {
  const {pc,docs}=fixture(), a=pc()
  await a.read()
  const large={...career,payload:randomBytes(800000).toString('base64')}
  await a.write(large)
  assert.equal(docs.size,3)
  assert.deepEqual(await pc().read(),large)
  await Promise.all([a.write(career),a.write({...career,edition:10})])
  assert.equal(docs.size,2)
  assert.equal((await pc().read()).edition,10)
})
test('falha de leitura e dados inválidos bloqueiam gravação', async () => {
  const {pc,docs}=fixture(), a=pc()
  await a.read()
  await a.write(career)
  await assert.rejects(a.write({...career,legacyError:true}))
  docs.delete([...docs.keys()].find(k=>k.includes('/parts/')))
  const b=pc()
  await assert.rejects(b.read())
  await assert.rejects(b.write(career),/Abra a carreira/)
})
test('falha transitória permite nova tentativa', async () => {
  const {pc,api}=fixture(), a=pc(), run=api.runTransaction
  await a.read()
  api.runTransaction=async()=>{throw Error('offline')}
  await assert.rejects(a.write(career),/offline/)
  api.runTransaction=run
  await a.write(career)
  assert.deepEqual(await pc().read(),career)
})

test('carreira acima de 4,2 MB, falha parcial, conflito e retorno ao formato pequeno', async () => {
  const {pc,api,docs}=fixture(), a=pc(), b=pc()
  await a.read()
  await a.write(career)
  await b.read()
  const large={...career,payload:randomBytes(4600000).toString('base64')}
  const run=api.runTransaction
  let calls=0
  api.runTransaction=async(...args)=>{
    if (++calls===2) throw Error('interrupção')
    return run(...args)
  }
  await assert.rejects(a.write(large),/interrupção/)
  assert.deepEqual(await pc().read(),career)
  api.runTransaction=run
  await a.write(large)
  assert.deepEqual(await pc().read(),large)
  for(const value of docs.values()){
    if(value.bytes) assert.ok(value.bytes.toUint8Array().length<=700000)
    else assert.ok(value.parts>=1 && value.parts<=6)
  }
  await assert.rejects(b.write(large),/Outro PC/)
  assert.deepEqual(await pc().read(),large)
  await a.write(career)
  assert.equal(docs.size,2)
  assert.deepEqual(await pc().read(),career)
})
