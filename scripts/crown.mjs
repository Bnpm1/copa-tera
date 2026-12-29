import {standings} from '../tv/club/fixtures.js'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const src=readFileSync('src/App.jsx','utf8')
const deps=['const teamOf=','const winner=','const loser=','const hasLower='].map(k=>src.split('\n').find(l=>l.startsWith(k))).join('\n')
let boosts=0
const {finishEdition,missingTitles,restoreTitle}=Function('standings','championshipBoost','balanceCup',deps+'\n'+src.slice(src.indexOf('function aggregate('),src.indexOf('// End-of-competition'))+src.slice(src.indexOf('function missingTitles'),src.indexOf('// The same timeline drives'))+'\nreturn {finishEdition,missingTitles,restoreTitle}')(
 standings, clubs=>{boosts++;return {clubs,summary:{}}},clubs=>clubs)
const teams=[{id:'a',name:'A'},{id:'b',name:'B'}]
const result={stage:'Decisão',teams:['a','b'],score:[1,1],pen:[3,4],stats:[]}
const data={teams,edition:9,history:[],cancelledCups:[{edition:8,format:'double'}],cupArchive:[{edition:8,gameId:'GF',result}]}
for(const gameId of ['UF','LF','B','F'])assert.equal(missingTitles({...data,cupArchive:[{edition:8,gameId,result}]}).length,0)
const restored=restoreTitle(data,8)
assert.equal(restored.history[0].champion,'B')
assert.equal(restored.cancelledCups.length,0)
assert.equal(restoreTitle(restored,8),restored)
assert.equal(restoreTitle({...data,cancelledCups:[],cupArchive:[{edition:8,gameId:'F',result}]},8).history[0].champion,'B')
assert.equal(boosts,0)
const live={...restored,tournament:{format:'double',games:[{id:'GF',result}]},teams:[]}
const crowned=finishEdition(live)
assert.equal(finishEdition(crowned),crowned)
assert.equal(crowned.history.length,2)
assert.equal(boosts,1)
assert.equal(missingTitles({...data,history:[{edition:'8'}]}).length,0)
assert.equal(missingTitles({...data,cupArchive:[{edition:8,gameId:'GF',result:{...result,pen:null}}]}).length,0)
console.log('Hall OK')
