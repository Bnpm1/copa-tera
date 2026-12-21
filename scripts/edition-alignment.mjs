import { EDITION_ALIGNMENT, FIRST_TITLES, OFFICIAL_EDITIONS } from '../tv/club/editions.js'

const requireThat = (value, message) => { if (!value) throw Error(message) }
const champion = (row, id, source) => requireThat(row?.championId === id, 'Campeão divergente ou ausente: ' + source)
const OFFICIAL_CHAMPIONS = { 7: 'KMK', 8: 'MBJ' }

function privateArchive(data, sourceEdition, title) {
  const history = data.history.filter(h => Number(h.edition) === sourceEdition)
  requireThat(history.length === 1, 'Histórico privado ambíguo: ' + sourceEdition)
  champion(history[0], title.championId, 'privada #' + sourceEdition)
  const indexed = new Map()
  for (const row of data.cupArchive || []) if (Number(row.edition) === sourceEdition && row.result) indexed.set(row.result.id || row.gameId, row.result)
  if (Number(data.edition) === sourceEdition) for (const game of data.tournament?.games || []) if (game.result) indexed.set(game.result.id || game.id, game.result)
  const results = [...indexed.values()]
  const ranking = new Map()
  const games = results.map(r => {
    requireThat(r.teams?.length === 2 && r.score?.length === 2, 'Partida privada inválida.')
    for (const p of r.stats || []) {
      const row = ranking.get(p.id) || { playerId: p.id, name: p.name, team: p.team, g: 0, a: 0, j: 0 }
      row.g += p.g || 0; row.a += p.a || 0; row.j++; ranking.set(p.id, row)
    }
    return { stage: r.stage, clubIds: r.teams, names: r.teams.map((id, i) => r.teamSnapshot?.[i]?.name || data.teams.find(t => t.id === id)?.name || id), score: r.score, ...(r.pen && { pen: r.pen }) }
  })
  const run = EDITION_ALIGNMENT + '-private-' + sourceEdition
  return { run, clubs: structuredClone(data.teams), source: { mode: 'private', edition: sourceEdition },
    report: { edition: title.edition, championId: title.championId, champion: title.champion,
      format: results.length ? 'Histórico importado' : 'Título histórico · sem partidas registradas', games, ranking: [...ranking.values()], table: [] } }
}

export function alignmentPlan({ state, privateData, archives }) {
  requireThat(state && privateData?.version === 4 && Array.isArray(privateData.history), 'Informe os dois históricos completos.')
  requireThat(!state.editionAlignment, 'Histórico já alinhado. Nenhuma alteração necessária.')
  requireThat(['closed', 'preparation'].includes(state.phase), 'Encerre a edição em andamento antes de migrar.')
  requireThat(!privateData.tournament?.games?.some(g => !g.result), 'Há uma Copa privada em andamento. Preserve e conclua antes de migrar.')
  requireThat(privateData.history.length === 3 && privateData.history.every(h => [7,8,9].includes(Number(h.edition))), 'Histórico privado diferente de 7, 8 e 9. Revisão manual necessária.')
  requireThat((state.titles || []).every(h => [7,8].includes(Number(h.edition))), 'Há títulos oficiais fora de 5 a 8. Revisão manual necessária.')
  requireThat((state.archives || []).every(h => [7,8].includes(Number(h.edition))), 'Há arquivos oficiais fora de 5 a 8.')
  requireThat((state.nextEdition || 0) <= 9, 'A competição avançou. Não reduzir a edição automaticamente.')
  const titles = FIRST_TITLES.map(t => ({ ...t, champion: state.clubs.find(c => c.id === t.championId)?.name || t.champion }))
  for (const [old, id] of Object.entries(OFFICIAL_CHAMPIONS).map(([n, id]) => [Number(n), id])) {
    const rows = (state.titles || []).filter(t => Number(t.edition) === old)
    requireThat(rows.length === 1, 'Título oficial ausente ou duplicado: ' + old)
    champion(rows[0], id, 'oficial #' + old)
  }
  const imported = [7,8,9].map((n, i) => privateArchive(privateData, n, titles[i]))
  const retained = []
  for (const entry of state.archives || []) {
    const old = archives[entry.id]
    requireThat(old?.report?.edition === entry.edition && old.run === entry.id, 'Arquivo oficial ausente ou divergente: ' + entry.id)
    const expected = OFFICIAL_CHAMPIONS[entry.edition]
    const edition = OFFICIAL_EDITIONS[entry.edition]
    requireThat(expected && edition, 'Edição oficial não mapeada: ' + entry.edition)
    champion(old.report, expected, 'arquivo oficial #' + entry.edition)
    // Official #5/#6 duplicate the Red Eyes/Jalimrabei titles imported from the private career.
    // Preserve their source documents but publish one canonical archive for each title.

    retained.push({ ...old, run: EDITION_ALIGNMENT + '-' + entry.id,
      source: { mode: 'official', edition: entry.edition, run: entry.id },
      report: { ...old.report, edition } })
  }
  if (!retained.some(a => a.report.edition === 4)) {
    const title = (state.titles || []).find(t => Number(t.edition) === 7)
    requireThat(title?.championId === 'KMK', 'Título oficial #7 do Kamikaze ausente.')
    retained.push({ run: EDITION_ALIGNMENT + '-official-title-7', clubs: structuredClone(state.clubs),
      source: { mode: 'official-title', edition: 7, run: null },
      report: { edition: 4, championId: title.championId, champion: title.champion,
        format: 'Título histórico · sem arquivo de partidas', games: [], ranking: [], table: [] } })
  }
  requireThat(retained.some(a => a.report.edition === 4) && retained.some(a => a.report.edition === 5), 'São necessários o título oficial #7 do Kamikaze e o arquivo do Banhaball #8.')
  if (state.report) {
    const edition = OFFICIAL_EDITIONS[state.report.edition]
    requireThat(edition === 5, 'A edição oficial atual não corresponde ao último título.')
    champion(state.report, 'MBJ', 'relatório atual')
  }
  const output = [...imported, ...retained]
  const current = state.report && retained.find(a => a.source.run === state.run)
  requireThat(!state.report || current, 'O relatório atual não possui arquivo correspondente.')
  return { archives: output, state: { ...state, version: state.version + 1,
    editionAlignment: EDITION_ALIGNMENT, nextEdition: 6, titles,
    archives: output.map(a => ({ id: a.run, edition: a.report.edition, champion: a.report.champion })).sort((a,b) => b.edition - a.edition),
    report: current?.report || null, run: current?.run || null } }
}
