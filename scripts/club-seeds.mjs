// Replay the original independent seeds and allow individual deterministic reruns.
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { runRadarRegression } from './radar-regression.mjs'
const load = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8')
const { runs } = JSON.parse(load('avaliacao-teraclub/sincronizacao/sementes.json'))
const app = load('src/App.jsx'), worker = load('src/radar-worker.js')
const suite = [...runs, ...Array.from({ length: 8 }, (_, i) => ({
  n: 24 + i, startSeed: (0x71c0ffee + Math.imul(i, 0x9e3779b1)) >>> 0,
}))]
const selected = suite.filter(({ n }) => !process.argv[2] || n === Number(process.argv[2]))
assert(selected.length)
for (const { n, startSeed } of selected) {
  const result = runRadarRegression(app, worker, {
    start: n, end: n + 1, seed: startSeed, stress: true, renderSpeeds: [.5, 1, 2, 4],
  })
  const { games, goals, penalties, renderSamples, failures } = result
  console.log(JSON.stringify({ n, startSeed, games, goals, penalties, renderSamples, failures }))
  if (games !== 1 || Object.keys(failures).length) {
    console.error(result.examples.slice(0, 3))
    process.exitCode = 1
  }
}
