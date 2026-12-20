import assert from 'node:assert/strict'
import {fixtureIds, sameFixture} from '../tv/club/fixtures.js'
const first=[{id:'KMK',name:'A'},{id:'MBJ',name:'B'}]
const next=[{id:'KMK',name:'C'},{id:'MBJ',name:'D'},{id:'TTS',name:'A'}]
const old={names:['A','B']}
assert(sameFixture(old,first,{names:['D','C']},next))
assert(sameFixture(old,first,{clubIds:['MBJ','KMK'],names:['D','C']},next))
assert(!sameFixture(old,first,{names:['A','D']},next))
assert(!sameFixture(old,first,{names:['C','Vencedor do jogo 1']},next))
assert.deepEqual(fixtureIds(old,[...first,{id:'XPP',name:'A'}]),[null,'MBJ'])
assert(!sameFixture(old,first,{...old,clubIds:['KMK','???']},first))
console.log('IDs, legados, nomes reutilizados, inversão, ambiguidades e vagas abertas OK')
