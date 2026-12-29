import {TACTICS} from '../tv/club/model.js'

// Never copy stale player records, ratings, photos or ownership fields.
export function recoverTactics(draft,current) {
  if(!draft || draft.id!==current.id || !Object.hasOwn(TACTICS,draft.formation)) return null
  const ids=draft.manualXI?.ids
  if(!Array.isArray(ids)||ids.length!==11||new Set(ids).size!==11||
     !ids.every((id,i)=>current.players.some(p=>p.id===id&&(p.pos==='GOL')===(i===0))))return null
  return {...current,formation:draft.formation,manualXI:{formation:draft.formation,ids:[...ids]},
    strategy:draft.strategy??null,gamePlans:draft.gamePlans??{}}
}
