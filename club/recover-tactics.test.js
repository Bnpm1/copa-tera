import {test} from 'node:test'
import assert from 'node:assert/strict'
import {recoverTactics} from './recover-tactics.js'
test('recuperar tática preserva elenco, notas e camisas e bloqueia transferências',()=>{
 const ids=Array.from({length:11},(_,i)=>'p'+i)
 const current={id:'KMK',version:3,players:ids.map((id,i)=>({id,pos:i?'MC':'GOL',ovr:76})),shirtNumbers:{p0:99}}
 const stale={id:'KMK',version:2,players:[],formation:'4-3-3',manualXI:{ids},strategy:{press:1}}
 const saved=recoverTactics(stale,current)
 assert.equal(saved.version,3)
 assert.equal(saved.players,current.players)
 assert.equal(saved.shirtNumbers.p0,99)
 assert.equal(saved.strategy.press,1)
 for(const first of ['other','p1'])assert.equal(recoverTactics({...stale,manualXI:{ids:[first,...ids.slice(1)]}},current),null)
})
