import assert from 'node:assert/strict'
import { campaign, athlete, rankingById } from '../club/retrospect.js'
const clubs = [{id:'A', name:'Azul', players:[{id:'1',name:'Lua'}]},
  {id:'B',name:'Roxo',players:[{id:'2',name:'Lua'}]}]
const games = [
  {clubIds:['B','A'],score:[1,3]}, {names:['Azul','Roxo'],score:[0,0]},
  {names:['Roxo','Azul'],score:[2,0]}, {names:['Azul','Roxo']},
]
const record = campaign({games},clubs,'A')
assert.deepEqual(record.matches.map(m=>m.result),['V','E','D'])
assert.deepEqual([record.scored,record.conceded,record.clean],[3,3,1])
const legacy = {team:'Azul',name:'Lua',g:3,a:2,j:4}
const current = {team:'B',playerId:'1',name:'Sol'}
assert.equal(rankingById({ranking:[legacy]},clubs).get(athlete(current,clubs).player.id),legacy)
assert.equal(athlete({...legacy,team:'Desconhecido'},clubs),null)
assert.equal(athlete({...legacy,playerId:'3'},clubs),null)
assert.equal(rankingById({ranking:[legacy,legacy]},clubs).get('1'),null)
console.log('Campanha, inversão, empate, ID após mudança, homônimos, legados ambíguos OK')

import { evolution } from '../club/retrospect.js'
const moved = [{id:'B',players:[{id:'1',name:'Sol',ovr:75}]}]
const points = evolution([
  {report:{edition:5,ranking:[]},clubs:moved},
  {report:{edition:3,ranking:[legacy]},clubs},
  {report:{edition:4,ranking:[legacy]},clubs:[]},
], '1')
assert.deepEqual(points.map(p=>[p.edition,p.club,p.contributions,p.ovr]),[
  [3,'A',5,undefined],[4,undefined,null,undefined],[5,'B',null,75],
])
console.log('Evolução por ID, transferência, ordem e lacunas OK')

import { highlights } from '../club/retrospect.js'
const edition=highlights({games,ranking:[legacy,{name:'Sol',g:3,a:4}]})
assert.equal(edition.goals,6)
assert.equal(edition.games,3)
assert.equal(edition.average,2)
assert.equal(edition.biggest.length,2)
assert.equal(edition.scorers.length,2)
assert.equal(edition.creators[0].name,'Sol')
assert.equal(highlights({games:[]}).average,null)
assert.equal(highlights({games:[{score:[1,1]}]}).biggest.length,0)
console.log('Recordes empatados, média, placares vazios e partidas pendentes OK')
