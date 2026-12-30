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
