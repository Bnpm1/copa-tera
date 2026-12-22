import { test } from 'node:test'
import assert from 'node:assert/strict'
import { worstPreviousEdition } from '../src/preliminary-seeding.js'

const row = (gameId, teams, score, pen) => ({ mode:'cup', edition:5, gameId, result:{ teams, score, ...(pen ? {pen} : {}) } })
test('selects preliminary exits first, then quarter-final exits and the weaker later finish', () => {
  const archive = [
    row('P1',['A','B'],[2,0]), row('P2',['C','D'],[1,0]), row('P3',['E','F'],[3,0]),
    row('P4',['G','H'],[2,0]), row('P5',['I','J'],[1,0]),
    row('Q1',['K','A'],[2,0]), row('Q2',['L','C'],[1,0]), row('Q3',['M','E'],[3,0]), row('Q4',['I','G'],[1,0]),
    row('S1',['K','L'],[0,1]), row('S2',['M','I'],[0,2]),
    row('B',['K','M'],[0,1]), row('F',['L','I'],[0,1]),
  ]
  const ids = [...'ABCDEFGHIJKLM']
  const picked = worstPreviousEdition({edition:5,championId:'I'}, archive, ids, 10)
  assert.deepEqual(picked.slice(0,5), ['F','B','H','D','J'])
  assert.deepEqual(picked.slice(5,9), ['E','A','C','G'])
  assert.equal(picked[9], 'K')
})

test('returns empty when last-edition match history is absent or unrelated', () => {
  const previous = {edition:5,championId:'A'}
  assert.deepEqual(worstPreviousEdition(previous, [], ['A','B'], 1), [])
  assert.deepEqual(worstPreviousEdition(previous, [row('F',['X','Y'],[1,0])], ['X','Y'], 1), [])
})

test('orders a penalty defeat below a penalty winner on the same stage', () => {
  const archive = [row('F',['A','B'],[1,1],[2,4])]
  assert.deepEqual(worstPreviousEdition({edition:5,championId:'B'}, archive, ['A','B'], 1), ['A'])
})

test('counts the full repechage path, so quarter-final losers who reach the grand final are not preliminary candidates', () => {
  const archive = [
    row('UQ1',['A','B'],[2,0]), row('UQ2',['C','D'],[0,1]),
    row('UQ3',['E','F'],[2,0]), row('UQ4',['G','H'],[2,0]),
    row('US1',['A','D'],[1,0]), row('US2',['E','G'],[1,0]),
    row('L1A',['B','C'],[2,0]), row('L1B',['F','H'],[2,0]),
    row('L2A',['B','G'],[2,0]), row('L2B',['F','D'],[0,1]),
    row('LS',['B','D'],[0,1]), row('UF',['A','E'],[1,0]),
    row('LF',['E','D'],[2,0]), row('GF',['A','E'],[1,0]),
  ]
  const picked = worstPreviousEdition({edition:5,championId:'A'}, archive, [...'ABCDEFGH'], 4)
  assert.deepEqual(picked, ['H','C','G','F'])
  assert.ok(!picked.includes('E')) // E lost the upper final, then reached and lost the grand final.
})
