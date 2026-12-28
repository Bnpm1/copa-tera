import { change } from './state.js'
import { changePosition } from './position.js'
import { calculateOverall,tacticalLineup } from './model.js'
import assert from 'node:assert/strict'

const selectTeam=s=>s.clubs.find(t=>t.id==='TTS')
const selectPlayer=t=>t.players.find(p=>p.id==='TTS-2')
export function substitute(before,photo){
 const team=structuredClone(selectTeam(before))
 assert.equal(before.nextEdition,12)
 assert.equal(before.phase,'preparation')
 assert.equal(team.players.length,11)
 const p=selectPlayer(team)
 assert.equal(p.name,'Pablo Escobar')
 assert.equal(p.ovr,calculateOverall(p.pos,p.detail))
 Object.assign(p,changePosition(p,'CA'),{name:'Cachorro Caputtino',photo})
 const {state,resolved}=change(before,{action:'edit',team,confirm:team.confirmed},{role:'admin'})
 const next=selectTeam(state)
 verify(selectTeam(before),next,photo)
 return {state,resolved}
}
function verify(old,next,photo){
 const p=selectPlayer(next)
 assert.equal(p.name,'Cachorro Caputtino')
 assert.equal(p.pos,'CA')
 assert.equal(p.photo,photo)
 assert.deepEqual(next.manualXI,old.manualXI)
 for(const original of old.players){
  const q=next.players.find(v=>v.id===original.id)
  assert.equal(q.ovr,original.ovr)
  assert.equal(calculateOverall(q.pos,q.detail),original.ovr)
  if(q.id!==p.id)assert.deepEqual(q,original)
 }
 return {verified:old.players.length,ovr:p.ovr,role:tacticalLineup(next).find(z=>z.player.id===p.id).pos}
}
export async function apply(db,photo){
 const doc=db.doc('teraClub/current'),backup=db.doc('teraAudit/tts-caputtino-12')
 await db.runTransaction(async tx=>{
  if((await tx.get(backup)).exists)return
  const snapshot=(await tx.get(doc)).data()
  const original=JSON.parse(snapshot.data)
  const {state,resolved}=substitute(original,photo)
  const portrait=await tx.get(db.doc('teraPhotos/'+photo))
  assert.equal(portrait.get('club'),'TTS')
  tx.create(backup,{...snapshot,at:Date.now(),action:'tts-caputtino'})
  tx.update(doc,{version:state.version,data:JSON.stringify(state)})
  for(const row of resolved)tx.create(db.doc('teraTrades/'+row.id),{...row,version:state.version})
 })
 const [a,b]=await db.getAll(backup,doc)
 return verify(selectTeam(JSON.parse(a.get('data'))),selectTeam(JSON.parse(b.get('data'))),photo)
}
