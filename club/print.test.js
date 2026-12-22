import test from 'node:test'
import assert from 'node:assert/strict'
import { layout, squareOnPrint, linkRows } from './print.js'

test('a caixa lida volta ao ponto certo do arquivo original', () => {
  const plan = layout([{ w: 1000, h: 500 }, { w: 500, h: 500 }])
  assert.deepEqual([plan.width, plan.height], [1000, 1000])
  // Segunda imagem, cortada em 50% à esquerda: x 100 a 200 de 500.
  const spot = squareOnPrint([600, 100, 800, 200], plan, [[0, 0, 0, 0], [0, 0, 0, 50]])
  assert.equal(spot.image, 1)
  assert.ok(Math.abs(spot.x - 0.6) < 1e-9 && Math.abs(spot.y - 0.2) < 1e-9 && Math.abs(spot.side - 0.1) < 1e-9)
  assert.equal(squareOnPrint([600, 700, 800, 900], plan, [[0, 0, 0, 0], [0, 0, 0, 0]]), null)
  assert.equal(squareOnPrint(null, plan, []), null)
})
test('nomes conhecidos ficam na vaga e os novos ocupam as restantes', () => {
  const p = (id, name, pos) => ({ id, name, pos })
  const team = [p('g', 'Gol', 'GOL'), p('z', 'Zé', 'ZAG'), p('m', 'Mia', 'MC'), p('a', 'Ana', 'CA')]
  const rows = [['Goku', 'CA'], ['MIA', 'VOL'], ['Muralha', 'GOL'], ['Bia', 'LD']].map(([name, pos]) => ({ name, pos }))
  assert.deepEqual(linkRows(rows, team), ['a', 'm', 'g', 'z'])
  assert.deepEqual(linkRows([{ name: 'X', pos: '' }], team), [''])
})
