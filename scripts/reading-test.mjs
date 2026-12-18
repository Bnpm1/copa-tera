// Run with Node, without React, using the same helpers as the match and replay.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const source=readFileSync(new URL('../src/App.jsx',import.meta.url),'utf8')
function cut(a,b){
 const i=source.indexOf(a),j=source.indexOf(b,i+1)
 assert.ok(i>=0&&j>i,a)
 return source.slice(i,j)
}
const {seesLane,chanceValue,readPositions,explainPlay,compactResult}=Function(
 'const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),detailValue=d=>d.vis;'+
 cut('function seesLane','function readPlay')+
 cut('function explainPlay','function MatchReading')+
 source.split('\n').find(l=>l.startsWith('function compactResult'))+
 ';return {seesLane,chanceValue,readPositions,explainPlay,compactResult}')()
const p={detail:{vis:66}}
assert.ok(!seesLane(p,0,-200,0))
assert.ok(seesLane(p,0,200,0))
assert.ok(!seesLane(p,0,-35,155))
assert.ok(seesLane(p,0,-35,155,true))
const near=chanceValue({x:890,y:275},0,90,false,false)
assert.equal(near,chanceValue({x:110,y:275},1,90,false,false))
assert.ok(near>chanceValue({x:890,y:440},0,90,false,false))
assert.ok(near>chanceValue({x:890,y:275},0,12,false,false))
assert.equal(chanceValue({},1,2,false,true),.76)
const roster=['a','b','c'].map((id,j)=>({id,team:j<2?'A':'B'}))
const pass={start:{owner:'a'},end:{owner:'b'},kind:'pass',ids:['a','b'],samplesCount:1,samples:[1,2,3,4,101,202,303,404]}
const frames=[{segments:[pass,{...pass,cut:{}},{...pass,offside:{}},{...pass,end:{owner:'c'}}]},null,null,null,{segments:[pass]}]
assert.deepEqual(readPositions(frames,0,roster),{samples:[],links:[]})
assert.deepEqual(readPositions(frames,1,roster),{samples:[['a',101,202],['b',303,404]],links:[{a:'a',b:'b',n:1}]})
assert.equal(readPositions(frames,2,roster).links[0].n,2)
const shot={type:'save',xG:.23,keeperAction:{part:'pés',style:'desvio'}}
const saved=compactResult({stats:[],events:[shot]}).events[0]
assert.equal(saved.reason,explainPlay(shot))
assert.equal(saved.xG,shot.xG)
assert.equal(explainPlay({type:'goal'}),'')
console.log('Visão, xG, mapas, passes, recorte ao vivo e replay passaram.')
