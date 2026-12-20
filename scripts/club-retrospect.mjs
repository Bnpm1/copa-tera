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
