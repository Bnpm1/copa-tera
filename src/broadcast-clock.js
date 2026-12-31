import {periodOf, periodOffset} from './extra-time.js'

// Only send clock readings. A sample every 50 ms covers the time a frame
// spends in transit, even when a short play ends before the frame arrives.
export function clockSamples(events, budgets, step, elapsed, speed, seconds, extra, goalHold, duration = i => budgets[i]) {
  const samples = []
  const period = periodOf(events[Math.floor(step / 4)])
  let offset = -elapsed
  for (let i = step; samples.length < 8 && i < budgets.length; i++) {
    const event = events[Math.floor(i / 4)]
    if (!event || periodOf(event) !== period || !Number.isFinite(event.endSecond)) break
    const first = i - i % 4
    const durations = budgets.slice(first, first + 4).map((_, j) => duration(first + j))
    const total = durations.reduce((sum, value) => sum + value, 0)
    if (durations.length !== 4 || !total) break
    const before = durations.slice(0, i % 4).reduce((sum, value) => sum + value, 0)
    const party = goalHold(i, event.type, event)
    // Goal celebration and replay precede the restart. Other holds (VAR,
    // half-time, missed penalties) follow the motion of the phase.
    const motion = offset + (party ? party + (event.liveTiming?.replay ?? 4000) : 0)
    const end = offset + durations[i % 4] + extra(i, event)
    while (samples.length < 8) {
      const at = (samples.length + 1) * 50 * speed
      if (at > end) break
      const played = before + Math.max(0, Math.min(durations[i % 4], at - motion))
      const time = event.startSecond + (event.endSecond - event.startSecond) * played / total
      samples.push(Math.max(0, Math.round((time - periodOffset(event) * 60 - seconds) * 100)))
    }
    offset = end
  }
  return samples
}
