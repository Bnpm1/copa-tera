// One explicit alignment of the two historical sources. Never infer by offset.
export const EDITION_ALIGNMENT = 'copa-1-5-v2'
export const FIRST_TITLES = [
  { edition: 1, championId: 'REU', champion: 'Red Eyes United', creator: 'ARTHUR e ADRIEL' },
  { edition: 2, championId: 'KMK', champion: 'Kamikaze FC', creator: 'STARK' },
  { edition: 3, championId: 'JRF', champion: 'Jalimrabei F.C.', creator: 'FRANCISCO' },
  { edition: 4, championId: 'KMK', champion: 'Kamikaze FC', creator: 'STARK' },
  { edition: 5, championId: 'MBJ', champion: 'Banhaball Club', creator: 'FERNANDÃO' },
]
export const OFFICIAL_EDITIONS = { 5: 1, 6: 3, 7: 4, 8: 5 }

// Only used after the server alignment is confirmed. Keep the original browser
// save as a separate backup before calling this function.
export function alignOfficialSave(data, shared) {
  if (shared?.editionAlignment !== EDITION_ALIGNMENT || data.editionAlignment === EDITION_ALIGNMENT) return data
  const number = value => OFFICIAL_EDITIONS[value] ?? value
  const result = value => value && { ...value, edition: number(value.edition) }
  return {
    ...data,
    editionAlignment: EDITION_ALIGNMENT,
    edition: data.tournament ? number(data.edition) : shared.nextEdition,
    clubRun: data.clubRun ? EDITION_ALIGNMENT + '-' + data.clubRun : data.clubRun,
    history: (data.history || []).map(h => ({ ...h, edition: number(h.edition) })),
    cupArchive: (data.cupArchive || []).map(row => ({ ...row, edition: number(row.edition), result: result(row.result) })),
    cancelledCups: (data.cancelledCups || []).map(row => ({ ...row, edition: number(row.edition) })),
    tournament: data.tournament && { ...data.tournament, games: data.tournament.games.map(g => ({ ...g, result: result(g.result) })) },
  }
}

export async function preserveOfficialSave(data, factory = globalThis.indexedDB) {
  const db = await new Promise((resolve, reject) => {
    const request = factory.open('copa-tera-before-' + EDITION_ALIGNMENT, 1)
    request.onupgradeneeded = () => request.result.createObjectStore('backup')
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
  try {
    await new Promise((resolve, reject) => {
      const tx = db.transaction('backup', 'readwrite'), store = tx.objectStore('backup')
      const existing = store.get('official')
      existing.onsuccess = () => { if (!existing.result) store.put(data, 'official') }
      tx.oncomplete = resolve
      tx.onerror = () => reject(tx.error)
      tx.onabort = () => reject(tx.error || Error('Backup cancelado.'))
    })
  } finally { db.close() }
}

export function sharedHistory(data, shared) {
  const rows = (shared.titles || []).map(title => {
    const saved = (data.history || []).find(h => Number(h.edition) === Number(title.edition) && h.championId === title.championId)
    return { ...saved, ...title }
  })
  // A finished local match may still be waiting for its server acknowledgement.
  if (shared.phase === 'running') {
    const pending = data.history?.find(h => h.edition === shared.report?.edition)
    if (pending && !rows.some(h => h.edition === pending.edition)) rows.push(pending)
  }
  return rows.sort((a, b) => b.edition - a.edition)
}
