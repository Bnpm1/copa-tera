const stageOrder = gameId => {
  if (/^P\d/.test(gameId)) return 0
  if (/^(?:Q\d|UQ\d)/.test(gameId)) return 1
  if (/^(?:S\d|US\d|L1)/.test(gameId)) return 2
  if (gameId === 'B' || /^L2/.test(gameId)) return 3
  if (gameId === 'F' || gameId === 'UF' || gameId === 'LS') return 4
  if (gameId === 'LF') return 5
  if (gameId === 'GF') return 6
  return -1
}

export function worstPreviousEdition(previous, archive, ids, count) {
  if (!previous || !Number.isInteger(count) || count < 1) return []
  const edition = Number(previous.edition)
  const games = (archive || []).filter(row =>
    Number(row.edition) === edition && row.mode === 'cup' &&
    row.result?.teams?.length === 2 && row.result.score?.length === 2
  )
  if (!Number.isFinite(edition) || !games.length ||
      (previous.championId && !games.some(row => row.result.teams.includes(previous.championId)))) return []

  const stats = new Map()
  const entry = id => {
    if (!stats.has(id)) stats.set(id, { stage: -1, wins: 0, exitDiff: 0, diff: 0, goals: 0, played: 0 })
    return stats.get(id)
  }
  for (const row of games) {
    const { teams, score, pen } = row.result
    const stage = stageOrder(row.gameId || '')
    const side = score[0] === score[1] && Array.isArray(pen)
      ? (pen[0] === pen[1] ? -1 : pen[0] > pen[1] ? 0 : 1)
      : score[0] === score[1] ? -1 : score[0] > score[1] ? 0 : 1
    teams.forEach((id, i) => {
      const s = entry(id), other = 1 - i
      const goalDiff = Number(score[i] || 0) - Number(score[other] || 0)
      if (stage >= s.stage) { s.stage = stage; s.exitDiff = goalDiff }
      s.played++
      s.diff += goalDiff
      s.goals += Number(score[i] || 0)
      if (side === i) s.wins++
    })
  }
  return [...ids].sort((a, b) => {
    const x = stats.get(a) || { stage: -1, wins: 0, exitDiff: 0, diff: 0, goals: 0 }
    const y = stats.get(b) || { stage: -1, wins: 0, diff: 0, goals: 0 }
    return x.stage - y.stage || x.wins - y.wins || x.exitDiff - y.exitDiff || x.diff - y.diff || x.goals - y.goals || String(a).localeCompare(String(b))
  }).slice(0, count)
}
