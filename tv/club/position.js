import { calculateOverall, DETAIL_KEYS, OVR_WEIGHTS } from './model.js'

// Only adjust attributes used in the new role. Saturated ratings stay in range.
export function matchOverall(detail, pos, target) {
  if (calculateOverall(pos, detail) === target) return detail
  let lo = 0, hi = 10
  for (let i = 0; i < 32; i++) {
    const ratio = (lo + hi) / 2
    const next = detail.map((v, j) => OVR_WEIGHTS[pos][DETAIL_KEYS[j]]
      ? +Math.min(99, Math.max(10, v * ratio)).toFixed(3) : v)
    const rating = calculateOverall(pos, next)
    if (rating === target) return next
    if (rating < target) lo = ratio
    else hi = ratio
  }
  throw Error('Não foi possível preservar o OVR.')
}

// Always convert from the same profile until training or an explicit edit.
// Switching positions back and forth cannot accumulate attribute increases.
export function changePosition(player, pos) {
  if (pos === player.pos) return player
  const base = player.positionBase || { pos: player.pos, detail: player.detail }
  const ovr = calculateOverall(base.pos, base.detail)
  const next = { ...player, pos, ovr, detail: matchOverall(base.detail, pos, ovr) }
  if (pos === base.pos) delete next.positionBase
  else next.positionBase = base
  return next
}
