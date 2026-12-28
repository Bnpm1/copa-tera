import { calculateOverall, DETAIL_KEYS } from './model.js'
import { nameKey } from './names.js'
import { matchOverall } from './position.js'

const cases = [
  [2, 'Cachorro Caputtino', 'CA', 52, 'ZAG', 67],
  [10, 'Tralalero Tralala', 'MD', 64, 'PD', 67],
  [8, 'Elgato Sahur', 'ME', 64, 'PE', 67],
  [6, 'Pantera Cor-de-Rosa', 'VOL', 55, 'MEI', 64],
  [7, 'Spike Spiegel', 'ZAG', 61, 'VOL', 66],
]

export function repair(state) {
  const team = state.clubs.find(t => t.id === 'TTS')
  if (!team || state.phase !== 'preparation' || state.nextEdition !== 12)
    return { status: 'edition', phase: state.phase, next: state.nextEdition }
  const updates = []
  const status = () => cases.map(([i,name])=>{
    const p=team.players.find(z=>z.id==='TTS-'+i)
    return [i,p?.name,p?.pos,p?.ovr,p&&calculateOverall(p.pos,p.detail)]
  })
  for (const [i,name,role,before,natural,target] of cases) {
    const player = team.players.find(p => p.id === 'TTS-'+i)
    if (!player || nameKey(player.name)!==nameKey(name) || player.ovr!==before ||
        player.pos!==role || player.detail.length!==DETAIL_KEYS.length ||
        calculateOverall(role,player.detail)!==before)
      return { status:'mismatch', players:status() }
    const original = calculateOverall(natural,player.detail)
    // Existing players regain the original role when that alone restores their rating.
    // The new striker keeps his new role. Preserve his source profile for future edits.
    const pos = i!==2 && original===target ? natural : role
    const detail = matchOverall(player.detail,pos,target)
    const restored = { ...player, pos, detail, ovr:calculateOverall(pos,detail) }
    if (pos!==natural && original===target) restored.positionBase={pos:natural,detail:player.detail}
    updates.push({ player, restored, original })
  }
  for (const { player, restored } of updates) Object.assign(player,restored)
  team.version++
  state.version++
  return { status:'restored', original:updates.map(u=>u.original), after:updates.map(u=>u.player.ovr) }
}

export async function restoreTTS(db) {
  const backup=db.doc('teraAudit/restore-tts-copa12-v1')
  const current=db.doc('teraClub/current')
  const outcome=await db.runTransaction(async tx=>{
    if ((await tx.get(backup)).exists) return {status:'already applied'}
    const snapshot=(await tx.get(current)).data()
    if (!snapshot) return {status:'missing'}
    const state=JSON.parse(snapshot.data)
    const result=repair(state)
    if(result.status!=='restored')return result
    tx.create(backup,{...snapshot,at:Date.now(),action:'restore-tts-copa12'})
    tx.update(current,{version:state.version,data:JSON.stringify(state)})
    return result
  })
  if(outcome.status==='restored'){
    const saved=JSON.parse((await current.get()).data().data).clubs.find(c=>c.id==='TTS')
    outcome.verified=cases.every(([i,,,,,ovr])=>{
      const p=saved.players.find(p=>p.id==='TTS-'+i)
      return p.ovr===ovr && calculateOverall(p.pos,p.detail)===ovr
    })
  }
  return outcome
}
