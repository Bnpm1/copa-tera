import test from 'node:test'
import assert from 'node:assert/strict'
import {reconcileCup} from './result-sync.js'

const clubs = ['AAA','BBB'].map(id=>({id,name:'Clube '+id}))
const slots = clubs.map(c=>c.id)
const result = {teams:slots,score:[1,1],pen:[4,3]}
const tournament = {games:[{id:'A',stage:'Semi',slots,result},{id:'B',stage:'Semi',slots}]}
const row = {stage:'Semi',names:clubs.map(c=>c.name),from:[0,0]}
const published = {...row,score:[1,1],pen:[4,3]}
const sync = (a,b,edition=12) => reconcileCup(tournament,12,{edition,games:[a,b]},clubs,g=>g.slots)
test('retoma resultado salvo ao reconectar e aceita edição legada sem IDs',()=>{
  assert.equal(sync(row,row),'pending')
  assert.equal(sync(published,row),'synced')
})
test('mesma contagem não oculta divergências nem resultados trocados',()=>{
  assert.equal(sync(row,published),'conflict')
  for (const patch of [{score:[2,2]},{pen:[5,4]},{matchId:'B'},{clubIds:[...slots].reverse()},{from:[1,2]}])
    assert.equal(sync({...published,...patch},row),'conflict')
  assert.equal(sync(published,row,11),'conflict')
})
