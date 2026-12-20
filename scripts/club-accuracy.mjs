// Compare a preview of avaliacao-teraclub/expansao/elenco-ficticio.png without publishing its contents.
import { readFileSync } from 'node:fs'
import { TACTICS } from '../tv/club/model.js'

const result = JSON.parse(readFileSync(process.argv[2], 'utf8'))
const names = [
  'Alfa do Vale',
  'Beto Lunar',
  'Ciro Dourado',
  'Duna Norte',
  'Eco da Serra',
  'Favo Azul',
  'Giro Solar',
  'Hera Verde',
  'Íris do Sul',
  'Jade Celeste',
  'Kiko Nuvem',
]
const fragments = process.argv.includes('--fragments')
const score = {
  formation: result.formation === '4-3-3',
  rows: result.players.length,
  names: 0,
  positions: 0,
  ovr: 0,
  attributes: 0,
  absent: 0,
  extra: 0,
  uncertain: 0,
}
for (const [i, name] of names.entries()) {
  const matches = result.players.filter((p) => p.name === name)
  if (matches.length !== 1) continue
  const [p] = matches
  score.names++
  score.positions += Number(p.pos === TACTICS['4-3-3'][i][0])
  if (fragments && i === 10) score.absent += Number(p.ovr == null)
  else score.ovr += Number(p.ovr === 70 + i)
  score.uncertain += Number(!!p.uncertain)
  const expected = { ...(i === 9 ? {} : { acc: 60 + i }), ...(i === 10 ? {} : { spd: 80 - i }) }
  for (const key of ['acc', 'spd']) {
    if (key in expected) score.attributes += Number(p.attributes[key] === expected[key])
    else score.absent += Number(!(key in p.attributes))
  }
  score.extra += Object.keys(p.attributes).filter((k) => !(k in expected)).length
}
console.log(JSON.stringify(score, null, 2))
