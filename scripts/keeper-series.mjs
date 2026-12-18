// Controlled shot sequence, independent of the match event generator.
import assert from 'node:assert/strict'
import {createRadarStream} from '../src/radar-worker.js'
const segment=(y,duration,reversal=false)=>{
 const players={k:{x:936,y:275},a:{x:780,y:275}}
 return {kind:'shot',duration,ids:['k','a'],sides:{k:1,a:0},v0:{},v1:{},
  start:{players,ball:{x:796,y:275},owner:'a'},end:{players,ball:{x:936,y},owner:null},
  bodies:Object.fromEntries(['k','a'].map(id=>[id,{height:186,agility:70,react:83,mass:76,acc:65,balance:75,fatigue:.1}])),
  diver:'k',keeperAction:{part:'mãos',style:'espalmada',reversal}}
}
const segments=[segment(287,420),segment(263,360,true),segment(286,360,true),segment(280,5500)]
const frames=segments.map(s=>({duration:s.duration,segments:[s]}))
const stream=createRadarStream(frames)
stream.ensure(frames.length-1)
assert.deepEqual(segments.map(s=>s.keeperAction.chain),[1,2,3,1])
for(const s of segments){
 assert.ok(s.keeperAction.contact>0&&s.keeperAction.contact<=1)
 assert.ok(s.keeperAction.reach.every(Number.isFinite))
}
assert.ok(segments[2].remaining.k>segments[1].remaining.k)
console.log(segments.map(s=>[s.keeperAction.chain,s.keeperAction.hand,s.remaining.k]))
