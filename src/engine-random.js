// Each match owns its stream. Scope it to synchronous simulation steps only.
// Browser, UI, WebRTC and unrelated workers keep the native random source.
export const engineMath = Object.create(Math)
export const engineVersion = 'tera-4.1'
export function randomStream(seed) {
  let state = 2166136261
  for (const ch of String(seed)) state = Math.imul(state ^ ch.charCodeAt(0), 16777619)
  return () => {
    state = (state + 0x6D2B79F5) >>> 0
    let x = Math.imul(state ^ state >>> 15, 1 | state)
    x ^= x + Math.imul(x ^ x >>> 7, 61 | x)
    return ((x ^ x >>> 14) >>> 0) / 4294967296
  }
}
export function withStream(random, step) {
  const previous = engineMath.random
  engineMath.random = random
  try { return step() }
  finally { engineMath.random = previous }
}
export function fixtureOptions(options) {
  return {...options,seed:crypto.randomUUID(),engineVersion,startedAt:new Date().toISOString()}
}
