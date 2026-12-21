import { EDITION_ALIGNMENT, FIRST_TITLES, OFFICIAL_EDITIONS } from '../tv/club/editions.js'

const requireThat = (value, message) => { if (!value) throw Error(message) }
const champion = (row, id, source) => requireThat(row?.championId === id, 'Campeão divergente ou ausente: ' + source)
const OFFICIAL_CHAMPIONS = { 7: 'KMK', 8: 'MBJ' }

function declaredTitleArchive(title) {
  return { run: EDITION_ALIGNMENT + '-title-' + title.edition, source: { mode: 'declared-title', edition: title.edition, run: null },
    report: { edition: title.edition, championId: title.championId, champion: title.champion,
      format: 'Título histórico · sem partidas registradas', games: [], ranking: [], table: [] } }
}

export function alignmentPlan({ state, privateData, archives }) {
  requireThat(state, 'Histórico oficial ausente.')
  requireThat(!state.editionAlignment, 'Histórico já alinhado. Nenhuma alteração necessária.')
  requireThat(['closed', 'preparation'].includes(state.phase), 'Encerre a edição em andamento antes de migrar.')
  requireThat((state.titles || []).every(h => [7,8].includes(Number(h.edition))), 'Há títulos oficiais fora de 7 e 8. Revisão manual necessária.')
  requireThat((state.archives || []).every(h => [7,8].includes(Number(h.edition))), 'Há arquivos oficiais fora de 7 e 8.')
  requireThat((state.nextEdition || 0) <= 9, 'A competição avançou. Não reduzir a edição automaticamente.')
  const titles = FIRST_TITLES.map(t => ({ ...t, champion: state.clubs.find(c => c.id === t.championId)?.name || t.champion }))
  for (const [old, id] of Object.entries(OFFICIAL_CHAMPIONS).map(([n, id]) => [Number(n), id])) {
    const rows = (state.titles || []).filter(t => Number(t.edition) === old)
    requireThat(rows.length === 1, 'Título oficial ausente ou duplicado: ' + old)
    champion(rows[0], id, 'oficial #' + old)
  }
  const imported = titles.slice(0, 3).map(declaredTitleArchive)
  const retained = []
  for (const entry of state.archives || []) {
    const old = archives[entry.id]
    requireThat(old?.report?.edition === entry.edition && old.run === entry.id, 'Arquivo oficial ausente ou divergente: ' + entry.id)
    const expected = OFFICIAL_CHAMPIONS[entry.edition]
    const edition = OFFICIAL_EDITIONS[entry.edition]
    requireThat(expected && edition, 'Edição oficial não mapeada: ' + entry.edition)
    champion(old.report, expected, 'arquivo oficial #' + entry.edition)
    // Preserve the original source document and publish its canonical edition.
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
  const output = [...imported, ...retained].sort((a,b) => a.report.edition - b.report.edition)
  const current = state.report && retained.find(a => a.source.run === state.run)
  requireThat(!state.report || current, 'O relatório atual não possui arquivo correspondente.')
  return { archives: output, state: { ...state, version: state.version + 1,
    editionAlignment: EDITION_ALIGNMENT, nextEdition: 6, titles,
    archives: output.map(a => ({ id: a.run, edition: a.report.edition, champion: a.report.champion })).sort((a,b) => b.edition - a.edition),
    report: current?.report || null, run: current?.run || null } }
}
