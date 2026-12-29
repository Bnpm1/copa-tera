import {auth,db,demo} from '#firebase'
export {auth,db,demo}
import { ids } from './model.js'
import { change, check } from './state.js'
export async function member(tx, token) {
  const user = (await tx.get(db.doc('teraMembers/' + token.uid))).data()
  check(
    user && ((user.role === 'admin' && user.club === null) ||
      (user.role === 'president' && ids.includes(user.club))) &&
      Number.isSafeInteger(user.since) && token.auth_time >= user.since,
    'Acesso revogado. Entre novamente.',
    403,
  )
  return user
}
export async function transact(token, cmd) {
  return db.runTransaction(async (tx) => {
    const user = await member(tx, token)
    const current = db.doc('teraClub/current')
    const snapshot = (await tx.get(current)).data()
    const before = snapshot ? JSON.parse(snapshot.data) : null
    const reading = cmd.action === 'edit' && user.club
      ? (await tx.get(db.doc('teraImports/' + user.club))).data() : null
    const read = reading?.at > Date.now() - 86400000 ? reading.names : []
    const { state, archive, resolved } = change(before, cmd, user, read)
    tx.set(current, { version: state.version, data: JSON.stringify(state) })
    if (cmd.action === 'start') tx.create(db.doc('teraAudit/backup-'+state.run),{data:snapshot.data})
    if (archive) tx.create(db.doc('teraArchives/' + archive.run), { data: JSON.stringify(archive) })
    const offer = cmd.action === 'offer' ? state.offers[0] :
      resolved.find(o => o.id === cmd.id) || null
    for (const row of resolved)
      tx.create(db.doc('teraTrades/' + row.id), { ...row, version: state.version })
    tx.create(db.collection('teraAudit').doc(), {
      version: state.version,
      action: cmd.action,
      uid: token.uid,
      role: user.role,
      club: cmd.team?.id || (cmd.action==='permission'?cmd.id:user.club) || null,
      result:cmd.action==='aiPolicy'?state.allowAI:cmd.action==='policy'?state.full:cmd.action==='permission'?state.blocked.includes(cmd.id):cmd.action==='freeze'?state.frozen:null,
      at: Date.now(),
      offer,
      run: state.run || null,
    })
    return { version: state.version, run: state.run, ...(cmd.action === 'closeHalf' ? { plans: state.halftime.plans } : {}) }
  })
}
