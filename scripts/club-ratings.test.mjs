import assert from 'node:assert/strict'
import { mock, test } from 'node:test'
import { TACTICS } from '../tv/club/model.js'
import { parseCandidate, preview } from '../tv/club/ratings.js'

const names = 'Alfa do Vale|Beto Lunar|Ciro Dourado|Duna Norte|Eco da Serra|Favo Azul|Giro Solar|Hera Verde|Íris do Sul|Jade Celeste|Kiko Nuvem'.split('|')
const players = names.map((name, i) => ({
  name, pos: TACTICS['4-3-3'][i][0], uncertain: false,
  OVR: i === 10 ? null : String(70 + i),
  attributes: { ACC: i === 9 ? '-' : 60 + i, SPD: i === 10 ? null : String(80 - i) },
}))
const text = JSON.stringify({ formation: '4-3-3', players })
const candidate = { finishReason: 'STOP', content: { parts: [
  { thought: true, text: 'ignore' }, { text: text.slice(0, 32) }, { text: text.slice(32) },
] } }

test('multipart JSON and aggregate diagnostics', () => {
  const { result, counts } = parseCandidate(candidate)
  assert.deepEqual(counts, { receivedOvr: 10, receivedAttributes: 21, acceptedOvr: 10, acceptedAttributes: 20 })
  assert.equal(result.players[10].ovr, null)
  assert.deepEqual(result.players[9].attributes, { spd: 71 })
  assert.throws(() => parseCandidate({ content: { parts: [{ text: '{"players":' }] } }), SyntaxError)
})
test('reject invalid and conflicting scores, keep explicit labels', () => {
  const row = (p) => preview({ players: [p] }).players[0]
  for (const value of [false, '', ' ', '70-80', 100, 9, 75.1, '7e1', null]) {
    assert.equal(row({ ovr: value }).ovr, null)
    assert.deepEqual(row({ attributes: { acc: value } }).attributes, {})
  }
  assert.deepEqual(row({ atributos: { Aceleração: '60', Velocidade: 82, Ritmo: 99 } }).attributes, { acc: 60, spd: 82 })
  assert.equal(row({ ovr: 71, OVR: 73 }).ovr, null)
  assert.deepEqual(row({ ACC: 61, attributes: { acc: 60 } }).attributes, {})
  assert.equal(row({ ovr: 24 }).ovr, null)
  assert.equal(row({ ovr: 25 }).ovr, 25)
  assert.deepEqual(row({ ovr: 90 }).attributes, {})
})

// Run with node --experimental-test-module-mocks --test scripts/club-ratings.test.mjs
test('readImage with simulated provider and in-memory quota', { skip: !mock.module }, async () => {
  class ClubError extends Error {}
  mock.module('../tv/club/state.js', { namedExports: { ClubError, check(ok) { assert.ok(ok) } } })
  const db = { doc: p => p, runTransaction: fn => fn({
    get: () => ({ data: () => ({ data: '{"phase":"preparation"}' }) }), set() {},
  }) }
  mock.module('../tv/club/service.js', { namedExports: { db, member: () => ({ role: 'admin' }) } })
  const { readImage } = await import('../tv/club/image.js')
  process.env.GEMINI_API_KEY = 'mock'
  process.env.TERA_FREE_AI = '1'
  const result = await readImage('', { image: '/9j/AAAA' }, async (_, options) => {
    const schema = JSON.parse(options.body).generationConfig.responseJsonSchema
    assert.ok(schema.properties.players.items.required.includes('ovr'))
    return { ok: true, json: () => ({ candidates: [candidate] }) }
  })
  assert.deepEqual(result, parseCandidate(candidate).result)
  if (process.env.CLUB_TEST_OUTPUT)
    (await import('node:fs')).writeFileSync(process.env.CLUB_TEST_OUTPUT, JSON.stringify(result))
})
