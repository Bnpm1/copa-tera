// Run against a disposable local Firestore emulator with firebase 11 and @firebase/rules-unit-testing 4.
import {initializeTestEnvironment,assertFails} from '@firebase/rules-unit-testing';
import * as db from 'firebase/firestore';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {cloudSave} from '../src/cloud-save.js';
const env=await initializeTestEnvironment({projectId:'demo-copa-tera',firestore:{host:'127.0.0.1',port:8787,rules:readFileSync(new URL('../firestore.rules',import.meta.url),'utf8')}});
try{
 const id=crypto.randomUUID(),fs=env.authenticatedContext(id).firestore(),store=cloudSave(db,fs,id);
 assert.equal(await store.read(),null);
 const data={version:4,updatedAt:1,player:'Á⚽🏆'.repeat(130000)};
 await store.write(data);assert.deepEqual(await store.read(),data);
 const path=db.doc(fs,'copaTeraUsers',id),m=(await db.getDoc(path)).data();
 assert.ok(m.parts>1);
 for(const ctx of [env.authenticatedContext('visitor'),env.unauthenticatedContext()]){
  const other=ctx.firestore();
  await assertFails(cloudSave(db,other,id).read());
  await assertFails(db.getDoc(db.doc(other,'copaTeraUsers',id,'chunks',m.generation+'-0')));
  await assertFails(db.setDoc(db.doc(other,'copaTeraUsers',id),{bad:true}));
 }
 const recent={version:4,updatedAt:3,score:[2,1]};
 await store.write(recent);
 await assert.rejects(store.write(data),/mais recente/);
 assert.deepEqual(await store.read(),recent);
 assert.equal((await db.getDocs(db.collection(path,'chunks'))).size,1);
 await db.deleteDoc(db.doc(path,'chunks',(await db.getDoc(path)).data().generation+'-0'));
 await assert.rejects(store.read(),/incompleta/);
 console.log('Firestore OK: Unicode, chunks, isolation, stale writes, cleanup, missing chunk');
}finally{await env.cleanup()}
