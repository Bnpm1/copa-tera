// Run with the disposable local Firestore emulator only. No provider network.
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
Object.assign(process.env,{
 TERA_PROJECT:'demo-copa-tera',FIRESTORE_EMULATOR_HOST:'127.0.0.1:8787',
 FIREBASE_AUTH_EMULATOR_HOST:'127.0.0.1:9099',GEMINI_API_KEY:'fake',TERA_FREE_AI:'1'
})
delete process.env.TERA_ACCOUNT
const {db,demo}=await import('../tv/club/service.js')
const {readImage}=await import('../tv/club/image.js')
assert(demo)
const token={uid:randomUUID(),auth_time:2}
const counter=db.doc('teraUsage/images')
const club=db.doc('teraClub/current')
const member=db.doc('teraMembers/'+token.uid)
try{
 await member.create({role:'president',club:'KMK',since:1})
 await club.create({data:JSON.stringify({phase:'preparation',allowAI:true})})
 const scan=request=>readImage(token,{action:'image',image:'/9j/AA=='},request)
 for(const [index,mock] of [
  async()=>({ok:false,status:429}),
  async()=>{throw new DOMException('Timeout','TimeoutError')},
  async()=>Response.json({candidates:[{content:{parts:[{text:'{"players":[{}]}' }]}}]})
 ].entries()){
  await assert.rejects(scan(mock),e=>e.status===[429,504,422][index])
  const usage=(await counter.get()).data()
  assert.equal(usage.total,index+1)
  assert.equal(usage.users.KMK,0)
  await counter.update({last:0})
 }
 await scan(async()=>Response.json({candidates:[{content:{parts:[{text:'{"players":[{"name":"Teste"}]}'}]}}]}))
 const usage=(await counter.get()).data()
 assert.equal(usage.total,4)
 assert.equal(usage.users.KMK,1)
 assert.deepEqual((await db.doc('teraImports/KMK').get()).data().names,['Teste'])
 console.log('Emulator: 3 provider failures + 1 success, personal 1/3, group 4/18')
}finally{await db.terminate()}
