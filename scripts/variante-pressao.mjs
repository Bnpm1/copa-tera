// Independent tactical experiment. No live game or save is changed by this script.
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {runRadarRegression} from './radar-regression.mjs'
import assert from 'node:assert/strict'
// Reproduce the experiment against the version before adoption.
const previous=file=>execFileSync('git',['show','c6385937e56b52846fb0388ace676ff0b8d9212e:'+file],{encoding:'utf8',maxBuffer:8*1024*1024})
let app=previous('src/App.jsx')
const worker=previous('src/radar-worker.js')
function swap(before,after){
 assert.equal(app.split(before).length,2)
 app=app.replace(before,after)
}
swap('if(pursuers[1])move.end.players[pursuers[1].id]=bound(escape.x-d*33,lerpRadar(escape.y,275,.16))',`if(pursuers[1]){
 const second=pursuers[1],other=pose.players[second.id]
 const flank=['LD','LE'].includes(second.slot||second.p.pos)
 const lane=flank?10:16
 const closest=Math.sign(other.y-escape.y)||sign
 const support=closest===sign?sign:Math.abs(other.y-escape.y)>40?closest:sign
 move.end.players[second.id]=bound(escape.x-d*(flank?17:23),escape.y+support*lane)
}`)
swap('const release=pivotTouch?', 'const returnLane=pivotTouch&&p.id===last.passer&&path.gap>28&&dist<170&&lossRisk<.15?32:0;const release=pivotTouch?')
swap('const score=release+pivotSafety','const score=returnLane+release+pivotSafety')
swap('direct<220&&(!link||link.space<directLane.gap+6)','direct<225')
const source=readFileSync('scripts/transicoes.mjs','utf8')
Function('app','worker','assert','runRadarRegression',source.slice(source.indexOf('const hook=')))(app,worker,assert,runRadarRegression)
