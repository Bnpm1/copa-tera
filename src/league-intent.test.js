import {test} from 'node:test'
import assert from 'node:assert/strict'
import {leagueIntent} from './league-intent.js'

test('A reta final considera a classificação anterior à rodada',()=>{
 const ids=['A','B','C','D','E','F']
 const games=[{round:28,result:{teams:['A','B'],score:[1,1]}}]
 const t={ids,games}
 assert.deepEqual(leagueIntent(t,28,'B',['A','B']),[0,0])
 assert.deepEqual(leagueIntent(t,38,'B',['A','B']),[-.24,.38])
 games.push({round:38,result:{teams:['B','A'],score:[4,0]}})
 assert.deepEqual(leagueIntent(t,38,'B',['A','B']),[-.24,.38])
 assert.deepEqual(leagueIntent(null,38,'D',['A','B']),[0,0])
})
