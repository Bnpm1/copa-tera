import test from 'node:test'
import assert from 'node:assert/strict'
import {clockSamples} from './broadcast-clock.js'

const play = (minute,type='pass') => ({minute,type,startSecond:60*(minute-1),endSecond:60*minute,firstEnd:45})
const budgets = Array(8).fill(1000)
const none = () => 0

test('a 4× a previsão continua no minuto seguinte e para sem quadros',()=>{
 const samples=clockSamples([play(1),play(2)],budgets,3,800,4,57,none,none)
 assert.deepEqual(samples,[300,600,900,1200,1500,1800,2100,2400])
 assert.deepEqual(clockSamples([play(1)],budgets.slice(0,4),3,800,4,57,none,none),[300])
})

test('a comemoração congela o relógio e o reinício retoma do mesmo segundo',()=>{
 const events=[play(1,'goal'),play(2)]
 const party=i=>i===3?6000:0
 const extra=i=>i===3?10000:0
 assert.deepEqual(clockSamples(events,budgets,2,800,4,42,extra,party),Array(8).fill(300))
 assert.deepEqual(clockSamples(events,budgets,3,9800,4,45,extra,party),[0,300,600,900,1200,1500,1800,2100])
})

test('a previsão respeita o intervalo, VAR e lances simultâneos',()=>{
 assert.deepEqual(clockSamples([play(45),play(46)],budgets,3,800,4,2697,none,none),[300])
 assert.deepEqual(clockSamples([play(1,'var')],budgets,2,800,4,42,()=>2400,none),Array(8).fill(300))
 const corner={...play(1,'corner'),startSecond:60}
 assert.deepEqual(clockSamples([play(1,'save'),corner],budgets,3,800,4,57,none,none),Array(8).fill(300))
})

test('o segundo tempo desconta os acréscimos anteriores e usa a duração exibida',()=>{
 const event={...play(49),firstEnd:48}
 const actual=clockSamples([event],budgets,0,0,4,2700,none,none,()=>1500)
 assert.deepEqual(actual,[200,400,600,800,1000,1200,1400,1600])
})
