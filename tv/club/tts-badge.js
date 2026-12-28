import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {decodePhoto} from './photos-codec.js'
const roster=state=>state.clubs.find(t=>t.id==='TTS')
const player=state=>roster(state).players.find(p=>p.id==='TTS-2')
const previous='ff4843cb87cd146bb8fbf5d130c66364'
export async function updateBadge(db){
 const {bytes,id}=decodePhoto('data:image/webp;base64,'+readFileSync(new URL('./tts-badge.webp',import.meta.url)).toString('base64'))
 const current=db.doc('teraClub/current'),backup=db.doc('teraAudit/tts-caputtino-badge-v1'),portrait=db.doc('teraPhotos/'+id)
 await db.runTransaction(async tx=>{
  if((await tx.get(backup)).exists)return
  const snap=(await tx.get(current)).data(),state=JSON.parse(snap.data)
  const p=player(state)
  assert.equal(state.phase,'preparation')
  assert.ok(!state.frozen)
  assert.equal(p.name,'Cachorro Caputtino')
  assert.equal(p.photo,previous)
  assert.equal(roster(state).players.length,11)
  const original=await tx.get(db.doc('teraPhotos/'+previous))
  assert.equal(original.get('club'),'TTS')
  p.photo=id
  roster(state).version++
  state.version++
  tx.create(backup,{...snap,at:Date.now(),action:'tts-caputtino-badge'})
  tx.create(portrait,{club:'TTS',at:Date.now(),data:bytes})
  tx.update(current,{data:JSON.stringify(state),version:state.version})
 })
 const [before,after]=await db.getAll(backup,current)
 const old=JSON.parse(before.get('data')),saved=JSON.parse(after.get('data'))
 player(old).photo=id
 assert.deepEqual(roster(old).players,roster(saved).players)
 return {photo:id,verified:roster(saved).players.length,ovr:player(saved).ovr}
}
