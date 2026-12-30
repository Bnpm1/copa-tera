// A draw can be reopened only before the first recorded match.
export function reopenDraw(current, edition) {
  const report=current?.report
  if (current?.phase!=='running' || !current.run || report?.edition!==edition ||
      current.nextEdition>edition || current.halftime || current.channel ||
      report.champion || report.championId || !report.games?.length ||
      report.games.some(g=>g.score!=null || g.pen!=null || g.forfeit) ||
      current.archives.some(a=>a.edition===edition) || current.titles.some(t=>t.edition===edition)) return null
  return {...current,version:current.version+1,phase:'preparation',nextEdition:edition,report:null,run:null}
}

// The backup is created atomically by start. Never target a replacement draw.
export async function restart14(db) {
  const current=db.doc('teraClub/current')
  const receipt=db.doc('teraAudit/restart-draw-14-v1')
  return db.runTransaction(async tx=>{
    if ((await tx.get(receipt)).exists) return 'already done'
    const before=(await tx.get(current)).data()
    const state=JSON.parse(before.data)
    const next=reopenDraw(state,14)
    if (!next || before.version!==state.version) return 'no eligible draw'
    const backup=await tx.get(db.doc('teraAudit/backup-'+state.run))
    if (!backup.exists || backup.createTime.toMillis()>=Date.parse('2026-12-30T15:37:00Z')) return 'not original draw'
    const prior=JSON.parse(backup.data().data)
    if (prior.phase!=='preparation' || prior.version+1!==state.version) return 'state changed after draw'
    tx.create(receipt,{action:'restartDraw',run:state.run,version:next.version,at:Date.now(),data:before.data})
    tx.set(current,{version:next.version,data:JSON.stringify(next)})
    return 'edition 14 in preparation'
  })
}
