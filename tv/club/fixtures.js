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
