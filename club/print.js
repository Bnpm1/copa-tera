import { changePosition } from '../tv/club/position.js'
import { tacticalLineup } from '../tv/club/model.js'
import { cleanName } from '../src/card-art.js'
import { SECTORS } from './sectors.js'

// Onde cada recorte foi parar na imagem única enviada à leitura.
export function layout(parts) {
  const width = Math.ceil(Math.max(...parts.map((p) => p.w)))
  const height = Math.ceil(parts.reduce((sum, p) => sum + p.h, 0))
  let y = 0
  return { width, height, rows: parts.map((p) => ({ top: (y += p.h) - p.h, w: p.w, h: p.h })) }
}
// Converte a caixa lida (milésimos da imagem única) em um quadrado, em frações do
// arquivo original. Retrato alto usa a parte de cima, onde fica o rosto.
export function squareOnPrint(box, plan, cuts) {
  if (!box) return null
  const [top, left, bottom, right] = box.map((n, i) => (n / 1000) * (i % 2 ? plan.width : plan.height))
  const middle = (top + bottom) / 2
  const i = plan.rows.findIndex((r) => middle >= r.top && middle < r.top + r.h)
  if (i < 0 || left >= plan.rows[i].w) return null
  const row = plan.rows[i],
    [cutTop, cutRight, cutBottom, cutLeft] = cuts[i].map((n) => n / 100)
  const w = Math.min(right, row.w) - left,
    y = Math.max(top, row.top),
    h = Math.min(bottom, row.top + row.h) - y,
    side = Math.min(w, h)
  if (side < 8) return null
  const px = (1 - cutLeft - cutRight) / row.w,
    py = (1 - cutTop - cutBottom) / row.h
  return { image: i, x: cutLeft + (left + (w - side) / 2) * px, y: cutTop + (y - row.top) * py, side: side * px }
}
// Primeiro quem já está no time. Depois, personagens novos nas vagas que sobraram:
// mesma posição, mesmo setor e, por fim, qualquer vaga de linha.
export function linkRows(rows, players) {
  const free = new Set(players),
    links = rows.map(() => '')
  const fill = (match) =>
    rows.forEach((row, i) => {
      if (links[i] || !row.pos) return
      const p = [...free].find((x) => (x.pos === 'GOL') === (row.pos === 'GOL') && match(x, row))
      if (!p) return
      links[i] = p.id
      free.delete(p)
    })
  const key = (row) => cleanName(row.name)
  fill((x, row) => key(row) && cleanName(x.name) === key(row))
  fill((x, row) => x.pos === row.pos)
  fill((x, row) => SECTORS[x.pos] === SECTORS[row.pos])
  fill(() => true)
  return links
}

// A print shows tactical slots. Only a replacement takes on a new natural role.
export function importPlayer(player, row) {
  if (cleanName(player.name) === cleanName(row.name)) return player
  return { ...changePosition(player, row.pos), name: row.name.trim() }
}

export function printOrder(team, rows, formation) {
  const role = new Map(rows.map(row => [row.id, row.pos]))
  const players = team.players.map(p => ({ ...p, pos: role.get(p.id) || p.pos }))
  return tacticalLineup({ ...team, players, manualXI: null, formation }).map(z => z.player?.id)
}

// Old drafts copied the print role into pos without changing the attributes.
// Recover only that signature, never overwrite explicit attribute edits.
export function recoverPrintDraft(draft, current) {
  if (draft.version !== current.version || draft.id !== current.id) return draft
  const players = draft.players.map(row => {
    const prior = current.players.find(p => p.id === row.id)
    if (!prior || prior.pos === row.pos || prior.ovr === row.ovr ||
        !Object.hasOwn(SECTORS,row.pos) || (prior.pos==='GOL') !== (row.pos==='GOL') ||
        JSON.stringify(prior.detail) !== JSON.stringify(row.detail)) return row
    const profile = importPlayer(prior,row)
    return { ...row, pos:profile.pos, ovr:profile.ovr, detail:profile.detail, positionBase:profile.positionBase }
  })
  return { ...draft, players }
}
