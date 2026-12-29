// Legacy reports have only names. Resolve them against that edition's frozen clubs.
export function fixtureIds(game, clubs) {
  return [0, 1].map(i => {
    if (Array.isArray(game.clubIds)) {
      const id = game.clubIds[i]
      return clubs.some(c => c.id === id) ? id : null
    }
    const matches = clubs.filter(c => c.name === game.names?.[i])
    return matches.length === 1 ? matches[0].id : null
  })
}

export function sameFixture(a, clubs, b, otherClubs) {
  const pair = fixtureIds(a, clubs)
  const other = fixtureIds(b, otherClubs)
  return pair.every(Boolean) && pair[0] !== pair[1] && pair.every(id => other.includes(id))
}

// The score on the field is retained in the record. Administrative goals
// count toward the table only, never toward the scoring chart.
export function forfeitScore(played, loser) {
  const winner = 1 - loser
  if (played[winner] - played[loser] >= 3) return [...played]
  return loser === 0 ? [0, 3] : [3, 0]
}

// Same points and tie breakers for the tournament board and the official report.
export function standings(tournament) {
  const rows = new Map((tournament?.ids || []).map(id => [
    id, {id, P:0, J:0, V:0, E:0, D:0, GP:0, GC:0, SG:0}
  ]))
  for (const {result} of tournament?.games || []) {
    if (!result) continue
    const [home, away] = result.teams.map(id => rows.get(id))
    if (!home || !away) continue
    const [x,y] = result.score
    home.J++
    away.J++
    home.GP += x
    home.GC += y
    away.GP += y
    away.GC += x
    if (x === y) {
      home.E++
      away.E++
      home.P++
      away.P++
    } else {
      const [winner, loser] = x > y ? [home, away] : [away, home]
      winner.V++
      winner.P += 3
      loser.D++
    }
  }
  return [...rows.values()].map(row => ({...row, SG:row.GP-row.GC}))
    .sort((a,b) => b.P-a.P || b.SG-a.SG || b.GP-a.GP || b.V-a.V || a.id.localeCompare(b.id))
}

export function reportTable(rows, name) {
  return rows.map(r => [name(r.id), r.P, r.J, r.V, r.E, r.D, r.SG, r.id])
}
