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

import { importPlayer, printOrder } from './print.js'
import { calculateOverall, DETAIL_KEYS, TACTICS } from '../tv/club/model.js'
test('a escalação do print não muda a posição natural, perfil ou nota',()=>{
  const team={id:'TTS',official:true,players:TACTICS['4-4-2'].map(([pos],i)=>({pos,id:'p'+i,name:'Atleta '+i}))}
  const rows=team.players.map(p=>({...p}))
  const p=team.players.find(p=>p.pos==='ME')
  Object.assign(p,{pos:'PE',detail:DETAIL_KEYS.map(()=>67),ovr:67})
  const index=rows.findIndex(row=>row.id===p.id)
  assert.equal(importPlayer(p,rows[index]),p)
  assert.equal(printOrder(team,rows,'4-4-2')[index],p.id)
})
test('contratação herda o OVR da vaga mesmo com nova posição e OVR lido incorreto',()=>{
  const detail=DETAIL_KEYS.map((_,i)=>30+i*2)
  const prior={id:'TTS-2',name:'Anterior',detail,pos:'ZAG',ovr:calculateOverall('ZAG',detail)}
  const player=importPlayer(prior,{name:'Cachorro Caputtino',pos:'CA',ovr:99})
  assert.equal(player.id,prior.id)
  assert.equal(player.pos,'CA')
  assert.equal(calculateOverall('CA',player.detail),prior.ovr)
})
