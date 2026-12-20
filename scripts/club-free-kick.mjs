// Reproduce the trapped runner on the free kick in game 4 of the 72291 batch.
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { runRadarRegression } from './radar-regression.mjs'

const source = file => readFileSync(new URL('../src/' + file, import.meta.url), 'utf8')
const result = runRadarRegression(source('App.jsx'), source('radar-worker.js'), {
  start: 4,
  end: 5,
  seed: 2139472303,
  renderSpeeds: [.5, 1, 2, 4],
  stress: true,
})
assert.equal(result.games, 1)
assert.deepEqual(result.failures, {})
console.log('Falta sob marcação, jogo 4, semente 2139472303 OK')
