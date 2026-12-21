import { fixtureIds } from '../tv/club/fixtures.js'

export function campaign(report, clubs, id) {
  const matches = []
  let scored = 0, conceded = 0, clean = 0
  for (const game of report?.games || []) {
    if (!game.score) continue
    const side = fixtureIds(game, clubs).indexOf(id)
    if (side === -1) continue
    const gf = game.score[side], ga = game.score[1-side]
    scored += gf
    conceded += ga
    if (ga === 0) clean++
    matches.push({ game, result: gf > ga ? 'V' : gf < ga ? 'D' : 'E' })
  }
  return { matches, scored, conceded, clean }
}

// Resolve each legacy row only within its frozen edition. A transferred player
// keeps the same ID even if both club and display name change later.
export function athlete(row, clubs) {
  if (!row) return null
  const candidates = row.playerId ? clubs : clubs.filter(t=>[t.id,t.name].includes(row.team))
  if (!row.playerId && candidates.length !== 1) return null
  const hits = candidates.flatMap(team => team.players
    .filter(p => row.playerId ? p.id === row.playerId : p.name === row.name)
    .map(player => ({ team, player })))
  return hits.length === 1 ? hits[0] : null
}

export function rankingById(report, clubs) {
  const result = new Map()
  for (const row of report?.ranking || []) {
    const id = athlete(row,clubs)?.player.id
    if (id) result.set(id, result.has(id) ? null : row)
  }
  return result
}

// Use only editions the user already opened. Missing rows never imply zero goals.
export function evolution(editions, id) {
  if (!id) return []
  return editions.map(({report,clubs,run})=>{
    const found = athlete({playerId:id},clubs)
    const row = found && rankingById(report,clubs).get(id)
    return {
      run, edition:report.edition, club:found?.team.id, ovr:found?.player.ovr,
      contributions:row ? row.g + row.a : null, games:row?.j,
    }
  }).sort((a,b)=>a.edition-b.edition)
}

export function highlights(report) {
  const played=(report?.games || []).filter(g=>Array.isArray(g.score))
  const records=(report?.ranking || []).filter(p=>Number.isFinite(p.g) && Number.isFinite(p.a))
  const goals=played.reduce((n,g)=>n+g.score[0]+g.score[1],0)
  const best=(rows,score)=>{
    const high=rows.reduce((v,r)=>Math.max(v,score(r)),0)
    return high>0 ? rows.filter(r=>score(r)===high) : []
  }
  return {
    games:played.length, goals,
    average:played.length?goals/played.length:null,
    biggest:best(played,g=>Math.abs(g.score[0]-g.score[1])),
    scorers:best(records,p=>p.g),
    creators:best(records,p=>p.a),
  }
}
