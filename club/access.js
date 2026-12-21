import { ids } from '../tv/club/model.js'

export function validMembership(member,authTime,adminOnly,career=false) {
  if (!Number.isSafeInteger(authTime) || !Number.isSafeInteger(member?.since) || authTime<member.since)
    return false
  if (member.role==='admin') return member.club===null || (career && member.club===undefined)
  return !career && !adminOnly && member.role==='president' && ids.includes(member.club)
}

// Ignore late replies after logout, expiration, or a different login in another tab.
export async function inSession(active,work) {
  const verify=()=>{ if (!active()) throw Error('A conta mudou. Reabra o clube antes de continuar.') }
  verify()
  const result=await work()
  verify()
  return result
}
