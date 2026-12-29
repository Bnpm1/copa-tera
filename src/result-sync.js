import { fixtureIds } from '../tv/club/fixtures.js'

const same = (a,b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null)

// The persisted career is the retry queue. Never overwrite a published result,
// even if a different local game makes the count of completed games identical.
export function reconcileCup(tournament, edition, report, clubs, sides) {
  const games = tournament?.games
  if (!games?.length || report?.edition !== edition || games.length !== report.games?.length)
    return 'conflict'
  const positions = new Map(games.map((g,i) => [g.id, i+1]))
  let complete = true
  let missing = false
  for (const [i,g] of games.entries()) {
    const row = report.games[i]
    if (!row || (row.matchId != null && row.matchId !== g.id) || row.stage !== g.stage ||
        (row.from && !same(row.from, g.slots.map(s => positions.get(s?.match) || 0)))) return 'conflict'
    const pair = sides(g,tournament)
    const published = fixtureIds(row,clubs)
    if (published.some((id,j) => id && pair[j] !== id)) return 'conflict'
    if (g.result && !same(g.result.teams,pair)) return 'conflict'
    if (row.score) {
      if (!same(pair,published) || !same(row.score,g.result?.score) || !same(row.pen,g.result?.pen) || !same(row.forfeit,g.result?.forfeit))
        return 'conflict'
    } else {
      complete = false
      if (g.result) missing = true
    }
  }
  // A complete report in a still-running edition needs a final acknowledgement.
  return complete || missing ? 'pending' : 'synced'
}
