import { after, before, test } from 'node:test'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing'
import { Bytes, doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore'

let env
before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-copa-tera',
    firestore: { rules: readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8') },
  })
  await env.withSecurityRulesDisabled(async context => {
    const firestore = context.firestore()
    await setDoc(doc(firestore, 'teraMembers/admin-a'), { role: 'admin', since: 1 })
    await setDoc(doc(firestore, 'teraMembers/admin-b'), { role: 'admin', since: 1 })
    await setDoc(doc(firestore, 'teraMembers/president'), { role: 'president', since: 1 })
  })
})
after(async () => env?.cleanup())

test('shared career is accessible to active admins only and validates stored fields', async () => {
  const adminA = env.authenticatedContext('admin-a', { auth_time: 2 }).firestore()
  const adminB = env.authenticatedContext('admin-b', { auth_time: 2 }).firestore()
  const president = env.authenticatedContext('president', { auth_time: 2 }).firestore()
  const anonymous = env.unauthenticatedContext().firestore()
  const root = doc(adminA, 'futTeraPrivate/shared-admin')
  await assertSucceeds(setDoc(root, { id: 'revision-1', parts: 1, savedAt: serverTimestamp() }))
  await assertSucceeds(getDoc(doc(adminB, 'futTeraPrivate/shared-admin')))
  await assertSucceeds(setDoc(doc(adminB, 'futTeraPrivate/shared-admin'), {
    id: 'revision-2', parts: 1, savedAt: serverTimestamp(),
  }))
  await assertSucceeds(setDoc(doc(adminB, 'futTeraPrivate/shared-admin/parts/revision-2-0'), {
    bytes: Bytes.fromUint8Array(new Uint8Array([1, 2, 3])),
  }))
  await assertFails(getDoc(doc(president, 'futTeraPrivate/shared-admin')))
  await assertFails(setDoc(doc(president, 'futTeraPrivate/shared-admin'), {
    id: 'revision-3', parts: 1, savedAt: serverTimestamp(),
  }))
  await assertFails(getDoc(doc(anonymous, 'futTeraPrivate/shared-admin')))
  await assertFails(setDoc(doc(adminA, 'futTeraPrivate/shared-admin'), {
    id: 'revision-3', parts: 1, savedAt: serverTimestamp(), extra: true,
  }))
  await assertFails(setDoc(doc(adminA, 'futTeraPrivate/shared-admin/parts/revision-3-0'), {
    bytes: Bytes.fromUint8Array(new Uint8Array(700001)),
  }))
})

test('salvamento grande entre administradores com as regras de produção',async()=>{
 const api=await import('firebase/firestore')
 const {privateCareer}=await import('../src/private-career.js')
 const {randomBytes}=await import('node:crypto')
 const store=uid=>privateCareer(api,env.authenticatedContext(uid,{auth_time:2}).firestore())
 await env.clearFirestore().then(async()=>{
   await env.withSecurityRulesDisabled(async context=>{
     const db=context.firestore()
     for(const id of ['admin-a','admin-b']) await setDoc(doc(db,'teraMembers',id),{role:'admin',since:1})
   })
 })
 const first=store('admin-a'), second=store('admin-b')
 assert.equal(await first.read(),null)
 const data={version:4,teams:[{id:'A',players:[]}],history:[],updatedAt:1,payload:randomBytes(4600000).toString('base64')}
 await first.write(data)
 const loaded=await second.read()
 assert.ok(loaded.payload===data.payload)
 await second.write({...data,payload:'menor'})
 assert.equal((await first.read()).payload,'menor')
})
